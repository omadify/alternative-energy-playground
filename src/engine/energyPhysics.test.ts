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

describe('EcoGrid Lab v3 — Airtight Physics & Engineering Logic', () => {
  it('computes realistic NOCT cell heating and weather-independent solar CAPEX', () => {
    const clear = simulate24Hours({
      ...DEFAULT_PARAMS,
      solar: { ...DEFAULT_PARAMS.solar, cloudCover: 0 },
    });
    const cloudy = simulate24Hours({
      ...DEFAULT_PARAMS,
      solar: { ...DEFAULT_PARAMS.solar, cloudCover: 90 },
    });

    // CRITICAL LOGIC CHECK: Clouds MUST NOT reduce installed hardware CAPEX!
    expect(cloudy.summary.estimatedCapexUsd).toBe(clear.summary.estimatedCapexUsd);
    // Clouds MUST reduce generated energy and increase payback period!
    expect(cloudy.summary.dailyGeneratedKwh).toBeLessThan(clear.summary.dailyGeneratedKwh);
    expect(cloudy.summary.paybackYears).toBeGreaterThanOrEqual(clear.summary.paybackYears);

    // NOCT cell temperature must exceed ambient air temp under strong sunlight
    const s = calculateSolar({ ...DEFAULT_PARAMS.solar, irradiance: 1000, cloudCover: 0, temperature: 30 });
    expect(s.cellTempC).toBeGreaterThan(50);
  });

  it('keeps wind CAPEX constant even when wind stops or storm brake engages', () => {
    const blowing = simulate24Hours({
      ...DEFAULT_PARAMS,
      wind: { ...DEFAULT_PARAMS.wind, windSpeed: 10 },
    });
    const calm = simulate24Hours({
      ...DEFAULT_PARAMS,
      wind: { ...DEFAULT_PARAMS.wind, windSpeed: 0 },
    });
    const storm = simulate24Hours({
      ...DEFAULT_PARAMS,
      wind: { ...DEFAULT_PARAMS.wind, windSpeed: 28 },
    });

    expect(calm.summary.estimatedCapexUsd).toBe(blowing.summary.estimatedCapexUsd);
    expect(storm.summary.estimatedCapexUsd).toBe(blowing.summary.estimatedCapexUsd);
    expect(storm.summary.anyWindCutOutHour).toBe(true);
  });

  it('verifies cubic wind power law (2x speed => 8x power) and cut-in/rated/cut-out', () => {
    const v5 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 5 });
    const v10 = calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 10 });
    expect(v10.powerKw / v5.powerKw).toBeCloseTo(8, 2);

    expect(calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 2 }).status).toBe('below_cut_in');
    expect(calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 15 }).status).toBe('rated');
    expect(calculateWind({ ...DEFAULT_PARAMS.wind, windSpeed: 27 }).status).toBe('cut_out_brake');
  });

  it('calculates hydro power P = eta * rho * g * Q * H and sluice gate control', () => {
    const hydro = calculateHydro({
      ...DEFAULT_PARAMS.hydro,
      enabled: true,
      flowRate: 10,
      headHeight: 10,
      efficiency: 100,
      sluiceGatePercent: 100,
    });
    expect(hydro.powerKw).toBeCloseTo(981, 1);

    const halfOpen = calculateHydro({
      ...DEFAULT_PARAMS.hydro,
      enabled: true,
      flowRate: 10,
      headHeight: 10,
      efficiency: 100,
      sluiceGatePercent: 50,
    });
    expect(halfOpen.powerKw).toBeCloseTo(490.5, 1);
  });

  it('supports solar auto-tracker boost, panel soiling, wind manual brake & biomass CHP', () => {
    const fixed = calculateSolar({ ...DEFAULT_PARAMS.solar, autoTracker: false, dustPercent: 0 });
    const tracked = calculateSolar({ ...DEFAULT_PARAMS.solar, autoTracker: true, dustPercent: 0 });
    const dusty = calculateSolar({ ...DEFAULT_PARAMS.solar, autoTracker: false, dustPercent: 30 });
    expect(tracked.powerKw).toBeGreaterThan(fixed.powerKw);
    expect(dusty.powerKw).toBeLessThan(fixed.powerKw);

    const braked = calculateWind({ ...DEFAULT_PARAMS.wind, manualBrake: true });
    expect(braked.powerKw).toBe(0);
    expect(braked.status).toBe('manual_brake');

    const chp = calculateBiomass({ ...DEFAULT_PARAMS.biomass, chpEnabled: true });
    expect(chp.thermalHeatKw).toBeGreaterThan(0);
  });

  it('flags Carnot clamping on low-temp geothermal with excessive efficiency setting', () => {
    const geo = calculateGeothermal({
      ...DEFAULT_PARAMS.geothermal,
      enabled: true,
      reservoirTemp: 95,
      massFlowRate: 10,
      plantEfficiency: 22,
      cycleType: 'binary_orc',
    });
    expect(geo.clampedByCarnot).toBe(true);
    expect(geo.effectiveEfficiencyPercent).toBeLessThan(geo.carnotLimitPercent);
  });

  it('orders biomass fuels properly: biogas > wood_pellets > agricultural', () => {
    const agri = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'agricultural' });
    const wood = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'wood_pellets' });
    const bio = calculateBiomass({ ...DEFAULT_PARAMS.biomass, fuelType: 'biogas' });
    expect(bio.powerKw).toBeGreaterThan(wood.powerKw);
    expect(wood.powerKw).toBeGreaterThan(agri.powerKw);
  });

  it('enforces strict hourly energy conservation and delivered-only homes/CO2 accounting', () => {
    const { hourly, summary } = simulate24Hours(DEFAULT_PARAMS);

    for (const h of hourly) {
      expect(h.batterySocPercent).toBeGreaterThanOrEqual(0);
      expect(h.batterySocPercent).toBeLessThanOrEqual(100);
      const lhs = h.totalGenKw - h.demandKw;
      const rhs = h.batteryFlowKw + h.surplusKw - h.deficitKw;
      expect(lhs).toBeCloseTo(rhs, 3);
      expect(h.deliveredKw).toBeCloseTo(h.demandKw - h.deficitKw, 3);
    }

    // Default scenario MUST actively charge at midday AND discharge at evening peak with 0 blackouts!
    const midday = hourly[13];
    const evening = hourly[20];
    expect(midday.batteryFlowKw).toBeGreaterThan(50); // Charging at 13:00!
    expect(evening.batteryFlowKw).toBeLessThan(-100); // Discharging at 20:00!
    expect(summary.blackoutHours).toBe(0);
    expect(summary.socSustainable).toBe(true);

    // Wasted curtailed energy must NOT inflate homesPowered!
    const hugeSurplus = simulate24Hours({
      ...DEFAULT_PARAMS,
      solar: { ...DEFAULT_PARAMS.solar, area: 6000 },
    });
    expect(hugeSurplus.summary.homesPowered).toBe(summary.homesPowered);
  });

  it('validates all 5 presets produce finite, physically valid simulations', () => {
    for (const preset of SCENARIO_PRESETS) {
      const { hourly, summary } = simulate24Hours(preset.params);
      expect(hourly).toHaveLength(24);
      expect(Number.isFinite(summary.blendedLcoeUsdPerMwh)).toBe(true);
      expect(Number.isFinite(summary.paybackYears)).toBe(true);
      expect(summary.dailyDeliveredKwh).toBeLessThanOrEqual(summary.dailyDemandKwh + 0.1);
    }
  });
});
