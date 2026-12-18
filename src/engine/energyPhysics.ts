export type EnergySourceId = 'solar' | 'wind' | 'hydro' | 'geothermal' | 'biomass';

export interface SolarParams {
  irradiance: number; // W/m² (0 - 1200)
  area: number; // m² (10 - 2000)
  tiltAngle: number; // degrees (0 - 90)
  temperature: number; // °C (-10 - 55)
  cloudCover: number; // % (0 - 100)
  panelEfficiency: number; // % (14 - 24)
}

export interface WindParams {
  windSpeed: number; // m/s (0 - 30)
  rotorRadius: number; // m (5 - 60)
  airDensity: number; // kg/m³ (0.9 - 1.35)
  turbineCount: number; // 1 - 20
}

export interface HydroParams {
  flowRate: number; // m³/s (0.5 - 50)
  headHeight: number; // m (2 - 150)
  efficiency: number; // % (60 - 94)
}

export interface GeothermalParams {
  reservoirTemp: number; // °C (90 - 320)
  massFlowRate: number; // kg/s (10 - 150)
  plantEfficiency: number; // % (10 - 22)
}

export type BiomassFuelType = 'agricultural' | 'biogas' | 'wood_pellets';

export interface BiomassParams {
  fuelType: BiomassFuelType;
  dailyMassTons: number; // tons/day (1 - 100)
  conversionEfficiency: number; // % (22 - 42)
}

export interface GridParams {
  batteryCapacityKwh: number; // kWh (100 - 50000)
  cityDemandMultiplier: number; // 0.5 - 3.0 (1.0 = ~500 homes)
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
  status: 'below_cut_in' | 'generating' | 'rated' | 'cut_out_brake';
  rpm: number;
}

export interface HydroOutput {
  powerKw: number;
  potentialEnergyMjPerSec: number;
}

export interface GeothermalOutput {
  powerKw: number;
  carnotLimitPercent: number;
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
  batterySocPercent: number;
  netGridKw: number; // positive = surplus/curtailed, negative = deficit/blackout
}

export interface SystemSummary {
  totalInstantKw: number;
  dailyEnergyKwh: number;
  co2SavedKgPerDay: number;
  treesEquivalent: number;
  homesPowered: number;
  estimatedCapexUsd: number;
  paybackYears: number;
  blackoutHours: number;
  renewableCoveragePercent: number;
}

export const DEFAULT_PARAMS: AllParams = {
  solar: {
    irradiance: 850,
    area: 400,
    tiltAngle: 35,
    temperature: 28,
    cloudCover: 15,
    panelEfficiency: 21,
  },
  wind: {
    windSpeed: 9.5,
    rotorRadius: 22,
    airDensity: 1.225,
    turbineCount: 2,
  },
  hydro: {
    flowRate: 4.5,
    headHeight: 28,
    efficiency: 86,
  },
  geothermal: {
    reservoirTemp: 185,
    massFlowRate: 45,
    plantEfficiency: 15,
  },
  biomass: {
    fuelType: 'agricultural',
    dailyMassTons: 12,
    conversionEfficiency: 32,
  },
  grid: {
    batteryCapacityKwh: 4500,
    cityDemandMultiplier: 1.0,
    initialSocPercent: 55,
  },
};

const OPTIMAL_TILT_DEG = 35;
const BETZ_CP = 0.42; // Realistic modern turbine Cp (< 0.593 Betz limit)
const WIND_CUT_IN = 3.0;
const WIND_RATED = 13.0;
const WIND_CUT_OUT = 25.0;
const WATER_DENSITY = 1000; // kg/m³
const GRAVITY = 9.81; // m/s²
const GRID_CO2_KG_PER_KWH = 0.475; // Global average fossil grid emission factor
const AVG_HOME_DAILY_KWH = 12; // ~12 kWh/day per household

