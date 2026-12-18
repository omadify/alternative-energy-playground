export type EnergySourceId = 'solar' | 'wind' | 'hydro' | 'geothermal' | 'biomass';
export type SeasonId = 'summer' | 'spring_autumn' | 'winter';
export type BiomassFuelType = 'agricultural' | 'biogas' | 'wood_pellets';
export type SolarTechType = 'poly' | 'mono_perc' | 'perovskite';
export type HydroTurbineType = 'pelton' | 'francis' | 'kaplan';
export type GeoCycleType = 'binary_orc' | 'flash' | 'dry_steam';

export interface SolarParams {
  enabled: boolean;
  irradiance: number; // W/m² (0 - 1200)
  area: number; // m² (20 - 6000)
  tiltAngle: number; // degrees (0 - 90)
  temperature: number; // Ambient °C (-15 - 55)
  cloudCover: number; // % (0 - 100)
  panelEfficiency: number; // STC % (14 - 28)
  tech: SolarTechType;
  autoTracker: boolean; // Dual-axis sun tracker (+18% capture, optimal tilt)
  dustPercent: number; // Panel soiling 0 - 40%
}

export interface WindParams {
  enabled: boolean;
  windSpeed: number; // m/s (0 - 30)
  rotorRadius: number; // m (5 - 55)
  airDensity: number; // kg/m³ (0.95 - 1.35)
  turbineCount: number; // 1 - 15
  autoYaw: boolean; // Auto-align nacelle into wind
  yawErrorDeg: number; // 0 - 75° misalignment if autoYaw is off
  manualBrake: boolean; // Emergency rotor lock
}

export interface HydroParams {
  enabled: boolean;
  flowRate: number; // Max available m³/s (0.5 - 30)
  headHeight: number; // m (2 - 120)
  efficiency: number; // % (60 - 94)
  sluiceGatePercent: number; // 0 - 100% valve opening
  turbineType: HydroTurbineType;
}

export interface GeothermalParams {
  enabled: boolean;
  reservoirTemp: number; // °C (90 - 320)
  massFlowRate: number; // kg/s (1 - 40)
  plantEfficiency: number; // % (8 - 22)
  cycleType: GeoCycleType;
  reinjectionEnabled: boolean; // Sustainable closed loop
}

export interface BiomassParams {
  enabled: boolean;
  fuelType: BiomassFuelType;
  dailyMassTons: number; // tons/day (1 - 60)
  conversionEfficiency: number; // % (22 - 42)
  chpEnabled: boolean; // Combined Heat & Power district heating recovery
  smartBackupMode: boolean; // Dispatch more power during evening/low-solar hours
}

export interface GridParams {
  season: SeasonId;
  batteryCapacityKwh: number; // kWh (0 - 30000)
  batteryMaxPowerKw: number; // kW inverter limit
  cityDemandMultiplier: number; // 0.3 - 3.0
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
  ratedKw: number;
  effectiveIrradiance: number;
  cellTempC: number;
  effectiveEfficiency: number;
  tempDeratingFactor: number;
  tiltFactor: number;
  optimalTiltDeg: number;
  effectiveTiltDeg: number;
}

export interface WindOutput {
  powerKw: number;
  ratedKw: number;
  sweptArea: number;
  status:
    | 'disabled'
    | 'manual_brake'
    | 'below_cut_in'
    | 'generating'
    | 'rated'
    | 'cut_out_brake';
  rpm: number;
  yawFactor: number;
}

export interface HydroOutput {
  powerKw: number;
  ratedKw: number;
  effectiveFlowRate: number;
  potentialEnergyMjPerSec: number;
}

export interface GeothermalOutput {
  powerKw: number;
  ratedKw: number;
  carnotLimitPercent: number;
  maxPracticalEfficiencyPercent: number;
  effectiveEfficiencyPercent: number;
  clampedByCarnot: boolean;
  cycleMinTempNotMet: boolean;
}

export interface BiomassOutput {
  powerKw: number;
  ratedKw: number;
  thermalHeatKw: number; // CHP district heating output
  energyDensityKwhPerKg: number;
  dailyKwh: number;
}

