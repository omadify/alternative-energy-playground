export type EnergySourceId = 'solar' | 'wind' | 'hydro' | 'geothermal' | 'biomass';
export type SeasonId = 'summer' | 'spring_autumn' | 'winter';
export type BiomassFuelType = 'agricultural' | 'biogas' | 'wood_pellets';

export interface SolarParams {
  enabled: boolean;
  irradiance: number; // Peak clear-sky W/m² (0 - 1200)
  area: number; // m² (20 - 4000)
  tiltAngle: number; // degrees (0 - 90)
  temperature: number; // °C (-15 - 55)
  cloudCover: number; // % (0 - 100)
  panelEfficiency: number; // % (14 - 26)
}

export interface WindParams {
  enabled: boolean;
  windSpeed: number; // Mean m/s (0 - 30)
  rotorRadius: number; // m (5 - 65)
  airDensity: number; // kg/m³ (0.95 - 1.35)
  turbineCount: number; // 1 - 20
}

export interface HydroParams {
  enabled: boolean;
  flowRate: number; // m³/s (0.5 - 30)
  headHeight: number; // m (2 - 140)
  efficiency: number; // % (60 - 94)
}

export interface GeothermalParams {
  enabled: boolean;
  reservoirTemp: number; // °C (90 - 320)
  massFlowRate: number; // kg/s (1 - 40)
  plantEfficiency: number; // % (8 - 22)
}

export interface BiomassParams {
  enabled: boolean;
  fuelType: BiomassFuelType;
  dailyMassTons: number; // tons/day (1 - 90)
  conversionEfficiency: number; // % (22 - 42)
}

export interface GridParams {
  season: SeasonId;
  batteryCapacityKwh: number; // kWh (0 - 30000)
  batteryMaxPowerKw: number; // Max C-rate charge/discharge kW
  cityDemandMultiplier: number; // 0.4 - 3.0
  initialSocPercent: number; // 0 - 100
}

export interface AllParams {
  solar: SolarParams;
  wind: WindParams;
  hydro: HydroParams;
  geothermal: GeothermalParams;
  biomass: BiomassParams;
  grid: GridParams;
}

export interface SolarOutput {
  powerKw: number;
  effectiveEfficiency: number;
  tempDeratingFactor: number;
  angleFactor: number;
  cloudFactor: number;
}

export interface WindOutput {
  powerKw: number;
  sweptArea: number;
  status: 'disabled' | 'below_cut_in' | 'generating' | 'rated' | 'cut_out_brake';
  rpm: number;
}

export interface HydroOutput {
  powerKw: number;
  potentialEnergyMjPerSec: number;
}

export interface GeothermalOutput {
  powerKw: number;
  carnotLimitPercent: number;
  effectiveEfficiencyPercent: number;
}

export interface BiomassOutput {
  powerKw: number;
  energyDensityKwhPerKg: number;
  dailyKwh: number;
}

export interface HourlyPoint {
  hour: number; // 0 - 23
  solarKw: number;
  windKw: number;
  hydroKw: number;
  geothermalKw: number;
  biomassKw: number;
  totalGenKw: number;
  demandKw: number;
  batteryFlowKw: number; // positive = charging, negative = discharging
  batterySocPercent: number;
  surplusKw: number;
  deficitKw: number;
  solarProfile: number; // 0..1 sun elevation factor
  windSpeedAtHour: number;
  windStatusAtHour: WindOutput['status'];
}

export interface SourceBreakdownItem {
  id: EnergySourceId;
  dailyKwh: number;
  sharePercent: number;
  peakKw: number;
  lcoeUsdPerMwh: number;
  lifecycleCo2GPerKwh: number;
  capacityFactorPercent: number;
}

export interface SystemSummary {
  totalPeakKw: number;
  dailyEnergyKwh: number;
  dailyDemandKwh: number;
  co2SavedKgPerDay: number;
  co2SavedTonsPerYear: number;
  treesEquivalent: number;
  homesPowered: number;
  estimatedCapexUsd: number;
  blendedLcoeUsdPerMwh: number;
  paybackYears: number;
  blackoutHours: number;
  renewableCoveragePercent: number;
  curtailedKwh: number;
  deficitKwh: number;
  anyWindCutOutHour: boolean;
  breakdown: SourceBreakdownItem[];
}

