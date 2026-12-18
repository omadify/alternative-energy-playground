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
        enabled: true,
        irradiance: 1100,
        area: 6000,
        tiltAngle: 24,
        temperature: 38,
        cloudCover: 4,
        panelEfficiency: 23,
      },
      wind: {
        enabled: false,
        windSpeed: 6.0,
        rotorRadius: 20,
        airDensity: 1.18,
        turbineCount: 1,
      },
      hydro: { enabled: false, flowRate: 1, headHeight: 10, efficiency: 85 },
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 2, plantEfficiency: 14 },
      biomass: { enabled: false, fuelType: 'agricultural', dailyMassTons: 2, conversionEfficiency: 32 },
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
      solar: {
        enabled: true,
        irradiance: 860,
        area: 1800,
        tiltAngle: 38,
        temperature: 18,
        cloudCover: 20,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 11.2,
        rotorRadius: 26,
        airDensity: 1.24,
        turbineCount: 2,
      },
      hydro: { enabled: false, flowRate: 1.5, headHeight: 15, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 165, massFlowRate: 2, plantEfficiency: 14 },
      biomass: { enabled: false, fuelType: 'agricultural', dailyMassTons: 2, conversionEfficiency: 30 },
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
      solar: {
        enabled: true,
        irradiance: 820,
        area: 1600,
        tiltAngle: 36,
        temperature: 22,
        cloudCover: 18,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 7.0,
        rotorRadius: 18,
        airDensity: 1.12,
        turbineCount: 1,
      },
      hydro: {
        enabled: true,
        flowRate: 3.2,
        headHeight: 24,
        efficiency: 90,
      },
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 2, plantEfficiency: 14 },
      biomass: {
        enabled: true,
        fuelType: 'agricultural',
        dailyMassTons: 2,
        conversionEfficiency: 34,
      },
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
        enabled: true,
        irradiance: 320,
        area: 2500,
        tiltAngle: 52,
        temperature: -6,
        cloudCover: 88,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 26.5, // Triggers storm cut-out brake!
        rotorRadius: 24,
        airDensity: 1.32,
        turbineCount: 2,
      },
      hydro: { enabled: true, flowRate: 2.0, headHeight: 16, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 185, massFlowRate: 3, plantEfficiency: 15 },
      biomass: { enabled: true, fuelType: 'wood_pellets', dailyMassTons: 4, conversionEfficiency: 36 },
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