export interface HourlyPoint {
  hour: number;
  solarKw: number;
  windKw: number;
  hydroKw: number;
  geothermalKw: number;
  biomassKw: number;
  totalGenKw: number;
  demandKw: number;
  deliveredKw: number;
  batteryFlowKw: number;
  batteryLossKw: number;
  batterySocPercent: number;
  surplusKw: number;
  deficitKw: number;
  solarProfile: number;
  windSpeedAtHour: number;
  windStatusAtHour: WindOutput['status'];
}

export interface SourceBreakdownItem {
  id: EnergySourceId;
  enabled: boolean;
  ratedKw: number;
  dailyKwh: number;
  sharePercent: number;
  capacityFactorPercent: number;
  capexUsd: number;
  lcoeUsdPerMwh: number;
  lifecycleCo2GPerKwh: number;
}

export interface SystemSummary {
  totalInstalledKw: number;
  dailyGeneratedKwh: number;
  dailyDemandKwh: number;
  dailyDeliveredKwh: number;
  batteryLossKwh: number;
  curtailedKwh: number;
  curtailmentPercent: number;
  deficitKwh: number;
  co2SavedKgPerDay: number;
  co2SavedTonsPerYear: number;
  treesEquivalent: number;
  homesPowered: number;
  estimatedCapexUsd: number;
  blendedLcoeUsdPerMwh: number;
  paybackYears: number;
  blackoutHours: number;
  renewableCoveragePercent: number;
  startSocPercent: number;
  endSocPercent: number;
  socSustainable: boolean;
  anyWindCutOutHour: boolean;
  breakdown: SourceBreakdownItem[];
}

export const OPTIMAL_TILT_BY_SEASON: Record<SeasonId, number> = {
  summer: 22,
  spring_autumn: 36,
  winter: 52,
};

export const DAYLIGHT_WINDOW: Record<
  SeasonId,
  { sunrise: number; sunset: number; demandFactor: number }
> = {
  summer: { sunrise: 5, sunset: 20, demandFactor: 1.08 },
  spring_autumn: { sunrise: 6, sunset: 19, demandFactor: 1.0 },
  winter: { sunrise: 7.5, sunset: 17.5, demandFactor: 1.18 },
};

export const SOLAR_TECH_EFFICIENCY: Record<SolarTechType, number> = {
  poly: 17.5,
  mono_perc: 21.5,
  perovskite: 26.5,
};

export const HYDRO_TURBINE_EFF: Record<HydroTurbineType, number> = {
  pelton: 91,
  francis: 87,
  kaplan: 84,
};

export const GEO_CYCLE_MIN_TEMP: Record<GeoCycleType, number> = {
  binary_orc: 90,
  flash: 150,
  dry_steam: 220,
};

export const WIND_CUT_IN = 3.0;
export const WIND_RATED = 12.5;
export const WIND_CUT_OUT = 25.0;
export const BETZ_CP = 0.42;

const WATER_DENSITY = 1000;
const GRAVITY = 9.81;
const STD_AIR_DENSITY = 1.225;
const NOCT_C = 45;
const FOSSIL_GRID_CO2_KG_PER_KWH = 0.475;
const AVG_HOME_DAILY_KWH = 12;
const ELECTRICITY_TARIFF_USD_PER_KWH = 0.09;
const BESS_CAPEX_PER_KWH = 220;
const BESS_CHARGE_EFF = 0.94;
const BESS_DISCHARGE_EFF = 0.94;
const CRF_20Y_7PCT = 0.0944;

const SOURCE_ECON: Record<
  EnergySourceId,
  { capexPerKw: number; omRate: number; co2GPerKwh: number }
> = {
  solar: { capexPerKw: 880, omRate: 0.015, co2GPerKwh: 41 },
  wind: { capexPerKw: 1280, omRate: 0.025, co2GPerKwh: 12 },
  hydro: { capexPerKw: 2100, omRate: 0.02, co2GPerKwh: 24 },
  geothermal: { capexPerKw: 3100, omRate: 0.03, co2GPerKwh: 38 },
  biomass: { capexPerKw: 2300, omRate: 0.045, co2GPerKwh: 230 },
};