// Carefully calibrated default: ~24,500 kWh gen vs ~22,800 kWh demand
// Midday solar surplus actively CHARGES battery; 20:00 evening peak DISCHARGES battery (0 blackouts!)
export const DEFAULT_PARAMS: AllParams = {
  solar: {
    enabled: true,
    irradiance: 960,
    area: 2600,
    tiltAngle: 36,
    temperature: 26,
    cloudCover: 10,
    panelEfficiency: 21.5,
  },
  wind: {
    enabled: true,
    windSpeed: 8.6,
    rotorRadius: 24,
    airDensity: 1.225,
    turbineCount: 2,
  },
  hydro: {
    enabled: true,
    flowRate: 1.8,
    headHeight: 16,
    efficiency: 87,
  },
  geothermal: {
    enabled: true,
    reservoirTemp: 160,
    massFlowRate: 3,
    plantEfficiency: 14,
  },
  biomass: {
    enabled: true,
    fuelType: 'agricultural',
    dailyMassTons: 3,
    conversionEfficiency: 33,
  },
  grid: {
    season: 'spring_autumn',
    batteryCapacityKwh: 5500,
    batteryMaxPowerKw: 1200,
    cityDemandMultiplier: 1.75,
    initialSocPercent: 25,
  },
};

const OPTIMAL_TILT_BY_SEASON: Record<SeasonId, number> = {
  summer: 22,
  spring_autumn: 36,
  winter: 52,
};

const DAYLIGHT_WINDOW: Record<
  SeasonId,
  { sunrise: number; sunset: number; demandFactor: number }
> = {
  summer: { sunrise: 5, sunset: 20, demandFactor: 1.08 },
  spring_autumn: { sunrise: 6, sunset: 19, demandFactor: 1.0 },
  winter: { sunrise: 7.5, sunset: 17.5, demandFactor: 1.18 },
};

const BETZ_CP = 0.42; // Realistic modern turbine Cp (< 0.593 Betz limit)
const WIND_CUT_IN = 3.0;
const WIND_RATED = 13.0;
const WIND_CUT_OUT = 25.0;
const WATER_DENSITY = 1000; // kg/m³
const GRAVITY = 9.81; // m/s²
const FOSSIL_GRID_CO2_KG_PER_KWH = 0.475;
const AVG_HOME_DAILY_KWH = 12;

const SOURCE_BENCHMARKS: Record<
  EnergySourceId,
  { lcoe: number; co2G: number; capexPerKw: number }
> = {
  solar: { lcoe: 44, co2G: 41, capexPerKw: 900 },
  wind: { lcoe: 38, co2G: 12, capexPerKw: 1320 },
  hydro: { lcoe: 52, co2G: 24, capexPerKw: 2150 },
  geothermal: { lcoe: 64, co2G: 38, capexPerKw: 3200 },
  biomass: { lcoe: 82, co2G: 230, capexPerKw: 2450 },
};

const BIOMASS_LHVS_KWH_PER_KG: Record<BiomassFuelType, number> = {
  agricultural: 4.1,
  biogas: 6.2,
  wood_pellets: 4.8,
};

export function calculateSolar(
  p: SolarParams,
  season: SeasonId = 'spring_autumn'
): SolarOutput {
  if (!p.enabled) {
    return {
      powerKw: 0,
      effectiveEfficiency: 0,
      tempDeratingFactor: 1,
      angleFactor: 1,
      cloudFactor: 1,
    };
  }

  const tempDiff = p.temperature - 25;
  const tempDeratingFactor = Math.max(0.6, Math.min(1.1, 1 - 0.004 * tempDiff));

  const optimalTilt = OPTIMAL_TILT_BY_SEASON[season];
  const angleRad = ((p.tiltAngle - optimalTilt) * Math.PI) / 180;
  const angleFactor = Math.max(0.25, Math.cos(angleRad));

  const cloudFactor = 1 - (p.cloudCover / 100) * 0.82;

  const baseEff = p.panelEfficiency / 100;
  const effectiveEfficiency = baseEff * tempDeratingFactor * angleFactor;
  const effectiveIrradiance = p.irradiance * cloudFactor;

  const powerWatts = effectiveIrradiance * p.area * effectiveEfficiency;
  return {
    powerKw: Math.max(0, powerWatts / 1000),
    effectiveEfficiency: effectiveEfficiency * 100,
    tempDeratingFactor,
    angleFactor,
    cloudFactor,
  };
}

