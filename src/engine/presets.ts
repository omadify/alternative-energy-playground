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
    nameUz: 'Navoiy Quyosh Choʻli',
    nameEn: 'Navoiy Solar Desert',
    params: {
      solar: {
        enabled: true,
        irradiance: 1120,
        area: 3800,
        tiltAngle: 24,
        temperature: 38,
        cloudCover: 4,
        panelEfficiency: 23,
      },
      wind: {
        enabled: true,
        windSpeed: 6.5,
        rotorRadius: 20,
        airDensity: 1.18,
        turbineCount: 1,
      },
      hydro: { enabled: false, flowRate: 1, headHeight: 10, efficiency: 85 },
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 2, plantEfficiency: 14 },
      biomass: { enabled: true, fuelType: 'agricultural', dailyMassTons: 4, conversionEfficiency: 32 },
      grid: {
        season: 'summer',
        batteryCapacityKwh: 8500,
        batteryMaxPowerKw: 1800,
        cityDemandMultiplier: 1.4,
        initialSocPercent: 35,
      },
    },
  },
  {
    id: 'karakalpakstan-wind',
    nameUz: 'Qoraqalpogʻiston Shamol',
    nameEn: 'Karakalpakstan Wind',
    params: {
      solar: {
        enabled: true,
        irradiance: 860,
        area: 900,
        tiltAngle: 38,
        temperature: 18,
        cloudCover: 22,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 11.8,
        rotorRadius: 30,
        airDensity: 1.24,
        turbineCount: 3,
      },
      hydro: { enabled: false, flowRate: 1.5, headHeight: 15, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 165, massFlowRate: 3, plantEfficiency: 14 },
      biomass: { enabled: false, fuelType: 'agricultural', dailyMassTons: 3, conversionEfficiency: 30 },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 6000,
        batteryMaxPowerKw: 1600,
        cityDemandMultiplier: 2.1,
        initialSocPercent: 55,
      },
    },
  },
  {
    id: 'norin-hydro',
    nameUz: 'Norin Togʻ GES',
    nameEn: 'Norin Mountain Hydro',
    params: {
      solar: {
        enabled: true,
        irradiance: 820,
        area: 800,
        tiltAngle: 36,
        temperature: 22,
        cloudCover: 18,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 7.2,
        rotorRadius: 18,
        airDensity: 1.12,
        turbineCount: 2,
      },
      hydro: {
        enabled: true,
        flowRate: 4.0,
        headHeight: 28,
        efficiency: 90,
      },
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 3, plantEfficiency: 14 },
      biomass: {
        enabled: true,
        fuelType: 'agricultural',
        dailyMassTons: 4,
        conversionEfficiency: 34,
      },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 3500,
        batteryMaxPowerKw: 1200,
        cityDemandMultiplier: 1.9,
        initialSocPercent: 60,
      },
    },
  },
  {
    id: 'winter-storm',
    nameUz: 'Qishki Boʻron Sinovi',
    nameEn: 'Winter Storm Test',
    params: {
      solar: {
        enabled: true,
        irradiance: 320,
        area: 1000,
        tiltAngle: 52,
        temperature: -6,
        cloudCover: 88,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 26.5, // Triggers storm cut-out brake!
        rotorRadius: 26,
        airDensity: 1.32,
        turbineCount: 3,
      },
      hydro: { enabled: true, flowRate: 2.2, headHeight: 18, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 185, massFlowRate: 4, plantEfficiency: 15 },
      biomass: { enabled: true, fuelType: 'wood_pellets', dailyMassTons: 5, conversionEfficiency: 36 },
      grid: {
        season: 'winter',
        batteryCapacityKwh: 3500,
        batteryMaxPowerKw: 1200,
        cityDemandMultiplier: 1.75,
        initialSocPercent: 35,
      },
    },
  },
];
