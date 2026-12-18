import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BatteryCharging,
  FileText,
  FlaskConical,
  Globe,
  Home,
  Leaf,
  RotateCcw,
  Sliders,
  TreePine,
  Zap,
} from 'lucide-react';
import {
  AllParams,
  DEFAULT_PARAMS,
  EnergySourceId,
  SeasonId,
  simulate24Hours,
} from './engine/energyPhysics';
import { SCENARIO_PRESETS } from './engine/presets';
import { Lang, TEXT } from './i18n/translations';
import { LiveMicrogridHub } from './components/LiveMicrogridHub';
import { GridChart24h } from './components/GridChart24h';
import { SingleSourceLab } from './components/SingleSourceLab';
import { ComparisonPanel } from './components/ComparisonPanel';
import { ExperimentsPanel } from './components/ExperimentsPanel';
import { ReportModal } from './components/ReportModal';

type TabId = 'grid24h' | 'single' | 'compare' | 'experiments';

interface QuickSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (val: number) => void;
}

const QuickSlider: React.FC<QuickSliderProps> = ({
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
  const [tab, setTab] = useState<TabId>('grid24h');
  const [selectedSource, setSelectedSource] = useState<EnergySourceId>('solar');
  const [params, setParams] = useState<AllParams>(DEFAULT_PARAMS);
  const [activePresetId, setActivePresetId] = useState<string>('uz-balanced');
  const [activeHour, setActiveHour] = useState<number>(13);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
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

  const handleSelectPreset = (id: string) => {
    const found = SCENARIO_PRESETS.find((p) => p.id === id);
    if (found) {
      setParams(found.params);
      setActivePresetId(found.id);
    }
  };

  const handleFocusSource = (id: EnergySourceId) => {
    setSelectedSource(id);
    setTab('single');
  };

  const reportMarkdown = useMemo(() => {
    const lines = [
      `# EcoGrid Lab 3.0 — ${
        lang === 'uz' ? 'Muqobil Energiya Loyiha Hisoboti' : 'Alternative Energy Lab Report'
      }`,
      ``,
      `- **${t.seasons.label}** ${t.seasons[params.grid.season]}`,
      `- **${lang === 'uz' ? 'Oʻrnatilgan Quvvat' : 'Installed Capacity'}:** ${Math.round(summary.totalInstalledKw).toLocaleString()} kW`,
      `- **${lang === 'uz' ? 'Kunlik Generatsiya' : 'Daily Generated'}:** ${Math.round(summary.dailyGeneratedKwh).toLocaleString()} kWh`,
      `- **${lang === 'uz' ? 'Foydali Yetkazilgan (Shahar)' : 'Useful Delivered (City)'}:** ${Math.round(summary.dailyDeliveredKwh).toLocaleString()} kWh / ${Math.round(summary.dailyDemandKwh).toLocaleString()} kWh`,
      `- **${lang === 'uz' ? 'Ortiqcha Isrof (Curtailed)' : 'Curtailed Waste'}:** ${Math.round(summary.curtailedKwh).toLocaleString()} kWh (${summary.curtailmentPercent}%)`,
      `- **${t.metrics.co2Saved}:** ${Math.round(summary.co2SavedKgPerDay).toLocaleString()} kg/kun (${Math.round(summary.co2SavedTonsPerYear).toLocaleString()} t/yil ≈ ${summary.treesEquivalent.toLocaleString()} ${lang === 'uz' ? 'daraxt' : 'trees'})`,
      `- **${t.metrics.homesPowered}:** ${summary.homesPowered.toLocaleString()}`,
      `- **${t.metrics.coverage}:** ${summary.renewableCoveragePercent}% (${t.metrics.blackoutHours}: ${summary.blackoutHours}h | BESS: ${Math.round(summary.startSocPercent)}% → ${Math.round(summary.endSocPercent)}%)`,
      `- **CAPEX:** $${summary.estimatedCapexUsd.toLocaleString()} | **LCOE:** $${summary.blendedLcoeUsdPerMwh.toFixed(1)}/MWh | **Payback:** ${summary.paybackYears} ${lang === 'uz' ? 'yil' : 'yrs'}`,
      ``,
      `## ${t.compare.mixTitle}`,
      ...summary.breakdown.map(
        (b) =>
          `- **${t.sources[b.id]}:** ${Math.round(b.ratedKw)} kW nominal · ${Math.round(b.dailyKwh).toLocaleString()} kWh (${b.sharePercent.toFixed(1)}%) · CAPEX $${b.capexUsd.toLocaleString()}`
      ),
    ];
    return lines.join('\n');
  }, [lang, params.grid.season, summary, t]);

  const sourceOrder: EnergySourceId[] = [
    'solar',
    'wind',
    'hydro',
    'geothermal',
    'biomass',
  ];

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand">
          <div className="brand-icon">
            <Zap size={22} />
          </div>
          <div>
            <h1>EcoGrid Lab 3.0</h1>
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

      {/* Primary Navigation Tabs right at top */}
      <nav className="nav-tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'grid24h' ? 'active' : ''}`}
          onClick={() => setTab('grid24h')}
        >
          <Activity size={15} /> {t.tabs.grid24h}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'single' ? 'active' : ''}`}
          onClick={() => setTab('single')}
        >
          <Sliders size={15} />{' '}
          {lang === 'uz' ? 'Manba Laboratoriyasi' : 'Source Physics Lab'}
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

      {/* Regional Scenarios & Season Bar */}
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

      {/* TAB 1: 24-HOUR SMART CITY GRID */}
      {tab === 'grid24h' && (
        <div className="grid-panel">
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

          {!summary.socSustainable && (
            <div className="warning-banner">
              <AlertTriangle size={15} />{' '}
              {lang === 'uz'
                ? `Batareya ogohlantirishi: Zaryad ${Math.round(summary.startSocPercent)}% dan ${Math.round(summary.endSocPercent)}% gacha tushib ketdi — kunlik generatsiya yetarli emas!`
                : `Sustainability warning: Battery dropped from ${Math.round(summary.startSocPercent)}% to ${Math.round(summary.endSocPercent)}% over 24h — increase generation!`}
            </div>
          )}

          {/* Airtight Delivered-Energy KPIs */}
          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">
                <Zap size={13} className="txt-emerald" />{' '}
                {lang === 'uz' ? 'Foydali Yetkazilgan' : 'Useful Delivered'}
              </div>
              <div className="kpi-value txt-emerald">
                {Math.round(summary.dailyDeliveredKwh).toLocaleString()} kWh
              </div>
              <div className="kpi-sub">
                {lang === 'uz' ? 'Jami:' : 'Gen:'}{' '}
                {Math.round(summary.dailyGeneratedKwh).toLocaleString()} ·{' '}
                {lang === 'uz' ? 'Isrof:' : 'Waste:'} {summary.curtailmentPercent}%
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
                <TreePine size={12} />{' '}
                {Math.round(summary.co2SavedTonsPerYear).toLocaleString()} t/
                {lang === 'uz' ? 'yil' : 'yr'}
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
                LCOE: ${summary.blendedLcoeUsdPerMwh.toFixed(0)}/MWh ·{' '}
                {summary.paybackYears} {lang === 'uz' ? 'yil' : 'yrs'}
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
                {lang === 'uz' ? 'soat' : 'h'} · SoC {Math.round(summary.startSocPercent)}→
                {Math.round(summary.endSocPercent)}%
              </div>
            </div>
          </section>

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

          {/* Quick Live Mix & BESS Controls right underneath chart */}
          <div className="sources-grid">
            <div className="source-card">
              <h3 className="card-heading">
                {lang === 'uz'
                  ? 'Stansiyalarni Yoqish / Oʻchirish (Batafsil sozlash uchun bosing)'
                  : 'Toggle Energy Sources (Click name for Physics Lab)'}
              </h3>
              <div className="mix-toggle-list">
                {sourceOrder.map((id) => {
                  const enabled = params[id].enabled;
                  const b = summary.breakdown.find((x) => x.id === id);
                  return (
                    <div key={id} className="mix-toggle-row">
                      <button
                        type="button"
                        className="mix-name-btn"
                        onClick={() => handleFocusSource(id)}
                      >
                        <strong>{t.sources[id]}</strong>
                        <span className="muted">
                          {Math.round(b?.ratedKw ?? 0)} kW ·{' '}
                          {Math.round(b?.dailyKwh ?? 0).toLocaleString()} kWh/kun
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`toggle-btn ${enabled ? 'on' : ''}`}
                        onClick={() =>
                          updateParams((p) => ({
                            ...p,
                            [id]: { ...p[id], enabled: !p[id].enabled },
                          }))
                        }
                      >
                        {enabled ? t.controls.enabled : t.controls.disabled}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="source-card">
              <div className="source-head">
                <h3 className="card-heading">
                  {lang === 'uz'
                    ? 'Batareya (BESS) & Shahar Yuklamasi'
                    : 'Battery Storage (BESS) & City Load'}
                </h3>
                <span className="source-kw">
                  ${(summary.estimatedCapexUsd / 1_000_000).toFixed(2)}M
                </span>
              </div>
              <div className="slider-group">
                <QuickSlider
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
                <QuickSlider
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
                <QuickSlider
                  label={t.controls.cityDemand}
                  value={params.grid.cityDemandMultiplier}
                  min={0.4}
                  max={2.6}
                  step={0.05}
                  unit="x"
                  onChange={(v) =>
                    updateParams((p) => ({
                      ...p,
                      grid: { ...p.grid, cityDemandMultiplier: v },
                    }))
                  }
                />
                <QuickSlider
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
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ISOLATED SINGLE-SOURCE PHYSICS LAB */}
      {tab === 'single' && (
        <SingleSourceLab
          lang={lang}
          selectedSource={selectedSource}
          onSelectSource={setSelectedSource}
          params={params}
          onUpdateParams={updateParams}
        />
      )}

      {/* TAB 3: COMPARE & ECONOMICS */}
      {tab === 'compare' && (
        <ComparisonPanel
          lang={lang}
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
          onJumpToGrid={() => setTab('grid24h')}
        />
      )}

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