export function calculateWind(p: WindParams): WindOutput {
  const sweptArea = Math.PI * p.rotorRadius * p.rotorRadius;

  if (!p.enabled) {
    return { powerKw: 0, sweptArea, status: 'disabled', rpm: 0 };
  }

  if (p.windSpeed < WIND_CUT_IN) {
    return {
      powerKw: 0,
      sweptArea,
      status: 'below_cut_in',
      rpm: p.windSpeed * 0.7,
    };
  }

  if (p.windSpeed > WIND_CUT_OUT) {
    return {
      powerKw: 0,
      sweptArea,
      status: 'cut_out_brake',
      rpm: 0,
    };
  }

  const effectiveSpeed = Math.min(p.windSpeed, WIND_RATED);
  const status = p.windSpeed >= WIND_RATED ? 'rated' : 'generating';

  const singleTurbineWatts =
    0.5 * p.airDensity * sweptArea * Math.pow(effectiveSpeed, 3) * BETZ_CP;
  const totalKw = (singleTurbineWatts * p.turbineCount) / 1000;
  const rpm = Math.min(28, (effectiveSpeed / p.rotorRadius) * 34);

  return {
    powerKw: Math.max(0, totalKw),
    sweptArea,
    status,
    rpm,
  };
}

export function calculateHydro(p: HydroParams): HydroOutput {
  if (!p.enabled) {
    return { powerKw: 0, potentialEnergyMjPerSec: 0 };
  }

  const eta = p.efficiency / 100;
  const powerWatts = eta * WATER_DENSITY * GRAVITY * p.flowRate * p.headHeight;
  const potentialEnergyMjPerSec =
    (WATER_DENSITY * GRAVITY * p.flowRate * p.headHeight) / 1_000_000;

  return {
    powerKw: Math.max(0, powerWatts / 1000),
    potentialEnergyMjPerSec,
  };
}

export function calculateGeothermal(p: GeothermalParams): GeothermalOutput {
  const tHotK = p.reservoirTemp + 273.15;
  const tColdK = 25 + 273.15;
  const carnotLimitPercent = Math.max(0, (1 - tColdK / tHotK) * 100);

  if (!p.enabled) {
    return { powerKw: 0, carnotLimitPercent, effectiveEfficiencyPercent: 0 };
  }

  const maxPracticalEff = carnotLimitPercent * 0.65;
  const effectiveEfficiencyPercent = Math.min(p.plantEfficiency, maxPracticalEff);

  const reinjectionTemp = 65;
  const deltaT = Math.max(0, p.reservoirTemp - reinjectionTemp);
  const thermalKw = p.massFlowRate * 4.18 * deltaT;
  const powerKw = thermalKw * (effectiveEfficiencyPercent / 100);

  return {
    powerKw: Math.max(0, powerKw),
    carnotLimitPercent,
    effectiveEfficiencyPercent,
  };
}

export function calculateBiomass(p: BiomassParams): BiomassOutput {
  const energyDensityKwhPerKg = BIOMASS_LHVS_KWH_PER_KG[p.fuelType];
  if (!p.enabled) {
    return { powerKw: 0, energyDensityKwhPerKg, dailyKwh: 0 };
  }

  const dailyKg = p.dailyMassTons * 1000;
  const dailyKwh = dailyKg * energyDensityKwhPerKg * (p.conversionEfficiency / 100);
  const powerKw = dailyKwh / 24;

  return {
    powerKw: Math.max(0, powerKw),
    energyDensityKwhPerKg,
    dailyKwh: Math.max(0, dailyKwh),
  };
}

