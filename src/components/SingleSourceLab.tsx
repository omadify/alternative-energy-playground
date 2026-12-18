import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Calculator,
  Droplets,
  Flame,
  Leaf,
  Sun,
  Wind,
} from 'lucide-react';
import {
  AllParams,
  BIOMASS_LHVS_KWH_PER_KG,
  BiomassFuelType,
  calculateBiomass,
  calculateGeothermal,
  calculateHydro,
  calculateSolar,
  calculateWind,
  EnergySourceId,
  WIND_CUT_IN,
  WIND_CUT_OUT,
  WIND_RATED,
} from '../engine/energyPhysics';
import { Lang, TEXT } from '../i18n/translations';
import { SourceVisual } from './SourceVisuals';

interface SingleSourceLabProps {
  lang: Lang;
  selectedSource: EnergySourceId;
  onSelectSource: (id: EnergySourceId) => void;
  params: AllParams;
  onUpdateParams: (updater: (prev: AllParams) => AllParams) => void;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
}

const LabSlider: React.FC<SliderProps> = ({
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

export const SingleSourceLab: React.FC<SingleSourceLabProps> = ({
  lang,
  selectedSource,
  onSelectSource,
  params,
  onUpdateParams,
}) => {
  const t = TEXT[lang];

  // Isolated direct physics calculations (no hidden hour override!)
  const solarDirect = useMemo(
    () =>
      calculateSolar(
        { ...params.solar, enabled: true },
        params.grid.season
      ),
    [params.solar, params.grid.season]
  );
  const windDirect = useMemo(
    () => calculateWind({ ...params.wind, enabled: true }),
    [params.wind]
  );
  const hydroDirect = useMemo(
    () => calculateHydro({ ...params.hydro, enabled: true }),
    [params.hydro]
  );
  const geoDirect = useMemo(
    () => calculateGeothermal({ ...params.geothermal, enabled: true }),
    [params.geothermal]
  );
  const bioDirect = useMemo(
    () => calculateBiomass({ ...params.biomass, enabled: true }),
    [params.biomass]
  );

  // Characteristic physics curve data
  const curveData = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    if (selectedSource === 'solar') {
      for (let deg = 0; deg <= 90; deg += 3) {
        const res = calculateSolar(
          { ...params.solar, enabled: true, tiltAngle: deg },
          params.grid.season
        );
        pts.push({ x: deg, y: res.powerKw });
      }
      return {
        title:
          lang === 'uz'
            ? 'Xarakteristika: Quvvat vs Panel Burchagi (0°–90°)'
            : 'Curve: Power vs Panel Tilt Angle (0°–90°)',
        pts,
        xMin: 0,
        xMax: 90,
        xUnit: '°',
        curX: params.solar.tiltAngle,
        curY: solarDirect.powerKw,
        color: '#facc15',
      };
    }
    if (selectedSource === 'wind') {
      for (let v = 0; v <= 30; v += 0.5) {
        const res = calculateWind({ ...params.wind, enabled: true, windSpeed: v });
        pts.push({ x: v, y: res.powerKw });
      }
      return {
        title:
          lang === 'uz'
            ? `Quvvat Egri Chizigʻi: P(v) ~ v³ (Cut-in ${WIND_CUT_IN}, Nominal ${WIND_RATED}, Tormoz >${WIND_CUT_OUT} m/s)`
            : `Turbine Power Curve: P(v) ~ v³ (Cut-in ${WIND_CUT_IN}, Rated ${WIND_RATED}, Cut-out >${WIND_CUT_OUT} m/s)`,
        pts,
        xMin: 0,
        xMax: 30,
        xUnit: ' m/s',
        curX: params.wind.windSpeed,
        curY: windDirect.powerKw,
        color: '#38bdf8',
      };
    }
    if (selectedSource === 'hydro') {
      for (let h = 2; h <= 120; h += 4) {
        const res = calculateHydro({ ...params.hydro, enabled: true, headHeight: h });
        pts.push({ x: h, y: res.powerKw });
      }
      return {
        title:
          lang === 'uz'
            ? 'Xarakteristika: Quvvat vs Bosim Balandligi H (2–120 m)'
            : 'Curve: Power vs Hydraulic Head H (2–120 m)',
        pts,
        xMin: 2,
        xMax: 120,
        xUnit: ' m',
        curX: params.hydro.headHeight,
        curY: hydroDirect.powerKw,
        color: '#0ea5e9',
      };
    }
    if (selectedSource === 'geothermal') {
      for (let temp = 90; temp <= 320; temp += 10) {
        const res = calculateGeothermal({
          ...params.geothermal,
          enabled: true,
          reservoirTemp: temp,
        });
        pts.push({ x: temp, y: res.powerKw });
      }
      return {
        title:
          lang === 'uz'
            ? 'Xarakteristika: Quvvat vs Yer Osti Harorati (90–320°C)'
            : 'Curve: Power vs Reservoir Temp (90–320°C)',
        pts,
        xMin: 90,
        xMax: 320,
        xUnit: '°C',
        curX: params.geothermal.reservoirTemp,
        curY: geoDirect.powerKw,
        color: '#fb923c',
      };
    }
    // Biomass mass sweep
    for (let m = 1; m <= 60; m += 2) {
      const res = calculateBiomass({
        ...params.biomass,
        enabled: true,
        dailyMassTons: m,
      });
      pts.push({ x: m, y: res.powerKw });
    }
    return {
      title:
        lang === 'uz'
          ? 'Xarakteristika: Quvvat vs Kunlik Yoqilgʻi Massasi (1–60 t)'
          : 'Curve: Power vs Daily Fuel Mass (1–60 t)',
      pts,
      xMin: 1,
      xMax: 60,
      xUnit: ' t',
      curX: params.biomass.dailyMassTons,
      curY: bioDirect.powerKw,
      color: '#4ade80',
    };
  }, [
    selectedSource,
    params,
    solarDirect.powerKw,
    windDirect.powerKw,
    hydroDirect.powerKw,
    geoDirect.powerKw,
    bioDirect.powerKw,
    lang,
  ]);

  // SVG plot geometry
  const W = 460;
  const H = 175;
  const pad = { top: 16, right: 18, bottom: 26, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const maxY = Math.max(10, ...curveData.pts.map((p) => p.y)) * 1.1;
  const mapX = (x: number) =>
    pad.left + ((x - curveData.xMin) / (curveData.xMax - curveData.xMin)) * plotW;
  const mapY = (y: number) => pad.top + plotH - (y / maxY) * plotH;

  const linePath = curveData.pts
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.y).toFixed(1)}`
    )
    .join(' ');
  const areaPath = `${linePath} L ${mapX(curveData.xMax).toFixed(1)} ${(
    pad.top + plotH
  ).toFixed(1)} L ${mapX(curveData.xMin).toFixed(1)} ${(pad.top + plotH).toFixed(
    1
  )} Z`;

  const sourceButtons: Array<{
    id: EnergySourceId;
    icon: React.ReactNode;
    kw: number;
  }> = [
    { id: 'solar', icon: <Sun size={15} />, kw: solarDirect.powerKw },
    { id: 'wind', icon: <Wind size={15} />, kw: windDirect.powerKw },
    { id: 'hydro', icon: <Droplets size={15} />, kw: hydroDirect.powerKw },
    { id: 'geothermal', icon: <Flame size={15} />, kw: geoDirect.powerKw },
    { id: 'biomass', icon: <Leaf size={15} />, kw: bioDirect.powerKw },
  ];

  // Live exact formula substitution text
  const stepMath = (() => {
    if (selectedSource === 'solar') {
      return `G_eff = ${solarDirect.effectiveIrradiance.toFixed(0)} W/m² | T_cell (NOCT) = ${solarDirect.cellTempC.toFixed(1)}°C | η_eff = ${solarDirect.effectiveEfficiency.toFixed(1)}% → P = ${solarDirect.effectiveIrradiance.toFixed(0)} × ${params.solar.area} m² × ${(solarDirect.effectiveEfficiency / 100).toFixed(3)} = ${solarDirect.powerKw.toFixed(1)} kW (Nominal: ${solarDirect.ratedKw.toFixed(0)} kWp)`;
    }
    if (selectedSource === 'wind') {
      const vEff =
        windDirect.status === 'below_cut_in' ||
        windDirect.status === 'cut_out_brake' ||
        windDirect.status === 'manual_brake'
          ? 0
          : Math.min(params.wind.windSpeed, WIND_RATED);
      return `A = π × ${params.wind.rotorRadius}² = ${Math.round(windDirect.sweptArea)} m² | P = ½ × ${params.wind.airDensity} × ${Math.round(windDirect.sweptArea)} × ${vEff}³ × 0.42 × ${params.wind.turbineCount} = ${windDirect.powerKw.toFixed(1)} kW (Nominal: ${windDirect.ratedKw.toFixed(0)} kW)`;
    }
    if (selectedSource === 'hydro') {
      return `P = ${(params.hydro.efficiency / 100).toFixed(2)} × 1000 × 9.81 × ${params.hydro.flowRate} × ${params.hydro.headHeight} = ${hydroDirect.powerKw.toFixed(1)} kW (${(hydroDirect.powerKw * 24).toFixed(0)} kWh/kun)`;
    }
    if (selectedSource === 'geothermal') {
      const dT = Math.max(0, params.geothermal.reservoirTemp - 65);
      return `ΔT = ${dT}°C | Karno max = ${geoDirect.carnotLimitPercent.toFixed(1)}% | η_eff = ${geoDirect.effectiveEfficiencyPercent.toFixed(1)}% → P = ${params.geothermal.massFlowRate} × 4.18 × ${dT} × ${(geoDirect.effectiveEfficiencyPercent / 100).toFixed(3)} = ${geoDirect.powerKw.toFixed(1)} kW`;
    }
    const lhv = BIOMASS_LHVS_KWH_PER_KG[params.biomass.fuelType];
    return `E_kun = ${params.biomass.dailyMassTons * 1000} kg × ${lhv} kWh/kg × ${(params.biomass.conversionEfficiency / 100).toFixed(2)} = ${Math.round(bioDirect.dailyKwh).toLocaleString()} kWh → P = ${bioDirect.powerKw.toFixed(1)} kW`;
  })();

  return (
    <div className="single-lab">
      {/* Clean Source Picker */}
      <div className="source-picker">
        {sourceButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            className={`picker-pill ${selectedSource === btn.id ? 'active' : ''}`}
            onClick={() => onSelectSource(btn.id)}
          >
            {btn.icon}
            <span>{t.sources[btn.id].split(' ')[0]}</span>
            <strong>{btn.kw.toFixed(0)} kW</strong>
          </button>
        ))}
      </div>

      {/* Main Workbench: Visual + Physics Curve + Sliders */}
      <div className="workbench-grid">
        {/* LEFT COLUMN: Animated Visual + Interactive Characteristic Curve */}
        <div className="workbench-visuals">
          <div className="source-card">
            <div className="source-head">
              <div className="source-title">
                {t.sources[selectedSource]} —{' '}
                {lang === 'uz' ? 'Bevoista Sinov' : 'Direct Physics Test'}
              </div>
              <div className="source-kw">
                {curveData.curY.toFixed(1)} kW
              </div>
            </div>

            <SourceVisual
              source={selectedSource}
              solar={{
                params: { ...params.solar, enabled: true },
                hourlyKw: solarDirect.powerKw,
                solarProfile: params.solar.irradiance > 0 ? 1 : 0,
                effectiveTiltDeg: solarDirect.effectiveTiltDeg,
              }}
              wind={{
                params: { ...params.wind, enabled: true },
                hourlyOutput: windDirect,
                hourlySpeed: params.wind.windSpeed,
              }}
              hydro={{
                params: { ...params.hydro, enabled: true },
                output: hydroDirect,
              }}
              geothermal={{ ...params.geothermal, enabled: true }}
              geoOutput={geoDirect}
              biomass={{ ...params.biomass, enabled: true }}
              bioOutput={bioDirect}
            />

            {/* Exact Live Formula Calculator Readout */}
            <div className="calc-box">
              <div className="calc-head">
                <Calculator size={13} />{' '}
                {lang === 'uz'
                  ? 'Jonli Formula Hisob-kitobi'
                  : 'Live Step-by-Step Calculation'}
              </div>
              <div className="calc-text">{stepMath}</div>
            </div>

            {selectedSource === 'geothermal' && geoDirect.clampedByCarnot && (
              <div className="warning-banner">
                <AlertTriangle size={14} />{' '}
                {lang === 'uz'
                  ? `Termodinamik cheklov: ${params.geothermal.reservoirTemp}°C da amaliy FIK Karno chegarasidan (max ${geoDirect.maxPracticalEfficiencyPercent.toFixed(1)}%) osha olmaydi!`
                  : `Thermodynamic limit: at ${params.geothermal.reservoirTemp}°C practical efficiency is capped at ${geoDirect.maxPracticalEfficiencyPercent.toFixed(1)}% (65% of Carnot).`}
              </div>
            )}
          </div>

          {/* Live Characteristic Curve */}
          <div className="source-card">
            <h3 className="card-heading">{curveData.title}</h3>
            <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg">
              {[0, 0.5, 1].map((f) => {
                const y = pad.top + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line
                      x1={pad.left}
                      y1={y}
                      x2={W - pad.right}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 6}
                      y={y + 4}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="10.5"
                    >
                      {Math.round(maxY * f)}
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill={curveData.color} opacity="0.16" />
              <path
                d={linePath}
                fill="none"
                stroke={curveData.color}
                strokeWidth="2.5"
              />

              {/* Current Operating Point Marker */}
              <line
                x1={mapX(curveData.curX)}
                y1={pad.top}
                x2={mapX(curveData.curX)}
                y2={pad.top + plotH}
                stroke="#f8fafc"
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />
              <circle
                cx={mapX(curveData.curX)}
                cy={mapY(curveData.curY)}
                r="5.5"
                fill={curveData.color}
                stroke="#050a14"
                strokeWidth="2"
              />

              <text
                x={pad.left}
                y={H - 6}
                fill="#94a3b8"
                fontSize="10.5"
              >
                {curveData.xMin}
                {curveData.xUnit}
              </text>
              <text
                x={mapX(curveData.curX)}
                y={H - 6}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="10.5"
                fontWeight="700"
              >
                {curveData.curX}
                {curveData.xUnit}
              </text>
              <text
                x={W - pad.right}
                y={H - 6}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="10.5"
              >
                {curveData.xMax}
                {curveData.xUnit}
              </text>
            </svg>
          </div>
        </div>

        {/* RIGHT COLUMN: Focused Parameter Controls for Selected Source */}
        <div className="source-card">
          <div className="source-head">
            <div className="source-title">
              {lang === 'uz' ? 'Parametrlarni Sozlash' : 'Experiment Parameters'}
            </div>
            <button
              type="button"
              className={`toggle-btn ${params[selectedSource].enabled ? 'on' : ''}`}
              onClick={() =>
                onUpdateParams((p) => ({
                  ...p,
                  [selectedSource]: {
                    ...p[selectedSource],
                    enabled: !p[selectedSource].enabled,
                  },
                }))
              }
            >
              {lang === 'uz' ? 'Tarmoqda: ' : 'In Grid: '}
              {params[selectedSource].enabled
                ? t.controls.enabled
                : t.controls.disabled}
            </button>
          </div>

          <div className="formula-chip">{t.formulas[selectedSource === 'geothermal' ? 'geo' : selectedSource === 'biomass' ? 'bio' : selectedSource]}</div>

          {selectedSource === 'solar' && (
            <div className="slider-group">
              <LabSlider
                label={t.controls.irradiance}
                value={params.solar.irradiance}
                min={0}
                max={1200}
                step={20}
                unit="W/m²"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, solar: { ...p.solar, irradiance: v } }))
                }
              />
              <LabSlider
                label={t.controls.area}
                value={params.solar.area}
                min={20}
                max={6000}
                step={50}
                unit="m²"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, solar: { ...p.solar, area: v } }))
                }
              />
              <LabSlider
                label={t.controls.panelEfficiency}
                value={params.solar.panelEfficiency}
                min={14}
                max={26}
                step={0.5}
                unit="%"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, panelEfficiency: v },
                  }))
                }
              />
              <LabSlider
                label={`${t.controls.tiltAngle} (opt: ${solarDirect.optimalTiltDeg}°)`}
                value={params.solar.tiltAngle}
                min={0}
                max={90}
                unit="°"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, solar: { ...p.solar, tiltAngle: v } }))
                }
              />
              <LabSlider
                label={t.controls.cloudCover}
                value={params.solar.cloudCover}
                min={0}
                max={100}
                unit="%"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, solar: { ...p.solar, cloudCover: v } }))
                }
              />
              <LabSlider
                label={`${t.controls.temperature} (Panel: ${solarDirect.cellTempC.toFixed(0)}°C)`}
                value={params.solar.temperature}
                min={-15}
                max={55}
                unit="°C"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    solar: { ...p.solar, temperature: v },
                  }))
                }
              />
            </div>
          )}

          {selectedSource === 'wind' && (
            <div className="slider-group">
              <div>
                <span
                  className={`status-pill ${
                    windDirect.status === 'cut_out_brake'
                      ? 'status-danger'
                      : windDirect.status === 'below_cut_in'
                      ? 'status-warn'
                      : 'status-ok'
                  }`}
                >
                  {t.windStatus[windDirect.status]}
                </span>
              </div>
              <LabSlider
                label={t.controls.windSpeed}
                value={params.wind.windSpeed}
                min={0}
                max={30}
                step={0.5}
                unit="m/s"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, wind: { ...p.wind, windSpeed: v } }))
                }
              />
              <LabSlider
                label={t.controls.rotorRadius}
                value={params.wind.rotorRadius}
                min={5}
                max={55}
                unit="m"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, wind: { ...p.wind, rotorRadius: v } }))
                }
              />
              <LabSlider
                label={t.controls.turbineCount}
                value={params.wind.turbineCount}
                min={1}
                max={15}
                unit=""
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, wind: { ...p.wind, turbineCount: v } }))
                }
              />
              <LabSlider
                label={t.controls.airDensity}
                value={params.wind.airDensity}
                min={0.95}
                max={1.35}
                step={0.025}
                unit="kg/m³"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, wind: { ...p.wind, airDensity: v } }))
                }
              />
            </div>
          )}

          {selectedSource === 'hydro' && (
            <div className="slider-group">
              <LabSlider
                label={t.controls.flowRate}
                value={params.hydro.flowRate}
                min={0.5}
                max={30}
                step={0.5}
                unit="m³/s"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, hydro: { ...p.hydro, flowRate: v } }))
                }
              />
              <LabSlider
                label={t.controls.headHeight}
                value={params.hydro.headHeight}
                min={2}
                max={120}
                unit="m"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, hydro: { ...p.hydro, headHeight: v } }))
                }
              />
              <LabSlider
                label={t.controls.hydroEfficiency}
                value={params.hydro.efficiency}
                min={60}
                max={94}
                unit="%"
                onChange={(v) =>
                  onUpdateParams((p) => ({ ...p, hydro: { ...p.hydro, efficiency: v } }))
                }
              />
            </div>
          )}

          {selectedSource === 'geothermal' && (
            <div className="slider-group">
              <LabSlider
                label={t.controls.reservoirTemp}
                value={params.geothermal.reservoirTemp}
                min={90}
                max={320}
                step={5}
                unit="°C"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, reservoirTemp: v },
                  }))
                }
              />
              <LabSlider
                label={t.controls.massFlowRate}
                value={params.geothermal.massFlowRate}
                min={1}
                max={40}
                unit="kg/s"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, massFlowRate: v },
                  }))
                }
              />
              <LabSlider
                label={t.controls.geoEfficiency}
                value={params.geothermal.plantEfficiency}
                min={8}
                max={22}
                unit="%"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    geothermal: { ...p.geothermal, plantEfficiency: v },
                  }))
                }
              />
            </div>
          )}

          {selectedSource === 'biomass' && (
            <div className="slider-group">
              <div className="slider-row">
                <div className="slider-label-row">
                  <span>{t.controls.fuelType}</span>
                </div>
                <select
                  className="fuel-select"
                  value={params.biomass.fuelType}
                  onChange={(e) =>
                    onUpdateParams((p) => ({
                      ...p,
                      biomass: {
                        ...p.biomass,
                        fuelType: e.target.value as BiomassFuelType,
                      },
                    }))
                  }
                >
                  <option value="agricultural">{t.fuels.agricultural}</option>
                  <option value="wood_pellets">{t.fuels.wood_pellets}</option>
                  <option value="biogas">{t.fuels.biogas}</option>
                </select>
              </div>
              <LabSlider
                label={t.controls.dailyMass}
                value={params.biomass.dailyMassTons}
                min={1}
                max={60}
                unit="t/kun"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    biomass: { ...p.biomass, dailyMassTons: v },
                  }))
                }
              />
              <LabSlider
                label={t.controls.bioEfficiency}
                value={params.biomass.conversionEfficiency}
                min={22}
                max={42}
                unit="%"
                onChange={(v) =>
                  onUpdateParams((p) => ({
                    ...p,
                    biomass: { ...p.biomass, conversionEfficiency: v },
                  }))
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
