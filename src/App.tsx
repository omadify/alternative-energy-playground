import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BatteryCharging,
  Droplets,
  FileText,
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
  calculateWind,
  DEFAULT_PARAMS,
  EnergySourceId,
  SeasonId,
  simulate24Hours,
} from './engine/energyPhysics';
import { SCENARIO_PRESETS } from './engine/presets';
import { Lang, TEXT } from './i18n/translations';
import { LiveMicrogridHub } from './components/LiveMicrogridHub';
import { SourceVisual } from './components/SourceVisuals';
import { GridChart24h } from './components/GridChart24h';
import { ComparisonPanel } from './components/ComparisonPanel';
import { ExperimentsPanel } from './components/ExperimentsPanel';
import { ReportModal } from './components/ReportModal';

type TabId = 'sandbox' | 'grid24h' | 'compare' | 'experiments';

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
  const [activePresetId, setActivePresetId] = useState<string>('uz-balanced');
  const [activeHour, setActiveHour] = useState<number>(13);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [highlightedSource, setHighlightedSource] =
    useState<EnergySourceId | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const t = TEXT[lang];

  const updateParams = (updater: (prev: AllParams) => AllParams) => {
    setActivePresetId('custom');
    setParams(updater);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveHour((h) => (h + 1) % 24);
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const { hourly, summary } = useMemo(() => simulate24Hours(params), [params]);
  const currentPoint = hourly[activeHour];

  // Hourly-synchronized outputs so visuals, badges, and kW NEVER contradict each other
  const hourlyWindOut = useMemo(
    () =>
      calculateWind({
        ...params.wind,
        windSpeed: currentPoint.windSpeedAtHour,
      }),
    [params.wind, currentPoint.windSpeedAtHour]
  );
  const hydroOut = useMemo(() => calculateHydro(params.hydro), [params.hydro]);
  const geoOut = useMemo(
    () => calculateGeothermal(params.geothermal),
    [params.geothermal]
  );
  const bioOut = useMemo(() => calculateBiomass(params.biomass), [params.biomass]);

  const handleSelectPreset = (id: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === id);
    if (found) {
      setParams(found.params);
      setActivePresetId(found.id);
    }
  };

  const handleFocusSource = (id: EnergySourceId) => {
    setTab('sandbox');
    setHighlightedSource(id);
    window.setTimeout(() => {
      const el = document.getElementById(`card-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    window.setTimeout(() => setHighlightedSource(null), 1800);
  };

  const reportMarkdown = useMemo(() => {
    const lines = [
      `# ${t.appTitle} — ${
        lang === 'uz' ? 'Loyiha Tajriba Hisoboti' : 'Experiment Lab Report'
      }`,
      ``,
      `- **${t.seasons.label}** ${t.seasons[params.grid.season]}`,
      `- **${t.metrics.dailyEnergy}:** ${Math.round(
        summary.dailyEnergyKwh
      ).toLocaleString()} kWh / ${
        lang === 'uz' ? 'Talab' : 'Demand'
      }: ${Math.round(summary.dailyDemandKwh).toLocaleString()} kWh`,
      `- **${t.metrics.co2Saved}:** ${Math.round(
        summary.co2SavedKgPerDay
      ).toLocaleString()} kg/kun (${Math.round(
        summary.co2SavedTonsPerYear
      ).toLocaleString()} t/yil ≈ ${summary.treesEquivalent.toLocaleString()} ${
        lang === 'uz' ? 'daraxt' : 'trees'
      })`,
      `- **${t.metrics.homesPowered}:** ${summary.homesPowered.toLocaleString()}`,
      `- **${t.metrics.coverage}:** ${summary.renewableCoveragePercent}% (${t.metrics.blackoutHours}: ${summary.blackoutHours}h)`,
      `- **${t.metrics.lcoe}:** $${summary.blendedLcoeUsdPerMwh.toFixed(
        1
      )}/MWh | **${t.metrics.payback}:** ${summary.paybackYears} ${
        lang === 'uz' ? 'yil' : 'yrs'
      } | **CAPEX:** $${summary.estimatedCapexUsd.toLocaleString()}`,
      ``,
      `## ${t.compare.mixTitle}`,
      ...summary.breakdown.map(
        (b) =>
          `- **${t.sources[b.id]}:** ${Math.round(
            b.dailyKwh
          ).toLocaleString()} kWh (${b.sharePercent.toFixed(1)}%) — LCOE $${
            b.lcoeUsdPerMwh
          }/MWh, CO₂ ${b.lifecycleCo2GPerKwh} g/kWh`
      ),
    ];
    return lines.join('\n');
  }, [lang, params.grid.season, summary, t]);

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
            className="btn-ghost btn-sm"
            type="button"
            onClick={() => setLang((l) => (l === 'uz' ? 'en' : 'uz'))}
          >
            <Globe size={14} /> {lang === 'uz' ? 'UZ/EN' : 'EN/UZ'}
          </button>
          <button
            className="btn-ghost btn-sm"
            type="button"
            onClick={() => setReportOpen(true)}
          >
            <FileText size={14} /> {t.controls.exportReport}
          </button>
          <button
            className="btn-ghost btn-sm"
            type="button"
            onClick={() => {
              setParams(DEFAULT_PARAMS);
              setActivePresetId('uz-balanced');
              setActiveHour(13);
              setIsPlaying(false);
            }}
          >
            <RotateCcw size={14} /> {t.controls.reset}
          </button>
        </div>
      </header>

      {/* Live Microgrid Hub (Desktop SVG + Mobile Native Cards) */}
      <LiveMicrogridHub
        currentPoint={currentPoint}
        activeHour={activeHour}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onSelectHour={(h) => {
          setIsPlaying(false);
          setActiveHour(h);
        }}
        onFocusSource={handleFocusSource}
        sourceLabels={t.sources}
        clockLabels={t.liveClock}
      />

      {/* Global KPI Cards (2x2 compact on mobile, 4-col on desktop) */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <Zap size={13} className="txt-emerald" /> {t.metrics.totalPower}
          </div>
          <div className="kpi-value txt-emerald">
            {Math.round(currentPoint.totalGenKw).toLocaleString()} kW
          </div>
          <div className="kpi-sub">
            {lang === 'uz' ? 'Kunlik' : 'Daily'}:{' '}
            {Math.round(summary.dailyEnergyKwh).toLocaleString()} kWh
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <Leaf size={13} className="txt-cyan" /> {t.metrics.co2Saved}
          </div>
          <div className="kpi-value txt-cyan">
            {Math.round(summary.co2SavedKgPerDay).toLocaleString()} kg
          </div>
          <div className="kpi-sub">
            <TreePine size={12} /> {Math.round(summary.co2SavedTonsPerYear).toLocaleString()} t/
            {lang === 'uz' ? 'yil' : 'yr'} (~{summary.treesEquivalent.toLocaleString()}{' '}
            {lang === 'uz' ? 'daraxt' : 'trees'})
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <Home size={13} className="txt-amber" /> {t.metrics.homesPowered}
          </div>
          <div className="kpi-value txt-amber">
            {summary.homesPowered.toLocaleString()}
          </div>
          <div className="kpi-sub">
            LCOE: ${summary.blendedLcoeUsdPerMwh.toFixed(0)}/MWh · {summary.paybackYears}{' '}
            {lang === 'uz' ? 'yil' : 'yrs'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <BatteryCharging size={13} /> {t.metrics.coverage}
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
            {lang === 'uz' ? 'soat' : 'h'}
          </div>
        </div>
      </section>

      {/* Regional Scenarios & Season Switcher */}
      <div className="presets-bar">
        <div className="presets-scroll">
          {SCENARIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-pill ${
                activePresetId === preset.id ? 'active' : ''
              }`}
              onClick={() => handleSelectPreset(preset.id)}
            >
              {lang === 'uz' ? preset.nameUz : preset.nameEn}
            </button>
          ))}
        </div>

        <div className="season-box">
          <span className="presets-label">{t.seasons.label}</span>
          <select
            className="season-select"
            value={params.grid.season}
            onChange={(e) =>
              updateParams((p) => ({
                ...p,
                grid: { ...p.grid, season: e.target.value as SeasonId },
              }))
            }
          >
            <option value="summer">{t.seasons.summer}</option>
            <option value="spring_autumn">{t.seasons.spring_autumn}</option>
            <option value="winter">{t.seasons.winter}</option>
          </select>
        </div>
      </div>

      {/* Navigation Tabs (single scrollable strip on mobile) */}
      <nav className="nav-tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'sandbox' ? 'active' : ''}`}
          onClick={() => setTab('sandbox')}
        >
          <Sun size={15} /> {t.tabs.sandbox}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'grid24h' ? 'active' : ''}`}
          onClick={() => setTab('grid24h')}
        >
          <Activity size={15} /> {t.tabs.grid24h}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'compare' ? 'active' : ''}`}
          onClick={() => setTab('compare')}
        >
          <BarChart3 size={15} /> {t.tabs.compare}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'experiments' ? 'active' : ''}`}
          onClick={() => setTab('experiments')}
        >
          <FlaskConical size={15} /> {t.tabs.experiments}
        </button>
      </nav>

      {/* TAB 1: ENERGY LAB */}
      {tab === 'sandbox' && (
        <div className="sources-grid">
          {/* SOLAR */}
          <div
            id="card-solar"
            className={`source-card ${
              highlightedSource === 'solar' ? 'highlighted' : ''
            } ${!params.solar.enabled ? 'disabled-card' : ''}`}
          >
            <div className="source-head">
              <div className="source-title">
                <Sun size={18} className="txt-amber" /> {t.sources.solar}
              </div>
              <div className="source-right">
                <span className="source-kw">
                  {currentPoint.solarKw.toFixed(1)} kW
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${params.solar.enabled ? 'on' : ''}`}
                  onClick={() =>
                    updateParams((p) => ({
                      ...p,
                      solar: { ...p.solar, enabled: !p.solar.enabled },
                    }))
                  }
                >
                  {params.solar.enabled ? t.controls.enabled : t.controls.disabled}
                </button>
              </div>
            </div>
            <div className="formula-chip">{t.formulas.solar}</div>
            <SourceVisual
              source="solar"
              solar={{
                params: params.solar,
                hourlyKw: currentPoint.solarKw,
                solarProfile: currentPoint.solarProfile,
              }}
              wind={{
                params: params.wind,
                hourlyOutput: hourlyWindOut,
                hourlySpeed: currentPoint.windSpeedAtHour,
              }}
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
                step={20}
                unit="W/m²"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, irradiance: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.area}
                value={params.solar.area}
                min={20}
                max={4000}
                step={20}
                unit="m²"
                onChange={(v) =>
                  updateParams((p) => ({ ...p, solar: { ...p.solar, area: v } }))
                }
              />
              <SliderRow
                label={t.controls.tiltAngle}
                value={params.solar.tiltAngle}
                min={0}
                max={90}
                unit="°"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, tiltAngle: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.cloudCover}
                value={params.solar.cloudCover}
                min={0}
                max={100}
                unit="%"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, cloudCover: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.temperature}
                value={params.solar.temperature}
                min={-15}
                max={55}
                unit="°C"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, temperature: v },
                  }))
                }
              />
            </div>
          </div>

          {/* WIND */}
          <div
            id="card-wind"
            className={`source-card ${
              highlightedSource === 'wind' ? 'highlighted' : ''
            } ${!params.wind.enabled ? 'disabled-card' : ''}`}
          >
            <div className="source-head">
              <div className="source-title">
                <Wind size={18} className="txt-cyan" /> {t.sources.wind}
              </div>
              <div className="source-right">
                <span className="source-kw">
                  {currentPoint.windKw.toFixed(1)} kW
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${params.wind.enabled ? 'on' : ''}`}
                  onClick={() =>
                    updateParams((p) => ({
                      ...p,
                      wind: { ...p.wind, enabled: !p.wind.enabled },
                    }))
                  }
                >
                  {params.wind.enabled ? t.controls.enabled : t.controls.disabled}
                </button>
              </div>
            </div>
            <div className="formula-chip">{t.formulas.wind}</div>
            <SourceVisual
              source="wind"
              solar={{
                params: params.solar,
                hourlyKw: currentPoint.solarKw,
                solarProfile: currentPoint.solarProfile,
              }}
              wind={{
                params: params.wind,
                hourlyOutput: hourlyWindOut,
                hourlySpeed: currentPoint.windSpeedAtHour,
              }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div>
              <span
                className={`status-pill ${
                  hourlyWindOut.status === 'cut_out_brake'
                    ? 'status-danger'
                    : hourlyWindOut.status === 'below_cut_in' ||
                      hourlyWindOut.status === 'disabled'
                    ? 'status-warn'
                    : 'status-ok'
                }`}
              >
                {t.windStatus[hourlyWindOut.status]}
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
                  updateParams((p) => ({ ...p, wind: { ...p.wind, windSpeed: v } }))
                }
              />
              <SliderRow
                label={t.controls.rotorRadius}
                value={params.wind.rotorRadius}
                min={5}
                max={60}
                unit="m"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    wind: { ...p.wind, rotorRadius: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.turbineCount}
                value={params.wind.turbineCount}
                min={1}
                max={15}
                unit=""
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    wind: { ...p.wind, turbineCount: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.airDensity}
                value={params.wind.airDensity}
                min={0.95}
                max={1.35}
                step={0.025}
                unit="kg/m³"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    wind: { ...p.wind, airDensity: v },
                  }))
                }
              />
            </div>
          </div>

          {/* HYDRO */}
          <div
            id="card-hydro"
            className={`source-card ${
              highlightedSource === 'hydro' ? 'highlighted' : ''
            } ${!params.hydro.enabled ? 'disabled-card' : ''}`}
          >
            <div className="source-head">
              <div className="source-title">
                <Droplets size={18} className="txt-cyan" /> {t.sources.hydro}
              </div>
              <div className="source-right">
                <span className="source-kw">
                  {currentPoint.hydroKw.toFixed(1)} kW
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${params.hydro.enabled ? 'on' : ''}`}
                  onClick={() =>
                    updateParams((p) => ({
                      ...p,
                      hydro: { ...p.hydro, enabled: !p.hydro.enabled },
                    }))
                  }
                >
                  {params.hydro.enabled ? t.controls.enabled : t.controls.disabled}
                </button>
              </div>
            </div>
            <div className="formula-chip">{t.formulas.hydro}</div>
            <SourceVisual
              source="hydro"
              solar={{
                params: params.solar,
                hourlyKw: currentPoint.solarKw,
                solarProfile: currentPoint.solarProfile,
              }}
              wind={{
                params: params.wind,
                hourlyOutput: hourlyWindOut,
                hourlySpeed: currentPoint.windSpeedAtHour,
              }}
              hydro={{ params: params.hydro, output: hydroOut }}
              geothermal={params.geothermal}
              biomass={params.biomass}
            />
            <div className="slider-group">
              <SliderRow
                label={t.controls.flowRate}
                value={params.hydro.flowRate}
                min={0.5}
                max={30}
                step={0.5}
                unit="m³/s"
                onChange={(v) =>
                  updateParams((p) => ({ ...p, hydro: { ...p.hydro, flowRate: v } }))
                }
              />
              <SliderRow
                label={t.controls.headHeight}
                value={params.hydro.headHeight}
                min={2}
                max={140}
                unit="m"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    hydro: { ...p.hydro, headHeight: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.hydroEfficiency}
                value={params.hydro.efficiency}
                min={60}
                max={94}
                unit="%"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    hydro: { ...p.hydro, efficiency: v },
                  }))
                }
              />
            </div>
          </div>

          {/* GEOTHERMAL */}
          <div
            id="card-geothermal"
            className={`source-card ${
              highlightedSource === 'geothermal' ? 'highlighted' : ''
            } ${!params.geothermal.enabled ? 'disabled-card' : ''}`}
          >
            <div className="source-head">
              <div className="source-title">
                <Flame size={18} className="txt-amber" /> {t.sources.geothermal}
              </div>
              <div className="source-right">
                <span className="source-kw">
                  {currentPoint.geothermalKw.toFixed(1)} kW
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${params.geothermal.enabled ? 'on' : ''}`}
                  onClick={() =>
                    updateParams((p) => ({
                      ...p,
                      geothermal: {
                        ...p.geothermal,
                        enabled: !p.geothermal.enabled,
                      },
                    }))
                  }
                >
                  {params.geothermal.enabled
                    ? t.controls.enabled
                    : t.controls.disabled}
                </button>
              </div>
            </div>
            <div className="formula-chip">
              {t.formulas.geo} · η_max: {geoOut.carnotLimitPercent.toFixed(0)}%
            </div>
            <SourceVisual
              source="geothermal"
              solar={{
                params: params.solar,
                hourlyKw: currentPoint.solarKw,
                solarProfile: currentPoint.solarProfile,
              }}
              wind={{
                params: params.wind,
                hourlyOutput: hourlyWindOut,
                hourlySpeed: currentPoint.windSpeedAtHour,
              }}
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
                  updateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, reservoirTemp: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.massFlowRate}
                value={params.geothermal.massFlowRate}
                min={1}
                max={40}
                step={1}
                unit="kg/s"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, massFlowRate: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.geoEfficiency}
                value={params.geothermal.plantEfficiency}
                min={8}
                max={22}
                unit="%"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, plantEfficiency: v },
                  }))
                }
              />
            </div>
          </div>

          {/* BIOMASS */}
          <div
            id="card-biomass"
            className={`source-card ${
              highlightedSource === 'biomass' ? 'highlighted' : ''
            } ${!params.biomass.enabled ? 'disabled-card' : ''}`}
          >
            <div className="source-head">
              <div className="source-title">
                <Leaf size={18} className="txt-emerald" /> {t.sources.biomass}
              </div>
              <div className="source-right">
                <span className="source-kw">
                  {currentPoint.biomassKw.toFixed(1)} kW
                </span>
                <button
                  type="button"
                  className={`toggle-btn ${params.biomass.enabled ? 'on' : ''}`}
                  onClick={() =>
                    updateParams((p) => ({
                      ...p,
                      biomass: { ...p.biomass, enabled: !p.biomass.enabled },
                    }))
                  }
                >
                  {params.biomass.enabled ? t.controls.enabled : t.controls.disabled}
                </button>
              </div>
            </div>
            <div className="formula-chip">
              {t.formulas.bio} · {bioOut.energyDensityKwhPerKg} kWh/kg
            </div>
            <SourceVisual
              source="biomass"
              solar={{
                params: params.solar,
                hourlyKw: currentPoint.solarKw,
                solarProfile: currentPoint.solarProfile,
              }}
              wind={{
                params: params.wind,
                hourlyOutput: hourlyWindOut,
                hourlySpeed: currentPoint.windSpeedAtHour,
              }}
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
                    updateParams((p) => ({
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
                max={90}
                unit="t"
                onChange={(v) =>
                  updateParams((p) => ({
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
                  updateParams((p) => ({
                    ...p,
                    biomass: { ...p.biomass, conversionEfficiency: v },
                  }))
                }
              />
            </div>
          </div>

          {/* BATTERY STORAGE & CITY GRID */}
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                <BatteryCharging size={18} className="txt-cyan" /> BESS &{' '}
                {lang === 'uz' ? 'Shahar Tarmogʻi' : 'City Grid'}
              </div>
              <div className="source-kw">
                {params.grid.batteryCapacityKwh.toLocaleString()} kWh
              </div>
            </div>
            <div className="formula-chip">
              CAPEX: ${summary.estimatedCapexUsd.toLocaleString()} · Payback:{' '}
              {summary.paybackYears} {lang === 'uz' ? 'yil' : 'yrs'}
            </div>
            <div className="slider-group">
              <SliderRow
                label={t.controls.batteryCapacity}
                value={params.grid.batteryCapacityKwh}
                min={0}
                max={30000}
                step={500}
                unit="kWh"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    grid: { ...p.grid, batteryCapacityKwh: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.batteryPower}
                value={params.grid.batteryMaxPowerKw}
                min={200}
                max={4000}
                step={100}
                unit="kW"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    grid: { ...p.grid, batteryMaxPowerKw: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.cityDemand}
                value={params.grid.cityDemandMultiplier}
                min={0.4}
                max={2.6}
                step={0.1}
                unit="x"
                onChange={(v) =>
                  updateParams((p) => ({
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
                  updateParams((p) => ({
                    ...p,
                    grid: { ...p.grid, initialSocPercent: v },
                  }))
                }
              />
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setTab('grid24h')}
              style={{ marginTop: 'auto', justifyContent: 'center' }}
            >
              <Activity size={16} /> {t.tabs.grid24h} →
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: 24H STACKED SMART GRID */}
      {tab === 'grid24h' && (
        <div className="grid-panel">
          <GridChart24h
            hourly={hourly}
            activeHour={activeHour}
            onSelectHour={(h) => {
              setIsPlaying(false);
              setActiveHour(h);
            }}
            sourceLabels={t.sources}
            labels={t.chart}
          />
          <div className="source-card">
            <div className="slider-group">
              <SliderRow
                label={t.controls.batteryCapacity}
                value={params.grid.batteryCapacityKwh}
                min={0}
                max={30000}
                step={500}
                unit="kWh"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    grid: { ...p.grid, batteryCapacityKwh: v },
                  }))
                }
              />
              <SliderRow
                label={t.controls.cityDemand}
                value={params.grid.cityDemandMultiplier}
                min={0.4}
                max={2.6}
                step={0.1}
                unit="x"
                onChange={(v) =>
                  updateParams((p) => ({
                    ...p,
                    grid: { ...p.grid, cityDemandMultiplier: v },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPARE & ECONOMICS */}
      {tab === 'compare' && (
        <ComparisonPanel
          summary={summary}
          sourceLabels={t.sources}
          labels={t.compare}
        />
      )}

      {/* TAB 4: LAB CHALLENGES */}
      {tab === 'experiments' && (
        <ExperimentsPanel
          lang={lang}
          params={params}
          summary={summary}
          onJumpToLab={() => setTab('sandbox')}
        />
      )}

      {/* Universal Lab Report Modal */}
      <ReportModal
        open={reportOpen}
        lang={lang}
        reportMarkdown={reportMarkdown}
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}

export default App;