export const BIOMASS_LHVS_KWH_PER_KG: Record<BiomassFuelType, number> = {
  agricultural: 4.1,
  wood_pellets: 4.8,
  biogas: 6.2,
};

export const DEFAULT_PARAMS: AllParams = {
  solar: {
    enabled: true,
    irradiance: 980,
    area: 5600,
    tiltAngle: 36,
    temperature: 25,
    cloudCover: 10,
    panelEfficiency: 21.5,
    tech: 'mono_perc',
    autoTracker: false,
    dustPercent: 6,
  },
  wind: {
    enabled: true,
    windSpeed: 7.8,
    rotorRadius: 19,
    airDensity: 1.225,
    turbineCount: 2,
    autoYaw: true,
    yawErrorDeg: 0,
    manualBrake: false,
  },
  hydro: {
    enabled: true,
    flowRate: 1.2,
    headHeight: 14,
    efficiency: 87,
    sluiceGatePercent: 100,
    turbineType: 'francis',
  },
  geothermal: {
    enabled: true,
    reservoirTemp: 155,
    massFlowRate: 2,
    plantEfficiency: 14,
    cycleType: 'binary_orc',
    reinjectionEnabled: true,
  },
  biomass: {
    enabled: true,
    fuelType: 'agricultural',
    dailyMassTons: 2,
    conversionEfficiency: 33,
    chpEnabled: true,
    smartBackupMode: false,
  },
  grid: {
    season: 'spring_autumn',
    batteryCapacityKwh: 7500,
    batteryMaxPowerKw: 1500,
    cityDemandMultiplier: 1.45,
    initialSocPercent: 30,
  },
};

export function calculateSolar(
  p: SolarParams,
  season: SeasonId = 'spring_autumn'
): SolarOutput {
  const optimalTiltDeg = OPTIMAL_TILT_BY_SEASON[season];
  const effectiveTiltDeg = p.autoTracker ? optimalTiltDeg : p.tiltAngle;
  const ratedKw = p.enabled ? (1000 * p.area * (p.panelEfficiency / 100)) / 1000 : 0;

  if (!p.enabled || p.irradiance <= 0) {
    return {
      powerKw: 0,
      ratedKw,
      effectiveIrradiance: 0,
      cellTempC: p.temperature,
      effectiveEfficiency: p.enabled ? p.panelEfficiency : 0,
      tempDeratingFactor: 1,
      tiltFactor: 1,
      optimalTiltDeg,
      effectiveTiltDeg,
    };
  }

  const cloudFrac = p.cloudCover / 100;
  const clearBeamFrac = 0.82 * (1 - cloudFrac);
  const diffuseFrac = 0.18 + 0.18 * cloudFrac * (1 - 0.55 * cloudFrac);

  const angleRad = ((effectiveTiltDeg - optimalTiltDeg) * Math.PI) / 180;
  const beamTiltFactor = p.autoTracker ? 1.16 : Math.max(0, Math.cos(angleRad));
  const diffuseTiltFactor = (1 + Math.cos((effectiveTiltDeg * Math.PI) / 180)) / 2;

  const dustFactor = 1 - Math.min(0.45, Math.max(0, p.dustPercent / 100));
  const combinedFactor =
    (clearBeamFrac * beamTiltFactor + diffuseFrac * diffuseTiltFactor) * dustFactor;
  const effectiveIrradiance = p.irradiance * combinedFactor;

  const cellTempC = p.temperature + ((NOCT_C - 20) / 800) * effectiveIrradiance;
  const tempDeratingFactor = Math.max(
    0.55,
    Math.min(1.12, 1 - 0.004 * (cellTempC - 25))
  );

  const effectiveEfficiency = p.panelEfficiency * tempDeratingFactor;
  const powerKw = Math.max(
    0,
    (effectiveIrradiance * p.area * (effectiveEfficiency / 100)) / 1000
  );

  const tiltFactor =
    clearBeamFrac + diffuseFrac > 0
      ? combinedFactor / (clearBeamFrac + diffuseFrac)
      : 1;

  return {
    powerKw,
    ratedKw,
    effectiveIrradiance,
    cellTempC,
    effectiveEfficiency,
    tempDeratingFactor,
    tiltFactor,
    optimalTiltDeg,
    effectiveTiltDeg,
  };
}

