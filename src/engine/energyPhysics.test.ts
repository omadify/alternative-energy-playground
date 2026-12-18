import { describe, expect, it } from 'vitest';
import {
  calculateBiomass,
  calculateGeothermal,
  calculateHydro,
  calculateSolar,
  calculateWind,
  DEFAULT_PARAMS,
  simulate24Hours,
} from './energyPhysics';

describe('Alternative Energy Physics Engine', () => {
  it('calculates solar output and drops to 0 when irradiance is 0', () => {
    const night = calculateSolar({ ...DEFAULT_PARAMS.solar, irradiance: 0 });
    expect(night.powerKw).toBe(0);

    const sunny = calculateSolar({
      irradiance: 1000,
      area: 100,
      tiltAngle: 35,
      temperature: 25,
      cloudCover: 0,
      panelEfficiency: 20,
    });
    expect(sunny.powerKw).toBeCloseTo(20, 1);
  });

  it('enforces wind cut-in and cut-out safety brake', () => {
    const calm = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 1.5 });
    expect(calm.powerKw).toBe(0);
    expect(calm.status).toBe('below_cut_in');

    const storm = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 28 });
    expect(storm.powerKw).toBe(0);
    expect(storm.status).toBe('cut_out_brake');
    expect(storm.rpm).toBe(0);
  });

  it('verifies cubic wind power law (2x wind speed => 8x power)', () => {
    const v5 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 5 });
    const v10 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 10 });
    expect(v10.powerKw / v5.powerKw).toBeCloseTo(8, 2);
  });

  it('calculates hydro power using P = eta * rho * g * Q * H', () => {
    const hydro = calculateHydro({
      flowRate: 10,
      headHeight: 10,
      efficiency: 100,
    });
    // 1000 * 9.81 * 10 * 10 / 1000 = 981 kW
    expect(hydro.powerKw).toBeCloseTo(981, 1);
  });

  it('calculates geothermal and biomass outputs positively', () => {
    const geo = calculateGeothermal(DEFAULT_PARAMS.geothermal);
    expect(geo.powerKw).toBeGreaterThan(0);
    expect(geo.carnotLimitPercent).toBeGreaterThan(20);

    const bio = calculateBiomass(DEFAULT_PARAMS.biomass);
    expect(bio.powerKw).toBeGreaterThan(0);
    expect(bio.dailyKwh).toBeCloseTo(bio.powerKw * 24, 3);
  });

  it('runs 24-hour grid simulation with valid SoC bounds (0..100%)', () => {
    const { hourly, summary } = simulate24Hours(DEFAULT_PARAMS);
    expect(hourly).toHaveLength(24);
    for (const pt of hourly) {
      expect(pt.batterySocPercent).toBeGreaterThanOrEqual(0);
      expect(pt.batterySocPercent).toBeLessThanOrEqual(100);
      expect(pt.totalGenKw).toBeGreaterThanOrEqual(0);
      expect(pt.demandKw).toBeGreaterThan(0);
    }
    expect(summary.dailyEnergyKwh).toBeGreaterThan(0);
    expect(summary.co2SavedKgPerDay).toBeGreaterThan(0);
    expect(summary.renewableCoveragePercent).toBeGreaterThanOrEqual(0);
    expect(summary.renewableCoveragePercent).toBeLessThanOrEqual(100);
  });
});