export function simulate24Hours(params: AllParams): {
  hourly: HourlyPoint[];
  summary: SystemSummary;
} {
  const seasonCfg = DAYLIGHT_WINDOW[params.grid.season];
  const baseSolar = calculateSolar(params.solar, params.grid.season);
  const baseWind = calculateWind(params.wind);
  const baseHydro = calculateHydro(params.hydro);
  const baseGeo = calculateGeothermal(params.geothermal);
  const baseBio = calculateBiomass(params.biomass);

  const hourly: HourlyPoint[] = [];
  let batteryKwh =
    (params.grid.initialSocPercent / 100) * params.grid.batteryCapacityKwh;

  const totals: Record<EnergySourceId, number> = {
    solar: 0,
    wind: 0,
    hydro: 0,
    geothermal: 0,
    biomass: 0,
  };
  const peaks: Record<EnergySourceId, number> = {
    solar: 0,
    wind: 0,
    hydro: 0,
    geothermal: 0,
    biomass: 0,
  };

  let dailyEnergyKwh = 0;
  let dailyDemandKwh = 0;
  let coveredDemandKwh = 0;
  let curtailedKwh = 0;
  let deficitKwh = 0;
  let blackoutHours = 0;
  let anyWindCutOutHour = false;

  for (let hour = 0; hour < 24; hour++) {
    const midHour = hour + 0.5;
    let solarProfile = 0;
    if (midHour > seasonCfg.sunrise && midHour < seasonCfg.sunset) {
      const span = seasonCfg.sunset - seasonCfg.sunrise;
      solarProfile = Math.sin(((midHour - seasonCfg.sunrise) / span) * Math.PI);
    }
    const solarKw = baseSolar.powerKw * solarProfile;

    const windDiurnal = 0.88 + 0.22 * Math.cos(((hour - 2) / 24) * 2 * Math.PI);
    const windSpeedAtHour = Number(
      Math.max(0, params.wind.windSpeed * windDiurnal).toFixed(1)
    );
    const windResAtHour = calculateWind({
      ...params.wind,
      windSpeed: windSpeedAtHour,
    });
    const windKw = windResAtHour.powerKw;
    if (windResAtHour.status === 'cut_out_brake') {
      anyWindCutOutHour = true;
    }

    const hydroKw = baseHydro.powerKw;
    const geothermalKw = baseGeo.powerKw;
    const biomassKw = baseBio.powerKw;

    const totalGenKw = solarKw + windKw + hydroKw + geothermalKw + biomassKw;

    const baseDemand =
      430 +
      195 * Math.exp(-Math.pow(hour - 9, 2) / 9) +
      490 * Math.exp(-Math.pow(hour - 20, 2) / 11) -
      115 * Math.exp(-Math.pow(hour - 3, 2) / 8);
    const demandKw = Math.max(
      140,
      baseDemand * params.grid.cityDemandMultiplier * seasonCfg.demandFactor
    );

    const balanceKw = totalGenKw - demandKw;
    let batteryFlowKw = 0;
    let surplusKw = 0;
    let deficitKw = 0;

    if (balanceKw >= 0) {
      const headroomKwh = Math.max(0, params.grid.batteryCapacityKwh - batteryKwh);
      const maxInputKw = Math.min(params.grid.batteryMaxPowerKw, headroomKwh / 0.92);
      const chargeInKw = Math.min(balanceKw, maxInputKw);
      batteryKwh += chargeInKw * 0.92;
      batteryFlowKw = chargeInKw;
      surplusKw = Math.max(0, balanceKw - chargeInKw);
      coveredDemandKwh += demandKw;
    } else {
      const neededKw = Math.abs(balanceKw);
      const maxOutputKw = Math.min(params.grid.batteryMaxPowerKw, batteryKwh * 0.95);
      const dischargeOutKw = Math.min(neededKw, maxOutputKw);
      batteryKwh = Math.max(0, batteryKwh - dischargeOutKw / 0.95);
      batteryFlowKw = -dischargeOutKw;
      deficitKw = Math.max(0, neededKw - dischargeOutKw);
      coveredDemandKwh += demandKw - deficitKw;
      if (deficitKw > 5) {
        blackoutHours += 1;
      }
    }

    totals.solar += solarKw;
    totals.wind += windKw;
    totals.hydro += hydroKw;
    totals.geothermal += geothermalKw;
    totals.biomass += biomassKw;

    peaks.solar = Math.max(peaks.solar, solarKw);
    peaks.wind = Math.max(peaks.wind, windKw);
    peaks.hydro = Math.max(peaks.hydro, hydroKw);
    peaks.geothermal = Math.max(peaks.geothermal, geothermalKw);
    peaks.biomass = Math.max(peaks.biomass, biomassKw);

    dailyEnergyKwh += totalGenKw;
    dailyDemandKwh += demandKw;
    curtailedKwh += surplusKw;
    deficitKwh += deficitKw;

    const batterySocPercent =
      params.grid.batteryCapacityKwh > 0
        ? Math.min(
            100,
            Math.max(0, (batteryKwh / params.grid.batteryCapacityKwh) * 100)
          )
        : 0;

    hourly.push({
      hour,
      solarKw,
      windKw,
      hydroKw,
      geothermalKw,
      biomassKw,
      totalGenKw,
      demandKw,
      batteryFlowKw,
      batterySocPercent,
      surplusKw,
      deficitKw,
      solarProfile,
      windSpeedAtHour,
      windStatusAtHour: windResAtHour.status,
    });
  }

  const sourceIds: EnergySourceId[] = [
    'solar',
    'wind',
    'hydro',
    'geothermal',
    'biomass',
  ];

  const breakdown: SourceBreakdownItem[] = sourceIds.map((id) => {
    const kwh = totals[id];
    const peak = peaks[id];
    const capFactor = peak > 0 ? Math.min(100, (kwh / (peak * 24)) * 100) : 0;
    return {
      id,
      dailyKwh: kwh,
      sharePercent: dailyEnergyKwh > 0 ? (kwh / dailyEnergyKwh) * 100 : 0,
      peakKw: peak,
      lcoeUsdPerMwh: SOURCE_BENCHMARKS[id].lcoe,
      lifecycleCo2GPerKwh: SOURCE_BENCHMARKS[id].co2G,
      capacityFactorPercent: capFactor,
    };
  });

  const lifecycleCo2Kg = breakdown.reduce(
    (sum, item) => sum + (item.dailyKwh * item.lifecycleCo2GPerKwh) / 1000,
    0
  );
  const co2SavedKgPerDay = Math.max(
    0,
    dailyEnergyKwh * FOSSIL_GRID_CO2_KG_PER_KWH - lifecycleCo2Kg
  );
  const co2SavedTonsPerYear = (co2SavedKgPerDay * 365) / 1000;
  const treesEquivalent = Math.round((co2SavedKgPerDay * 365) / 21.7);
  const homesPowered = Math.round(dailyEnergyKwh / AVG_HOME_DAILY_KWH);

  const estimatedCapexUsd = Math.round(
    baseSolar.powerKw * SOURCE_BENCHMARKS.solar.capexPerKw +
      baseWind.powerKw * SOURCE_BENCHMARKS.wind.capexPerKw +
      baseHydro.powerKw * SOURCE_BENCHMARKS.hydro.capexPerKw +
      baseGeo.powerKw * SOURCE_BENCHMARKS.geothermal.capexPerKw +
      baseBio.powerKw * SOURCE_BENCHMARKS.biomass.capexPerKw +
      params.grid.batteryCapacityKwh * 210
  );

  const blendedLcoeUsdPerMwh =
    dailyEnergyKwh > 0
      ? breakdown.reduce(
          (sum, b) => sum + (b.dailyKwh / dailyEnergyKwh) * b.lcoeUsdPerMwh,
          0
        )
      : 0;

  const usableKwhPerDay = Math.max(0, dailyEnergyKwh - curtailedKwh * 0.5);
  const annualRevenueUsd = usableKwhPerDay * 365 * 0.085;
  const paybackYears =
    annualRevenueUsd > 0
      ? Number((estimatedCapexUsd / annualRevenueUsd).toFixed(1))
      : 0;

  const renewableCoveragePercent =
    dailyDemandKwh > 0
      ? Math.min(100, Math.round((coveredDemandKwh / dailyDemandKwh) * 100))
      : 100;

  const totalPeakKw =
    baseSolar.powerKw +
    baseWind.powerKw +
    baseHydro.powerKw +
    baseGeo.powerKw +
    baseBio.powerKw;

  return {
    hourly,
    summary: {
      totalPeakKw,
      dailyEnergyKwh,
      dailyDemandKwh,
      co2SavedKgPerDay,
      co2SavedTonsPerYear,
      treesEquivalent,
      homesPowered,
      estimatedCapexUsd,
      blendedLcoeUsdPerMwh,
      paybackYears,
      blackoutHours,
      renewableCoveragePercent,
      curtailedKwh,
      deficitKwh,
      anyWindCutOutHour,
      breakdown,
    },
  };
}