export function calculateWind(p: WindParams): WindOutput {
  const sweptArea = Math.PI * p.rotorRadius * p.rotorRadius;
  const ratedKw = p.enabled
    ? (0.5 *
        STD_AIR_DENSITY *
        sweptArea *
        Math.pow(WIND_RATED, 3) *
        BETZ_CP *
        p.turbineCount) /
      1000
    : 0;

  const yawRad = p.autoYaw ? 0 : (p.yawErrorDeg * Math.PI) / 180;
  const yawFactor = Math.pow(Math.max(0, Math.cos(yawRad)), 2);

  if (!p.enabled) {
    return { powerKw: 0, ratedKw: 0, sweptArea, status: 'disabled', rpm: 0, yawFactor };
  }

  if (p.manualBrake) {
    return {
      powerKw: 0,
      ratedKw,
      sweptArea,
      status: 'manual_brake',
      rpm: 0,
      yawFactor,
    };
  }

  if (p.windSpeed < WIND_CUT_IN) {
    return {
      powerKw: 0,
      ratedKw,
      sweptArea,
      status: 'below_cut_in',
      rpm: p.windSpeed * 0.6,
      yawFactor,
    };
  }

  if (p.windSpeed > WIND_CUT_OUT) {
    return {
      powerKw: 0,
      ratedKw,
      sweptArea,
      status: 'cut_out_brake',
      rpm: 0,
      yawFactor,
    };
  }

  const effectiveSpeed = Math.min(p.windSpeed, WIND_RATED);
  const status = p.windSpeed >= WIND_RATED ? 'rated' : 'generating';

  const powerKw =
    (0.5 *
      p.airDensity *
      sweptArea *
      Math.pow(effectiveSpeed, 3) *
      BETZ_CP *
      yawFactor *
      p.turbineCount) /
    1000;
  const rpm = Math.min(28, (effectiveSpeed / p.rotorRadius) * 34 * Math.max(0.25, Math.sqrt(yawFactor)));

  return {
    powerKw: Math.max(0, powerKw),
    ratedKw,
    sweptArea,
    status,
    rpm,
    yawFactor,
  };
}

export function calculateHydro(p: HydroParams): HydroOutput {
  const eta = p.efficiency / 100;
  const ratedKw = p.enabled
    ? Math.max(0, (eta * WATER_DENSITY * GRAVITY * p.flowRate * p.headHeight) / 1000)
    : 0;

  if (!p.enabled) {
    return {
      powerKw: 0,
      ratedKw: 0,
      effectiveFlowRate: 0,
      potentialEnergyMjPerSec: 0,
    };
  }

  const effectiveFlowRate = p.flowRate * (p.sluiceGatePercent / 100);
  const powerKw = Math.max(
    0,
    (eta * WATER_DENSITY * GRAVITY * effectiveFlowRate * p.headHeight) / 1000
  );
  const potentialEnergyMjPerSec =
    (WATER_DENSITY * GRAVITY * effectiveFlowRate * p.headHeight) / 1_000_000;

  return {
    powerKw,
    ratedKw,
    effectiveFlowRate,
    potentialEnergyMjPerSec,
  };
}

