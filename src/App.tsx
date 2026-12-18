import React, { useMemo, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Droplets,
  Flame,
  FlaskConical,
  Globe,
  Home,
  Leaf,
  RotateCcw,
  Sun,
  TreePine,
  Wind,
  Zap,
} from 'lucide-react';
import {
  AllParams,
  BiomassFuelType,
  calculateBiomass,
  calculateGeothermal,
  calculateHydro,
  calculateSolar,
  calculateWind,
  DEFAULT_PARAMS,
  simulate24Hours,
} from './engine/energyPhysics';
import { Lang, TEXT } from './i18n/translations';
import { SourceVisual } from './components/SourceVisuals';
import { GridChart24h } from './components/GridChart24h';
import { ExperimentsPanel } from './components/ExperimentsPanel';

type TabId = 'sandbox' | 'grid24h' | 'experiments';

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}) => (
  <div className="slider-row">
    <div className="slider-label-row">
      <span>{label}</span>
      <span>
        {value} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </div>
);

export function App() {
  const [lang, setLang] = useState<Lang>('uz');
  const [tab, setTab] = useState<TabId>('sandbox');
  const [params, setParams] = useState<AllParams>(DEFAULT_PARAMS);

  const t = TEXT[lang];

  const solarOut = useMemo(() => calculateSolar(params.solar), [params.solar]);
  const windOut = useMemo(() => calculateWind(params.wind), [params.wind]);
  const hydroOut = useMemo(() => calculateHydro(params.hydro), [params.hydro]);
  const geoOut = useMemo(
    () => calculateGeothermal(params.geothermal),
    [params.geothermal]
  );
  const bioOut = useMemo(() => calculateBiomass(params.biomass), [params.biomass]);

  const { hourly, summary } = useMemo(() => simulate24Hours(params), [params]);

  const applyPreset = (key: 'balanced' | 'sunnySummer' | 'stormyNight' | 'mountainVillage') => {
    if (key === 'balanced') {
      setParams(DEFAULT_PARAMS);
    } else if (key === 'sunnySummer') {
      setParams({
        ...DEFAULT_PARAMS,
        solar: { ...DEFAULT_PARAMS.solar, irradiance: 1080, area: 900, cloudCover: 5, temperature: 36 },
        wind: { ...DEFAULT_PARAMS.wind, windSpeed: 5.5, turbineCount: 1 },
        hydro: { ...DEFAULT_PARAMS.hydro, flowRate: 3.0 },
      });
    } else if (key === 'stormyNight') {
      setParams({
        ...DEFAULT_PARAMS,
        solar: { ...DEFAULT_PARAMS.solar, irradiance: 40, cloudCover: 95, temperature: 12 },
        wind: { ...DEFAULT_PARAMS.wind, windSpeed: 14.5, turbineCount: 4 },
        hydro: { ...DEFAULT_PARAMS.hydro, flowRate: 7.5, headHeight: 35 },
      });
    } else if (key === 'mountainVillage') {
      setParams({
        ...DEFAULT_PARAMS,
        solar: { ...DEFAULT_PARAMS.solar, irradiance: 720, area: 250 },
        wind: { ...DEFAULT_PARAMS.wind, windSpeed: 11.5, turbineCount: 3, airDensity: 1.08 },
        hydro: { ...DEFAULT_PARAMS.hydro, flowRate: 9.0, headHeight: 65, efficiency: 90 },
        grid: { ...DEFAULT_PARAMS.grid, cityDemandMultiplier: 0.75 },
      });
    }
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand">
          <div className="brand-icon">
            <Zap size={22} />
          </div>
          <div>
            <h1>{t.appTitle}</h1>
            <p>{t.appSubtitle}</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="btn-ghost"
            onClick={() => setLang((l) => (l === 'uz' ? 'en' : 'uz'))}
          >
            <Globe size={15} /> {lang === 'uz' ? 'Oʻzbekcha (UZ)' : 'English (EN)'}
          </button>
          <button
            className="btn-ghost"
            onClick={() => setParams(DEFAULT_PARAMS)}
          >
            <RotateCcw size={15} /> {t.controls.reset}
          </button>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`tab-btn ${tab === 'sandbox' ? 'active' : ''}`}
          onClick={() => setTab('sandbox')}
        >
          <Sun size={16} /> {t.tabs.sandbox}
        </button>
        <button
          className={`tab-btn ${tab === 'grid24h' ? 'active' : ''}`}
          onClick={() => setTab('grid24h')}
        >
          <Activity size={16} /> {t.tabs.grid24h}
        </button>
        <button
          className={`tab-btn ${tab === 'experiments' ? 'active' : ''}`}
          onClick={() => setTab('experiments')}
        >
          <FlaskConical size={16} /> {t.tabs.experiments}
        </button>
      </nav>

      {/* Global KPI Summary */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <Zap size={14} className="txt-emerald" /> {t.metrics.totalPower}
          </div>
          <div className="kpi-value txt-emerald">
            {summary.totalInstantKw.toFixed(1)} kW
          </div>
          <div className="kpi-sub">
            {t.metrics.dailyEnergy}: {Math.round(summary.dailyEnergyKwh).toLocaleString()} kWh
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <Leaf size={14} className="txt-cyan" /> {t.metrics.co2Saved}
          </div>
          <div className="kpi-value txt-cyan">
            {Math.round(summary.co2SavedKgPerDay).toLocaleString()} kg
          </div>
          <div className="kpi-sub">
            <TreePine size={12} /> {summary.treesEquivalent.toLocaleString()} {t.metrics.treesEq}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <Home size={14} className="txt-amber" /> {t.metrics.homesPowered}
          </div>
          <div className="kpi-value txt-amber">
            {summary.homesPowered.toLocaleString()}
          </div>
          <div className="kpi-sub">
            {t.metrics.payback}: {summary.paybackYears} {lang === 'uz' ? 'yil' : 'yrs'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <BatteryCharging size={14} /> {t.metrics.coverage}
          </div>
          <div
            className={`kpi-value ${
              summary.blackoutHours === 0 ? 'txt-emerald' : 'txt-rose'
            }`}
          >
            {summary.renewableCoveragePercent}%
          </div>
          <div className="kpi-sub">
            {t.metrics.blackoutHours}: {summary.blackoutHours}{' '}
            {lang === 'uz' ? 'soat/kun' : 'h/day'}
          </div>
        </div>
      </section>

      {/* Scenario Presets */}
      <div className="presets-bar">
        <span className="presets-label">{t.presetsTitle}:</span>
        <button className="preset-pill" onClick={() => applyPreset('balanced')}>
          {t.presets.balanced}
        </button>
        <button className="preset-pill" onClick={() => applyPreset('sunnySummer')}>
          {t.presets.sunnySummer}
        </button>
        <button className="preset-pill" onClick={() => applyPreset('stormyNight')}>
          {t.presets.stormyNight}
        </button>
        <button className="preset-pill" onClick={() => applyPreset('mountainVillage')}>
          {t.presets.mountainVillage}
        </button>
      </div>

      {tab === 'sandbox' && (
        <div className="sources-grid">
          {/* SOLAR */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <Sun size={18} className="txt-amber" /> {t.sources.solar}
              </div>
              <div className="source-kw">{solarOut.powerKw.toFixed(1)} kW</div>
            </div>
            <div className="formula-chip">{t.formulas.solar}</div>
            <SourceVisual
              source="solar"
              solar={{ params: params.solar, output: solarOut }}
              wind={{ params: params.wind, output: windOut }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div className="slider-group">
              <SliderRow
                label={t.controls.irradiance}
                value={params.solar.irradiance}
                min={0}
                max={1200}
                step={10}
                unit="W/m²"
                onChange={(v) =>
                  setParams((p) => ({ ...p, solar: { ...p.solar, irradiance: v } }))
                }
              />
              <SliderRow
                label={t.controls.area}
                value={params.solar.area}
                min={20}
                max={2000}
                step={20}
                unit="m²"
                onChange={(v) =>
                  setParams((p) => ({ ...p, solar: { ...p.solar, area: v } }))
                }
              />
              <SliderRow
                label={t.controls.tiltAngle}
                value={params.solar.tiltAngle}
                min={0}
                max={90}
                unit="°"
                onChange={(v) =>
                  setParams((p) => ({ ...p, solar: { ...p.solar, tiltAngle: v } }))
                }
              />
              <SliderRow
                label={t.controls.cloudCover}
                value={params.solar.cloudCover}
                min={0}
                max={100}
                unit="%"
                onChange={(v) =>
                  setParams((p) => ({ ...p, solar: { ...p.solar, cloudCover: v } }))
                }
              />
              <SliderRow
                label={t.controls.temperature}
                value={params.solar.temperature}
                min={-10}
                max={55}
                unit="°C"
                onChange={(v) =>
                  setParams((p) => ({ ...p, solar: { ...p.solar, temperature: v } }))
                }
              />
            </div>
          </div>

          {/* WIND */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <Wind size={18} className="txt-cyan" /> {t.sources.wind}
              </div>
              <div className="source-kw">{windOut.powerKw.toFixed(1)} kW</div>
            </div>
            <div className="formula-chip">{t.formulas.wind}</div>
            <SourceVisual
              source="wind"
              solar={{ params: params.solar, output: solarOut }}
              wind={{ params: params.wind, output: windOut }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div>
              <span
                className={`status-pill ${
                  windOut.status === 'cut_out_brake'
                    ? 'status-danger'
                    : windOut.status === 'below_cut_in'
                    ? 'status-warn'
                    : 'status-ok'
                }`}
              >
                {t.windStatus[windOut.status]}
              </span>
            </div>
            <div className="slider-group">
              <SliderRow
                label={t.controls.windSpeed}
                value={params.wind.windSpeed}
                min={0}
                max={30}
                step={0.5}
                unit="m/s"
                onChange={(v) =>
                  setParams((p) => ({ ...p, wind: { ...p.wind, windSpeed: v } }))
                }
              />
              <SliderRow
                label={t.controls.rotorRadius}
                value={params.wind.rotorRadius}
                min={5}
                max={55}
                unit="m"
                onChange={(v) =>
                  setParams((p) => ({ ...p, wind: { ...p.wind, rotorRadius: v } }))
                }
              />
              <SliderRow
                label={t.controls.turbineCount}
                value={params.wind.turbineCount}
                min={1}
                max={12}
                unit=""
                onChange={(v) =>
                  setParams((p) => ({ ...p, wind: { ...p.wind, turbineCount: v } }))
                }
              />
              <SliderRow
                label={t.controls.airDensity}
                value={params.wind.airDensity}
                min={0.9}
                max={1.35}
                step={0.025}
                unit="kg/m³"
                onChange={(v) =>
                  setParams((p) => ({ ...p, wind: { ...p.wind, airDensity: v } }))
                }
              />
            </div>
          </div>

          {/* HYDRO */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <Droplets size={18} className="txt-cyan" /> {t.sources.hydro}
              </div>
              <div className="source-kw">{hydroOut.powerKw.toFixed(1)} kW</div>
            </div>
            <div className="formula-chip">{t.formulas.hydro}</div>
            <SourceVisual
              source="hydro"
              solar={{ params: params.solar, output: solarOut }}
              wind={{ params: params.wind, output: windOut }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div className="slider-group">
              <SliderRow
                label={t.controls.flowRate}
                value={params.hydro.flowRate}
                min={0.5}
                max={25}
                step={0.5}
                unit="m³/s"
                onChange={(v) =>
                  setParams((p) => ({ ...p, hydro: { ...p.hydro, flowRate: v } }))
                }
              />
              <SliderRow
                label={t.controls.headHeight}
                value={params.hydro.headHeight}
                min={2}
                max={120}
                unit="m"
                onChange={(v) =>
                  setParams((p) => ({ ...p, hydro: { ...p.hydro, headHeight: v } }))
                }
              />
              <SliderRow
                label={t.controls.hydroEfficiency}
                value={params.hydro.efficiency}
                min={60}
                max={94}
                unit="%"
                onChange={(v) =>
                  setParams((p) => ({ ...p, hydro: { ...p.hydro, efficiency: v } }))
                }
              />
            </div>
          </div>

          {/* GEOTHERMAL */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <Flame size={18} className="txt-amber" /> {t.sources.geothermal}
              </div>
              <div className="source-kw">{geoOut.powerKw.toFixed(1)} kW</div>
            </div>
            <div className="formula-chip">{t.formulas.geo}</div>
            <SourceVisual
              source="geothermal"
              solar={{ params: params.solar, output: solarOut }}
              wind={{ params: params.wind, output: windOut }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div className="slider-group">
              <SliderRow
                label={t.controls.reservoirTemp}
                value={params.geothermal.reservoirTemp}
                min={90}
                max={320}
                step={5}
                unit="°C"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, reservoirTemp: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.massFlowRate}
                value={params.geothermal.massFlowRate}
                min={5}
                max={120}
                step={5}
                unit="kg/s"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, massFlowRate: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.geoEfficiency}
                value={params.geothermal.plantEfficiency}
                min={10}
                max={22}
                unit="%"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, plantEfficiency: v },
                  }))
                }
              />
            </div>
          </div>

          {/* BIOMASS */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <Leaf size={18} className="txt-emerald" /> {t.sources.biomass}
              </div>
              <div className="source-kw">{bioOut.powerKw.toFixed(1)} kW</div>
            </div>
            <div className="formula-chip">{t.formulas.bio}</div>
            <SourceVisual
              source="biomass"
              solar={{ params: params.solar, output: solarOut }}
              wind={{ params: params.wind, output: windOut }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div className="slider-group">
              <div className="slider-row">
                <div className="slider-label-row">
                  <span>{t.controls.fuelType}</span>
                </div>
                <select
                  className="fuel-select"
                  value={params.biomass.fuelType}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      biomass: {
                        ...p.biomass,
                        fuelType: e.target.value as BiomassFuelType,
                      },
                    }))
                  }
                >
                  <option value="agricultural">{t.fuels.agricultural}</option>
                  <option value="biogas">{t.fuels.biogas}</option>
                  <option value="wood_pellets">{t.fuels.wood_pellets}</option>
                </select>
              </div>
              <SliderRow
                label={t.controls.dailyMass}
                value={params.biomass.dailyMassTons}
                min={1}
                max={80}
                unit="t"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    biomass: { ...p.biomass, dailyMassTons: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.bioEfficiency}
                value={params.biomass.conversionEfficiency}
                min={22}
                max={42}
                unit="%"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    biomass: { ...p.biomass, conversionEfficiency: v },
                  }))
                }
              />
            </div>
          </div>

          {/* BATTERY & GRID */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <BatteryCharging size={18} className="txt-cyan" /> BESS &{' '}
                {lang === 'uz' ? 'Tarmoq' : 'Grid'}
              </div>
              <div className="source-kw">
                {params.grid.batteryCapacityKwh.toLocaleString()} kWh
              </div>
            </div>
            <div className="formula-chip">
              CAPEX: ${summary.estimatedCapexUsd.toLocaleString()}
            </div>
            <div className="slider-group">
              <SliderRow
                label={t.controls.batteryCapacity}
                value={params.grid.batteryCapacityKwh}
                min={500}
                max={25000}
                step={500}
                unit="kWh"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    grid: { ...p.grid, batteryCapacityKwh: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.cityDemand}
                value={params.grid.cityDemandMultiplier}
                min={0.5}
                max={2.5}
                step={0.1}
                unit="x"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    grid: { ...p.grid, cityDemandMultiplier: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.initialSoc}
                value={params.grid.initialSocPercent}
                min={0}
                max={100}
                step={5}
                unit="%"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    grid: { ...p.grid, initialSocPercent: v },
                  }))
                }
              />
            </div>
            <button
              className="btn-primary"
              onClick={() => setTab('grid24h')}
              style={{ marginTop: 'auto', justifyContent: 'center' }}
            >
              <Activity size={16} /> {t.tabs.grid24h} →
            </button>
          </div>
        </div>
      )}

      {tab === 'grid24h' && (
        <div className="grid-panel">
          <GridChart24h hourly={hourly} labels={t.chart} />
          <div className="source-card">
            <div className="slider-group">
              <SliderRow
                label={t.controls.batteryCapacity}
                value={params.grid.batteryCapacityKwh}
                min={500}
                max={25000}
                step={500}
                unit="kWh"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    grid: { ...p.grid, batteryCapacityKwh: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.cityDemand}
                value={params.grid.cityDemandMultiplier}
                min={0.5}
                max={2.5}
                step={0.1}
                unit="x"
                onChange={(v) =>
                  setParams((p) => ({
                    ...p,
                    grid: { ...p.grid, cityDemandMultiplier: v },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'experiments' && (
        <ExperimentsPanel
          lang={lang}
          params={params}
          summary={summary}
          onJumpToLab={() => setTab('sandbox')}
        />
      )}
    </div>
  );
}

export default App;
