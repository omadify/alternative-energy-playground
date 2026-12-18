import { AllParams, DEFAULT_PARAMS } from './energyPhysics';

export interface ScenarioPreset {
  id: string;
  nameUz: string;
  nameEn: string;
  params: AllParams;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'uz-balanced',
    nameUz: 'Toshkent Aqlli Miksi',
    nameEn: 'Balanced Green City',
    params: DEFAULT_PARAMS,
  },
  {
    id: 'navoiy-solar',
    nameUz: 'Navoiy Quyosh + BESS',
    nameEn: 'Navoiy Solar + BESS',
    params: {
      solar: {
        ...DEFAULT_PARAMS.solar,
        enabled: true,
        irradiance: 1100,
        area: 6000,
        tiltAngle: 24,
        temperature: 38,
        cloudCover: 4,
        panelEfficiency: 23,
        tech: 'perovskite',
        autoTracker: true,
        dustPercent: 14,
      },
      wind: { ...DEFAULT_PARAMS.wind, enabled: false, windSpeed: 6.0, turbineCount: 1 },
      hydro: { ...DEFAULT_PARAMS.hydro, enabled: false },
      geothermal: { ...DEFAULT_PARAMS.geothermal, enabled: false },
      biomass: { ...DEFAULT_PARAMS.biomass, enabled: false },
      grid: {
        season: 'summer',
        batteryCapacityKwh: 11000,
        batteryMaxPowerKw: 1800,
        cityDemandMultiplier: 1.0,
        initialSocPercent: 45,
      },
    },
  },
  {
    id: 'karakalpakstan-wind',
    nameUz: 'Qoraqalpogʻiston Shamol',
    nameEn: 'Karakalpakstan Wind',
    params: {
      solar: { ...DEFAULT_PARAMS.solar, area: 1800, cloudCover: 20, temperature: 18 },
      wind: {
        ...DEFAULT_PARAMS.wind,
        enabled: true,
        windSpeed: 11.2,
        rotorRadius: 26,
        airDensity: 1.24,
        turbineCount: 2,
      },
      hydro: { ...DEFAULT_PARAMS.hydro, enabled: false },
      geothermal: { ...DEFAULT_PARAMS.geothermal, enabled: true, reservoirTemp: 165, massFlowRate: 2 },
      biomass: { ...DEFAULT_PARAMS.biomass, enabled: false },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 5000,
        batteryMaxPowerKw: 1400,
        cityDemandMultiplier: 1.4,
        initialSocPercent: 50,
      },
    },
  },
  {
    id: 'norin-hydro',
    nameUz: 'Norin Togʻ GES',
    nameEn: 'Norin Mountain Hydro',
    params: {
      solar: { ...DEFAULT_PARAMS.solar, area: 1600, cloudCover: 18, temperature: 22 },
      wind: { ...DEFAULT_PARAMS.wind, windSpeed: 7.0, rotorRadius: 18, turbineCount: 1 },
      hydro: {
        ...DEFAULT_PARAMS.hydro,
        enabled: true,
        flowRate: 3.2,
        headHeight: 24,
        efficiency: 91,
        turbineType: 'pelton',
        sluiceGatePercent: 100,
      },
      geothermal: { ...DEFAULT_PARAMS.geothermal, enabled: false },
      biomass: { ...DEFAULT_PARAMS.biomass, enabled: true, dailyMassTons: 2, smartBackupMode: true },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 3500,
        batteryMaxPowerKw: 1200,
        cityDemandMultiplier: 1.5,
        initialSocPercent: 50,
      },
    },
  },
  {
    id: 'winter-storm',
    nameUz: 'Qishki Boʻron Sinovi',
    nameEn: 'Winter Storm Stress Test',
    params: {
      solar: {
        ...DEFAULT_PARAMS.solar,
        irradiance: 320,
        area: 2500,
        tiltAngle: 52,
        temperature: -6,
        cloudCover: 88,
      },
      wind: {
        ...DEFAULT_PARAMS.wind,
        windSpeed: 26.5, // Triggers storm cut-out brake!
        rotorRadius: 24,
        airDensity: 1.32,
        turbineCount: 2,
      },
      hydro: { ...DEFAULT_PARAMS.hydro, flowRate: 2.0, headHeight: 16, efficiency: 84 },
      geothermal: {
        ...DEFAULT_PARAMS.geothermal,
        reservoirTemp: 185,
        massFlowRate: 3,
        plantEfficiency: 15,
        cycleType: 'flash',
      },
      biomass: {
        ...DEFAULT_PARAMS.biomass,
        fuelType: 'wood_pellets',
        dailyMassTons: 4,
        conversionEfficiency: 36,
        chpEnabled: true,
        smartBackupMode: true,
      },
      grid: {
        season: 'winter',
        batteryCapacityKwh: 4500,
        batteryMaxPowerKw: 1400,
        cityDemandMultiplier: 1.35,
        initialSocPercent: 35,
      },
    },
  },
];
