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
import { SCENARIO_PRESETS } from './presets';

describe('EcoGrid Lab v2 Physics & Simulation Engine', () => {
  it('calculates solar STC output accurately and returns 0 when disabled or dark', () => {
    const stc = calculateSolar(
      {
        enabled: true,
        irradiance: 1000,
        area: 100,
        tiltAngle: 36,
        temperature: 25,
        cloudCover: 0,
        panelEfficiency: 20,
      },
      'spring_autumn'
    );
    expect(stc.powerKw).toBeCloseTo(20, 2);

    const disabled = calculateSolar({ ...DEFAULT_PARAMS.solar, enabled: false });
    expect(disabled.powerKw).toBe(0);

    const dark = calculateSolar({ ...DEFAULT_PARAMS.solar, irradiance: 0 });
    expect(dark.powerKw).toBe(0);
  });

  it('derates solar efficiency at high temperature and suboptimal tilt', () => {
    const cool = calculateSolar({ ...DEFAULT_PARAMS.solar, temperature: 20, tiltAngle: 36 });
    const hot = calculateSolar({ ...DEFAULT_PARAMS.solar, temperature: 50, tiltAngle: 36 });
    expect(hot.powerKw).toBeLessThan(cool.powerKw);

    const optimal = calculateSolar({ ...DEFAULT_PARAMS.solar, tiltAngle: 36 }, 'spring_autumn');
    const vertical = calculateSolar({ ...DEFAULT_PARAMS.solar, tiltAngle: 90 }, 'spring_autumn');
    expect(vertical.powerKw).toBeLessThan(optimal.powerKw);
  });

  it('enforces wind cut-in (<3 m/s), rated plateau (>=13 m/s), and cut-out brake (>25 m/s)', () => {
    const calm = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 2.0 });
    expect(calm.powerKw).toBe(0);
    expect(calm.status).toBe('below_cut_in');

    const rated14 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 14 });
    const rated20 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 20 });
    expect(rated14.status).toBe('rated');
    expect(rated14.powerKw).toBeCloseTo(rated20.powerKw, 2);

    const storm = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 27 });
    expect(storm.powerKw).toBe(0);
    expect(storm.status).toBe('cut_out_brake');
    expect(storm.rpm).toBe(0);
  });

  it('satisfies cubic wind speed scaling law (2x speed => 8x power)', () => {
    const v5 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 5 });
    const v10 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 10 });
    expect(v10.powerKw / v5.powerKw).toBeCloseTo(8, 2);
  });

  it('calculates hydroelectric power using P = eta * rho * g * Q * H', () => {
    const hydro = calculateHydro({
      enabled: true,
      flowRate: 10,
      headHeight: 10,
      efficiency: 100,
    });
    expect(hydro.powerKw).toBeCloseTo(981, 1);
    expect(calculateHydro({ ...DEFAULT_PARAMS.hydro, enabled: false }).powerKw).toBe(0);
  });

  it('clamps geothermal efficiency safely below theoretical Carnot limit', () => {
    const lowTempGeo = calculateGeothermal({
      enabled: true,
      reservoirTemp: 90,
      massFlowRate: 50,
      plantEfficiency: 22, // Higher than 65% of Carnot limit at 90°C (~11.6%)
    });
    expect(lowTempGeo.effectiveEfficiencyPercent).toBeLessThan(lowTempGeo.carnotLimitPercent);
    expect(lowTempGeo.powerKw).toBeGreaterThan(0);
  });

  it('computes biomass energy across fuel types with biogas > wood > agricultural LHV', () => {
    const agri = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'agricultural' });
    const wood = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'wood_pellets' });
    const bio = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'biogas' });
    expect(bio.powerKw).toBeGreaterThan(wood.powerKw);
    expect(wood.powerKw).toBeGreaterThan(agri.powerKw);
  });

  it('conserves hourly energy balance and keeps battery SoC within 0..100%', () => {
    const { hourly, summary } = simulate24Hours(DEFAULT_PARAMS);
    expect(hourly).toHaveLength(24);
    for (const h of hourly) {
      expect(h.batterySocPercent).toBeGreaterThanOrEqual(0);
      expect(h.batterySocPercent).toBeLessThanOrEqual(100);
      // Energy balance: totalGenKw - demandKw == batteryFlowKw + surplusKw - deficitKw
      const lhs = h.totalGenKw - h.demandKw;
      const rhs = h.batteryFlowKw + h.surplusKw - h.deficitKw;
      expect(lhs).toBeCloseTo(rhs, 3);
    }

    const totalShare = summary.breakdown.reduce((acc, b) => acc + b.sharePercent, 0);
    expect(totalShare).toBeCloseTo(100, 1);
    expect(summary.co2SavedKgPerDay).toBeGreaterThan(0);
    expect(summary.co2SavedTonsPerYear).toBeCloseTo((summary.co2SavedKgPerDay * 365) / 1000, 2);
    expect(summary.blendedLcoeUsdPerMwh).toBeGreaterThan(0);

    // Default scenario must dynamically both charge (midday) and discharge (evening peak)
    const chargingHours = hourly.filter((h) => h.batteryFlowKw > 10).length;
    const dischargingHours = hourly.filter((h) => h.batteryFlowKw < -10).length;
    expect(chargingHours).toBeGreaterThan(0);
    expect(dischargingHours).toBeGreaterThan(0);
    expect(summary.blackoutHours).toBe(0);
  });

  it('validates all 5 regional/climate scenario presets produce finite outputs', () => {
    expect(SCENARIO_PRESETS.length).toBe(5);
    for (const preset of SCENARIO_PRESETS) {
      const { hourly, summary } = simulate24Hours(preset.params);
      expect(hourly).toHaveLength(24);
      expect(Number.isFinite(summary.dailyEnergyKwh)).toBe(true);
      expect(Number.isFinite(summary.paybackYears)).toBe(true);
      expect(summary.renewableCoveragePercent).toBeGreaterThanOrEqual(0);
      expect(summary.renewableCoveragePercent).toBeLessThanOrEqual(100);
    }
  });
});