export function calculateGeothermal(p: GeothermalParams): GeothermalOutput {
  const tHotK = p.reservoirTemp + 273.15;
  const tColdK = 25 + 273.15;
  const carnotLimitPercent = Math.max(0, (1 - tColdK / tHotK) * 100);
  const maxPracticalEfficiencyPercent = carnotLimitPercent * 0.65;
  const minTemp = GEO_CYCLE_MIN_TEMP[p.cycleType];
  const cycleMinTempNotMet = p.reservoirTemp < minTemp;

  if (!p.enabled) {
    return {
      powerKw: 0,
      ratedKw: 0,
      carnotLimitPercent,
      maxPracticalEfficiencyPercent,
      effectiveEfficiencyPercent: 0,
      clampedByCarnot: false,
      cycleMinTempNotMet,
    };
  }

  const clampedByCarnot = p.plantEfficiency > maxPracticalEfficiencyPercent;
  const effectiveEfficiencyPercent = Math.min(
    p.plantEfficiency,
    maxPracticalEfficiencyPercent
  );

  const reinjectionTemp = 65;
  const deltaT = Math.max(0, p.reservoirTemp - reinjectionTemp);
  const thermalKw = p.massFlowRate * 4.18 * deltaT;
  const ratedKw = Math.max(0, thermalKw * (effectiveEfficiencyPercent / 100));
  const powerKw = cycleMinTempNotMet
    ? 0
    : ratedKw * (p.reinjectionEnabled ? 1.0 : 0.88);

  return {
    powerKw,
    ratedKw,
    carnotLimitPercent,
    maxPracticalEfficiencyPercent,
    effectiveEfficiencyPercent,
    clampedByCarnot,
    cycleMinTempNotMet,
  };
}