export function calculateSolar(p: SolarParams): SolarOutput {
  // Temperature coefficient: -0.4% relative per °C above 25°C
  const tempDiff = p.temperature - 25;
  const tempDeratingFactor = Math.max(0.6, Math.min(1.08, 1 - 0.004 * tempDiff));

  // Tilt angle cosine loss relative to optimal 35°
  const angleRad = ((p.tiltAngle - OPTIMAL_TILT_DEG) * Math.PI) / 180;
  const angleFactor = Math.max(0.25, Math.cos(angleRad));

  // Cloud cover attenuation (even at 100% cloud, ~18% diffuse irradiance remains)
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

  if (p.windSpeed < WIND_CUT_IN) {
    return {
      powerKw: 0,
      sweptArea,
      status: 'below_cut_in',
      rpm: p.windSpeed * 0.8,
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

  // P = 0.5 * rho * A * v^3 * Cp
  const singleTurbineWatts =
    0.5 * p.airDensity * sweptArea * Math.pow(effectiveSpeed, 3) * BETZ_CP;
  const totalKw = (singleTurbineWatts * p.turbineCount) / 1000;

  // Approximate visual RPM scaled to wind speed & rotor size
  const rpm = Math.min(28, (effectiveSpeed / p.rotorRadius) * 32);

  return {
    powerKw: Math.max(0, totalKw),
    sweptArea,
    status,
    rpm,
  };
}

export function calculateHydro(p: HydroParams): HydroOutput {
  // P = eta * rho * g * Q * H
  const eta = p.efficiency / 100;
  const powerWatts = eta * WATER_DENSITY * GRAVITY * p.flowRate * p.headHeight;
  const potentialEnergyMjPerSec = (WATER_DENSITY * GRAVITY * p.flowRate * p.headHeight) / 1_000_000;

  return {
    powerKw: Math.max(0, powerWatts / 1000),
    potentialEnergyMjPerSec,
  };
}

export function calculateGeothermal(p: GeothermalParams): GeothermalOutput {
  // Specific heat of brine ~ 4.18 kJ/(kg·K), reinjection temp ~ 65°C
  const reinjectionTemp = 65;
  const deltaT = Math.max(0, p.reservoirTemp - reinjectionTemp);
  const thermalKw = p.massFlowRate * 4.18 * deltaT;
  const powerKw = thermalKw * (p.plantEfficiency / 100);

  // Carnot theoretical max efficiency: 1 - T_cold / T_hot (Kelvin)
  const tHotK = p.reservoirTemp + 273.15;
  const tColdK = 25 + 273.15;
  const carnotLimitPercent = Math.max(0, (1 - tColdK / tHotK) * 100);

  return {
    powerKw: Math.max(0, powerKw),
    carnotLimitPercent,
  };
}

const BIOMASS_LHVS_KWH_PER_KG: Record<BiomassFuelType, number> = {
  agricultural: 4.1, // Straw, cotton stalks, husks
  biogas: 6.2, // Methane-rich biogas
  wood_pellets: 4.8, // Compressed wood pellets
};

export function calculateBiomass(p: BiomassParams): BiomassOutput {
  const energyDensityKwhPerKg = BIOMASS_LHVS_KWH_PER_KG[p.fuelType];
  const dailyKg = p.dailyMassTons * 1000;
  const dailyKwh = dailyKg * energyDensityKwhPerKg * (p.conversionEfficiency / 100);
  const powerKw = dailyKwh / 24;

  return {
    powerKw: Math.max(0, powerKw),
    energyDensityKwhPerKg,
    dailyKwh: Math.max(0, dailyKwh),
  };
}

/**
 * Generates a realistic 24-hour simulation combining all 5 sources,
 * a typical city demand curve, and battery storage dispatch.
 */
export function simulate24Hours(params: AllParams): {
  hourly: HourlyPoint[];
  summary: SystemSummary;
} {
  const baseSolar = calculateSolar(params.solar);
  const baseWind = calculateWind(params.wind);
  const baseHydro = calculateHydro(params.hydro);
  const baseGeo = calculateGeothermal(params.geothermal);
  const baseBio = calculateBiomass(params.biomass);

  const hourly: HourlyPoint[] = [];
  let batteryKwh =
    (params.grid.initialSocPercent / 100) * params.grid.batteryCapacityKwh;

  let totalGenKwh = 0;
  let totalDemandKwh = 0;
  let coveredDemandKwh = 0;
  let blackoutHours = 0;

  for (let hour = 0; hour < 24; hour++) {
    // Solar bell curve: sunrise 6:00, peak 13:00, sunset 19:00
    let solarProfile = 0;
    if (hour >= 6 && hour <= 19) {
      solarProfile = Math.sin(((hour - 6) / 13) * Math.PI);
    }
    const solarKw = baseSolar.powerKw * solarProfile;

    // Wind diurnal variation: slightly stronger at night & late afternoon
    const windDiurnal = 0.85 + 0.25 * Math.cos(((hour - 2) / 24) * 2 * Math.PI);
    const windKw = calculateWind({
      ...params.wind,
      windSpeed: Math.max(0, params.wind.windSpeed * windDiurnal),
    }).powerKw;

    // Hydro, Geothermal, Biomass provide steady baseload
    const hydroKw = baseHydro.powerKw;
    const geothermalKw = baseGeo.powerKw;
    const biomassKw = baseBio.powerKw;

    const totalGenKw = solarKw + windKw + hydroKw + geothermalKw + biomassKw;

    // City demand curve (kW): low at 03:00 (~350 kW), morning bump 09:00 (~650 kW), evening peak 20:00 (~950 kW)
    const baseDemand =
      420 +
      180 * Math.exp(-Math.pow(hour - 9, 2) / 10) +
      480 * Math.exp(-Math.pow(hour - 20, 2) / 12) -
      110 * Math.exp(-Math.pow(hour - 3, 2) / 8);
    const demandKw = Math.max(150, baseDemand * params.grid.cityDemandMultiplier);

    const balanceKw = totalGenKw - demandKw;
    let netGridKw = 0;

    if (balanceKw >= 0) {
      // Charge battery with 92% round-trip efficiency
      const maxCharge = params.grid.batteryCapacityKwh - batteryKwh;
      const charged = Math.min(maxCharge, balanceKw * 0.92);
      batteryKwh += charged;
      netGridKw = balanceKw - charged / 0.92; // Surplus exported/curtailed
      coveredDemandKwh += demandKw;
    } else {
      // Discharge battery
      const needed = Math.abs(balanceKw);
      const discharged = Math.min(batteryKwh, needed);
      batteryKwh -= discharged;
      const remainingDeficit = needed - discharged;
      netGridKw = -remainingDeficit;
      coveredDemandKwh += demandKw - remainingDeficit;
      if (remainingDeficit > 5) {
        blackoutHours += 1;
      }
    }

    totalGenKwh += totalGenKw;
    totalDemandKwh += demandKw;

    const batterySocPercent =
      params.grid.batteryCapacityKwh > 0
        ? (batteryKwh / params.grid.batteryCapacityKwh) * 100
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
      batterySocPercent,
      netGridKw,
    });
  }

  const totalInstantKw =
    baseSolar.powerKw +
    baseWind.powerKw +
    baseHydro.powerKw +
    baseGeo.powerKw +
    baseBio.powerKw;

  const co2SavedKgPerDay = totalGenKwh * GRID_CO2_KG_PER_KWH;
  // 1 mature tree absorbs ~21.7 kg CO2/year (~0.06 kg/day); yearly trees = annual CO2 / 21.7
  const treesEquivalent = Math.round((co2SavedKgPerDay * 365) / 21.7);
  const homesPowered = Math.round(totalGenKwh / AVG_HOME_DAILY_KWH);

  // Rough educational CAPEX estimate ($/kW)
  const estimatedCapexUsd = Math.round(
    baseSolar.powerKw * 950 +
      baseWind.powerKw * 1350 +
      baseHydro.powerKw * 2100 +
      baseGeo.powerKw * 3200 +
      baseBio.powerKw * 2400 +
      params.grid.batteryCapacityKwh * 220
  );

  // Annual electricity value at $0.08/kWh
  const annualRevenueUsd = totalGenKwh * 365 * 0.08;
  const paybackYears =
    annualRevenueUsd > 0
      ? Number((estimatedCapexUsd / annualRevenueUsd).toFixed(1))
      : 0;

  const renewableCoveragePercent =
    totalDemandKwh > 0
      ? Math.min(100, Math.round((coveredDemandKwh / totalDemandKwh) * 100))
      : 100;

  return {
    hourly,
    summary: {
      totalInstantKw,
      dailyEnergyKwh: totalGenKwh,
      co2SavedKgPerDay,
      treesEquivalent,
      homesPowered,
      estimatedCapexUsd,
      paybackYears,
      blackoutHours,
      renewableCoveragePercent,
    },
  };
}
