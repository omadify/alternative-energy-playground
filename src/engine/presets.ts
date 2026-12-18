import { AllParams, DEFAULT_PARAMS } from './energyPhysics';

export interface ScenarioPreset {
  id: string;
  nameUz: string;
  nameEn: string;
  tagUz: string;
  tagEn: string;
  params: AllParams;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'uz-balanced',
    nameUz: 'Toshkent Aqlli Miksi',
    nameEn: 'Balanced Green City',
    tagUz: 'Muvozanatli 24/7',
    tagEn: 'Balanced 24/7',
    params: DEFAULT_PARAMS,
  },
  {
    id: 'navoiy-solar',
    nameUz: 'Navoiy Quyosh Choʻli',
    nameEn: 'Navoiy Solar Desert',
    tagUz: 'Quyosh + BESS',
    tagEn: 'High Solar + BESS',
    params: {
      solar: {
        enabled: true,
        irradiance: 1120,
        area: 2200,
        tiltAngle: 24,
        temperature: 39,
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
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 20, plantEfficiency: 14 },
      biomass: { enabled: true, fuelType: 'agricultural', dailyMassTons: 8, conversionEfficiency: 32 },
      grid: {
        season: 'summer',
        batteryCapacityKwh: 12000,
        batteryMaxPowerKw: 2200,
        cityDemandMultiplier: 1.0,
        initialSocPercent: 45,
      },
    },
  },
  {
    id: 'karakalpakstan-wind',
    nameUz: 'Qoraqalpogʻiston Shamol Koridori',
    nameEn: 'Karakalpakstan Wind Corridor',
    tagUz: 'Kuchli Shamol',
    tagEn: 'Strong Wind',
    params: {
      solar: {
        enabled: true,
        irradiance: 850,
        area: 500,
        tiltAngle: 38,
        temperature: 18,
        cloudCover: 25,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 12.5,
        rotorRadius: 34,
        airDensity: 1.24,
        turbineCount: 4,
      },
      hydro: { enabled: false, flowRate: 2, headHeight: 15, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 165, massFlowRate: 6, plantEfficiency: 14 },
      biomass: { enabled: false, fuelType: 'agricultural', dailyMassTons: 4, conversionEfficiency: 30 },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 7500,
        batteryMaxPowerKw: 2000,
        cityDemandMultiplier: 1.8,
        initialSocPercent: 60,
      },
    },
  },
  {
    id: 'norin-hydro',
    nameUz: 'Norin / Togʻ Daryosi GES',
    nameEn: 'Norin Mountain Hydro',
    tagUz: 'Gidro + Biomassa',
    tagEn: 'Hydro + Biomass',
    params: {
      solar: {
        enabled: true,
        irradiance: 800,
        area: 350,
        tiltAngle: 36,
        temperature: 22,
        cloudCover: 18,
        panelEfficiency: 21,
      },
      wind: {
        enabled: true,
        windSpeed: 7.5,
        rotorRadius: 18,
        airDensity: 1.12,
        turbineCount: 2,
      },
      hydro: {
        enabled: true,
        flowRate: 9.5,
        headHeight: 62,
        efficiency: 90,
      },
      geothermal: { enabled: false, reservoirTemp: 150, massFlowRate: 25, plantEfficiency: 14 },
      biomass: {
        enabled: true,
        fuelType: 'agricultural',
        dailyMassTons: 18,
        conversionEfficiency: 34,
      },
      grid: {
        season: 'spring_autumn',
        batteryCapacityKwh: 3500,
        batteryMaxPowerKw: 1500,
        cityDemandMultiplier: 1.1,
        initialSocPercent: 65,
      },
    },
  },
  {
    id: 'winter-storm',
    nameUz: 'Qishki Boʻron Sinovi',
    nameEn: 'Winter Storm Stress Test',
    tagUz: 'Ekstremal rejim',
    tagEn: 'Stress Test',
    params: {
      solar: {
        enabled: true,
        irradiance: 320,
        area: 500,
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
      hydro: { enabled: true, flowRate: 2.5, headHeight: 20, efficiency: 84 },
      geothermal: { enabled: true, reservoirTemp: 190, massFlowRate: 8, plantEfficiency: 15 },
      biomass: { enabled: true, fuelType: 'wood_pellets', dailyMassTons: 8, conversionEfficiency: 36 },
      grid: {
        season: 'winter',
        batteryCapacityKwh: 4000,
        batteryMaxPowerKw: 1500,
        cityDemandMultiplier: 1.9,
        initialSocPercent: 40,
      },
    },
  },
];