export function calculateBiomass(p: BiomassParams): BiomassOutput {
  const energyDensityKwhPerKg = BIOMASS_LHVS_KWH_PER_KG[p.fuelType];
  if (!p.enabled) {
    return {
      powerKw: 0,
      ratedKw: 0,
      thermalHeatKw: 0,
      energyDensityKwhPerKg,
      dailyKwh: 0,
    };
  }

  const dailyKg = p.dailyMassTons * 1000;
  const totalThermalDailyKwh = dailyKg * energyDensityKwhPerKg;
  const dailyKwh = totalThermalDailyKwh * (p.conversionEfficiency / 100);
  const powerKw = Math.max(0, dailyKwh / 24);
  // CHP recovers ~45% of remaining fuel energy as district heat
  const thermalHeatKw = p.chpEnabled
    ? Math.max(0, ((totalThermalDailyKwh - dailyKwh) * 0.65) / 24)
    : 0;

  return {
    powerKw,
    ratedKw: p.smartBackupMode ? powerKw * 1.8 : powerKw,
    thermalHeatKw,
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
  const startSocPercent = params.grid.initialSocPercent;
  let batteryKwh = (startSocPercent / 100) * params.grid.batteryCapacityKwh;

  const totals: Record<EnergySourceId, number> = {
    solar: 0,
    wind: 0,
    hydro: 0,
    geothermal: 0,
    biomass: 0,
  };

  let dailyGeneratedKwh = 0;
  let dailyDemandKwh = 0;
  let dailyDeliveredKwh = 0;
  let batteryLossKwh = 0;
  let curtailedKwh = 0;
  let deficitKwh = 0;
  let blackoutHours = 0;
  let anyWindCutOutHour = false;

  // Pre-compute smart biomass dispatch weights (saves fuel during noon, boosts evening!)
  const bioSmartWeights = Array.from({ length: 24 }, (_, hr) => {
    if (!params.biomass.smartBackupMode) return 1;
    if (hr >= 17 && hr <= 23) return 1.85;
    if (hr >= 10 && hr <= 15) return 0.2;
    return 0.9;
  });
  const bioWeightAvg =
    bioSmartWeights.reduce((a, b) => a + b, 0) / bioSmartWeights.length;

  for (let hour = 0; hour < 24; hour++) {
    const midHour = hour + 0.5;
    let solarProfile = 0;
    if (midHour > seasonCfg.sunrise && midHour < seasonCfg.sunset) {
      const span = seasonCfg.sunset - seasonCfg.sunrise;
      solarProfile = Math.sin(((midHour - seasonCfg.sunrise) / span) * Math.PI);
    }

    const solarKw =
      solarProfile > 0
        ? calculateSolar(
            {
              ...params.solar,
              irradiance: params.solar.irradiance * solarProfile,
            },
            params.grid.season
          ).powerKw
        : 0;

    const windDiurnal = 0.96 + 0.1 * Math.cos(((hour - 3) / 24) * 2 * Math.PI);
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
    const biomassKw = baseBio.powerKw * (bioSmartWeights[hour] / bioWeightAvg);

    const totalGenKw = solarKw + windKw + hydroKw + geothermalKw + biomassKw;

    const baseDemand =
      460 +
      165 * Math.exp(-Math.pow(hour - 9, 2) / 9) +
      470 * Math.exp(-Math.pow(hour - 20, 2) / 10) -
      115 * Math.exp(-Math.pow(hour - 3, 2) / 7);
    const demandKw = Math.max(
      120,
      baseDemand * params.grid.cityDemandMultiplier * seasonCfg.demandFactor
    );

    const balanceKw = totalGenKw - demandKw;
    let batteryFlowKw = 0;
    let batteryLossKw = 0;
    let surplusKw = 0;
    let deficitKw = 0;
    let deliveredKw = 0;

    if (balanceKw >= 0) {
      const headroomKwh = Math.max(0, params.grid.batteryCapacityKwh - batteryKwh);
      const maxInputKw = Math.min(
        params.grid.batteryMaxPowerKw,
        headroomKwh / BESS_CHARGE_EFF
      );
      const chargeInKw = Math.min(balanceKw, maxInputKw);
      const storedDelta = chargeInKw * BESS_CHARGE_EFF;
      batteryKwh += storedDelta;
      batteryFlowKw = chargeInKw;
      batteryLossKw = chargeInKw - storedDelta;
      surplusKw = Math.max(0, balanceKw - chargeInKw);
      deliveredKw = demandKw;
    } else {
      const neededKw = Math.abs(balanceKw);
      const maxOutputKw = Math.min(
        params.grid.batteryMaxPowerKw,
        batteryKwh * BESS_DISCHARGE_EFF
      );
      const dischargeOutKw = Math.min(neededKw, maxOutputKw);
      const drawnFromBattery = dischargeOutKw / BESS_DISCHARGE_EFF;
      batteryKwh = Math.max(0, batteryKwh - drawnFromBattery);
      batteryFlowKw = -dischargeOutKw;
      batteryLossKw = drawnFromBattery - dischargeOutKw;
      deficitKw = Math.max(0, neededKw - dischargeOutKw);
      deliveredKw = Math.max(0, demandKw - deficitKw);
      if (deficitKw > 5) {
        blackoutHours += 1;
      }
    }

    totals.solar += solarKw;
    totals.wind += windKw;
    totals.hydro += hydroKw;
    totals.geothermal += geothermalKw;
    totals.biomass += biomassKw;

    dailyGeneratedKwh += totalGenKw;
    dailyDemandKwh += demandKw;
    dailyDeliveredKwh += deliveredKw;
    batteryLossKwh += batteryLossKw;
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
      deliveredKw,
      batteryFlowKw,
      batteryLossKw,
      batterySocPercent,
      surplusKw,
      deficitKw,
      solarProfile,
      windSpeedAtHour,
      windStatusAtHour: windResAtHour.status,
    });
  }

  const ratedBySource: Record<EnergySourceId, number> = {
    solar: baseSolar.ratedKw,
    wind: baseWind.ratedKw,
    hydro: baseHydro.ratedKw,
    geothermal: baseGeo.ratedKw,
    biomass: baseBio.ratedKw,
  };

  const enabledBySource: Record<EnergySourceId, boolean> = {
    solar: params.solar.enabled,
    wind: params.wind.enabled,
    hydro: params.hydro.enabled,
    geothermal: params.geothermal.enabled,
    biomass: params.biomass.enabled,
  };

  const sourceIds: EnergySourceId[] = [
    'solar',
    'wind',
    'hydro',
    'geothermal',
    'biomass',
  ];

  const breakdown: SourceBreakdownItem[] = sourceIds.map((id) => {
    const ratedKw = ratedBySource[id];
    const dailyKwh = totals[id];
    const econ = SOURCE_ECON[id];
    const trackerAdder = id === 'solar' && params.solar.autoTracker ? 1.12 : 1.0;
    const capexUsd = Math.round(ratedKw * econ.capexPerKw * trackerAdder);
    const annualCostUsd = capexUsd * (CRF_20Y_7PCT + econ.omRate);
    const annualMwh = (dailyKwh * 365) / 1000;
    const lcoeUsdPerMwh = annualMwh > 0.01 ? annualCostUsd / annualMwh : 0;
    const capacityFactorPercent =
      ratedKw > 0 ? Math.min(100, (dailyKwh / (ratedKw * 24)) * 100) : 0;

    return {
      id,
      enabled: enabledBySource[id],
      ratedKw,
      dailyKwh,
      sharePercent: dailyGeneratedKwh > 0 ? (dailyKwh / dailyGeneratedKwh) * 100 : 0,
      capacityFactorPercent,
      capexUsd,
      lcoeUsdPerMwh,
      lifecycleCo2GPerKwh: econ.co2GPerKwh,
    };
  });

  const plantCapexUsd = breakdown.reduce((s, b) => s + b.capexUsd, 0);
  const bessCapexUsd = Math.round(
    params.grid.batteryCapacityKwh * BESS_CAPEX_PER_KWH
  );
  const estimatedCapexUsd = plantCapexUsd + bessCapexUsd;

  const totalAnnualCostUsd =
    breakdown.reduce(
      (s, b) => s + b.capexUsd * (CRF_20Y_7PCT + SOURCE_ECON[b.id].omRate),
      0
    ) +
    bessCapexUsd * (CRF_20Y_7PCT + 0.02);

  const annualDeliveredMwh = (dailyDeliveredKwh * 365) / 1000;
  const blendedLcoeUsdPerMwh =
    annualDeliveredMwh > 0.01 ? totalAnnualCostUsd / annualDeliveredMwh : 0;

  const weightedCleanCo2KgPerKwh =
    dailyGeneratedKwh > 0
      ? breakdown.reduce(
          (s, b) =>
            s + (b.dailyKwh / dailyGeneratedKwh) * (b.lifecycleCo2GPerKwh / 1000),
          0
        )
      : 0;
  const co2SavedKgPerDay = Math.max(
    0,
    dailyDeliveredKwh * (FOSSIL_GRID_CO2_KG_PER_KWH - weightedCleanCo2KgPerKwh)
  );
  const co2SavedTonsPerYear = (co2SavedKgPerDay * 365) / 1000;
  const treesEquivalent = Math.round((co2SavedKgPerDay * 365) / 21.7);
  const homesPowered = Math.round(dailyDeliveredKwh / AVG_HOME_DAILY_KWH);

  const annualRevenueUsd =
    dailyDeliveredKwh * 365 * ELECTRICITY_TARIFF_USD_PER_KWH;
  const paybackYears =
    annualRevenueUsd > 0
      ? Number((estimatedCapexUsd / annualRevenueUsd).toFixed(1))
      : 0;

  const renewableCoveragePercent =
    dailyDemandKwh > 0
      ? Math.min(100, Math.round((dailyDeliveredKwh / dailyDemandKwh) * 100))
      : 100;

  const curtailmentPercent =
    dailyGeneratedKwh > 0
      ? Math.round((curtailedKwh / dailyGeneratedKwh) * 100)
      : 0;

  const endSocPercent =
    hourly.length > 0 ? hourly[hourly.length - 1].batterySocPercent : startSocPercent;
  const socSustainable =
    params.grid.batteryCapacityKwh === 0 || endSocPercent >= startSocPercent - 5;

  const totalInstalledKw = breakdown.reduce((s, b) => s + b.ratedKw, 0);

  return {
    hourly,
    summary: {
      totalInstalledKw,
      dailyGeneratedKwh,
      dailyDemandKwh,
      dailyDeliveredKwh,
      batteryLossKwh,
      curtailedKwh,
      curtailmentPercent,
      deficitKwh,
      co2SavedKgPerDay,
      co2SavedTonsPerYear,
      treesEquivalent,
      homesPowered,
      estimatedCapexUsd,
      blendedLcoeUsdPerMwh,
      paybackYears,
      blackoutHours,
      renewableCoveragePercent,
      startSocPercent,
      endSocPercent,
      socSustainable,
      anyWindCutOutHour,
      breakdown,
    },
  };
}
