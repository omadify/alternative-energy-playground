import React from 'react';
import { ArrowDown, ArrowUp, BatteryCharging, Building2, Pause, Play } from 'lucide-react';
import { EnergySourceId, HourlyPoint } from '../engine/energyPhysics';

interface LiveMicrogridHubProps {
  currentPoint: HourlyPoint;
  activeHour: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSelectHour: (h: number) => void;
  onFocusSource?: (id: EnergySourceId) => void;
  sourceLabels: Record<EnergySourceId, string>;
  clockLabels: {
    play: string;
    pause: string;
    hourLabel: string;
    day: string;
    night: string;
    surplus: string;
    balanced: string;
    blackout: string;
    charging: string;
    discharging: string;
    idle: string;
  };
}

const SOURCE_META: Array<{
  id: EnergySourceId;
  color: string;
  y: number;
}> = [
  { id: 'solar', color: '#facc15', y: 38 },
  { id: 'wind', color: '#38bdf8', y: 80 },
  { id: 'hydro', color: '#0ea5e9', y: 122 },
  { id: 'geothermal', color: '#fb923c', y: 164 },
  { id: 'biomass', color: '#4ade80', y: 206 },
];

export const LiveMicrogridHub: React.FC<LiveMicrogridHubProps> = ({
  currentPoint,
  activeHour,
  isPlaying,
  onTogglePlay,
  onSelectHour,
  onFocusSource,
  sourceLabels,
  clockLabels,
}) => {
  const isDay = currentPoint.solarProfile > 0.04;
  const isBlackout = currentPoint.deficitKw > 5;
  const isSurplus = currentPoint.surplusKw > 5;

  const powerMap: Record<EnergySourceId, number> = {
    solar: currentPoint.solarKw,
    wind: currentPoint.windKw,
    hydro: currentPoint.hydroKw,
    geothermal: currentPoint.geothermalKw,
    biomass: currentPoint.biomassKw,
  };

  const batState =
    currentPoint.batteryFlowKw > 3
      ? 'charging'
      : currentPoint.batteryFlowKw < -3
      ? 'discharging'
      : 'idle';

  const gridStatusText = isBlackout
    ? clockLabels.blackout
    : isSurplus
    ? clockLabels.surplus
    : clockLabels.balanced;

  const gridStatusColor = isBlackout
    ? '#f43f5e'
    : isSurplus
    ? '#22d3ee'
    : '#10b981';

  const skyX = 240 + (activeHour / 23) * 440;
  const skyArcY = 48 - Math.sin((activeHour / 23) * Math.PI) * 28;

  return (
    <section className="microgrid-card">
      {/* Compact Non-Wrapping Toolbar */}
      <div className="microgrid-toolbar">
        <div className="clock-left">
          <button
            className="btn-primary btn-sm nowrap-btn"
            onClick={onTogglePlay}
            type="button"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? clockLabels.pause : clockLabels.play}</span>
          </button>
          <span className="clock-readout">
            {String(activeHour).padStart(2, '0')}:00
            <span className="clock-tag">
              {isDay ? `☀️ ${clockLabels.day}` : `🌙 ${clockLabels.night}`}
            </span>
          </span>
        </div>

        <div className="clock-scrubber">
          <input
            type="range"
            min={0}
            max={23}
            value={activeHour}
            aria-label={clockLabels.hourLabel}
            onChange={(e) => onSelectHour(Number(e.target.value))}
          />
        </div>

        <div
          className="grid-state-badge"
          style={{
            borderColor: gridStatusColor,
            color: gridStatusColor,
          }}
        >
          <span
            className="pulse-dot"
            style={{ backgroundColor: gridStatusColor }}
          />
          {gridStatusText}
        </div>
      </div>

      {/* DESKTOP SVG TOPOLOGY (>= 700px) */}
      <div className="microgrid-desktop">
        <svg
          viewBox="0 0 820 245"
          className="microgrid-svg"
          role="img"
          aria-label="Live Smart Microgrid Topology"
        >
          <defs>
            <linearGradient id="skyGradV3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDay ? '#0c2340' : '#050914'} />
              <stop offset="100%" stopColor={isDay ? '#0f172a' : '#0b1120'} />
            </linearGradient>
          </defs>

          <rect width="820" height="245" rx="14" fill="url(#skyGradV3)" />

          <circle
            cx={skyX}
            cy={skyArcY}
            r={isDay ? 12 : 9}
            fill={isDay ? '#facc15' : '#cbd5e1'}
            opacity={isDay ? 0.88 : 0.55}
          />

          {SOURCE_META.map((src) => {
            const kw = powerMap[src.id];
            const active = kw > 0.5;
            const strokeW = active ? Math.min(5, Math.max(1.8, kw / 120)) : 1.2;

            return (
              <g
                key={src.id}
                className="hub-node"
                onClick={() => onFocusSource?.(src.id)}
                style={{ cursor: onFocusSource ? 'pointer' : 'default' }}
              >
                <path
                  d={`M 188 ${src.y} C 265 ${src.y}, 280 122, 360 122`}
                  fill="none"
                  stroke={active ? src.color : '#1e293b'}
                  strokeWidth={strokeW}
                  opacity={active ? 0.3 : 0.7}
                />
                {active && (
                  <path
                    d={`M 188 ${src.y} C 265 ${src.y}, 280 122, 360 122`}
                    fill="none"
                    stroke={src.color}
                    strokeWidth={strokeW}
                    strokeDasharray="7 11"
                    className="energy-flow-line"
                  />
                )}
                <rect
                  x="18"
                  y={src.y - 16}
                  width="170"
                  height="32"
                  rx="8"
                  fill="#0f172a"
                  stroke={active ? src.color : '#334155'}
                  strokeWidth="1.5"
                />
                <circle
                  cx="33"
                  cy={src.y}
                  r="4.5"
                  fill={active ? src.color : '#475569'}
                />
                <text
                  x="44"
                  y={src.y + 4}
                  fill="#e2e8f0"
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {sourceLabels[src.id].split(' ')[0]}
                </text>
                <text
                  x="178"
                  y={src.y + 4}
                  textAnchor="end"
                  fill={active ? src.color : '#64748b'}
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {kw.toFixed(0)} kW
                </text>
              </g>
            );
          })}

          {/* Smart Bus */}
          <g>
            <rect
              x="358"
              y="84"
              width="136"
              height="76"
              rx="14"
              fill="#111c33"
              stroke={gridStatusColor}
              strokeWidth="2"
            />
            <text
              x="426"
              y="108"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
              fontWeight="700"
            >
              SMART GRID BUS
            </text>
            <text
              x="426"
              y="131"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="17"
              fontWeight="800"
            >
              {Math.round(currentPoint.totalGenKw)} kW
            </text>
            <text
              x="426"
              y="149"
              textAnchor="middle"
              fill={gridStatusColor}
              fontSize="10.5"
              fontWeight="600"
            >
              {currentPoint.surplusKw > 5
                ? `+${Math.round(currentPoint.surplusKw)} kW`
                : currentPoint.deficitKw > 5
                ? `-${Math.round(currentPoint.deficitKw)} kW`
                : '100% Sync'}
            </text>
          </g>

          {/* BESS Module */}
          <g>
            <line
              x1="426"
              y1="160"
              x2="426"
              y2="188"
              stroke={
                batState === 'charging'
                  ? '#10b981'
                  : batState === 'discharging'
                  ? '#f59e0b'
                  : '#334155'
              }
              strokeWidth="3.5"
              strokeDasharray={batState !== 'idle' ? '5 5' : 'none'}
              className={
                batState === 'charging'
                  ? 'energy-flow-line'
                  : batState === 'discharging'
                  ? 'energy-flow-reverse'
                  : ''
              }
            />
            <rect
              x="348"
              y="188"
              width="156"
              height="42"
              rx="9"
              fill="#0f172a"
              stroke="#22d3ee"
              strokeWidth="1.5"
            />
            <rect
              x="354"
              y="194"
              width={Math.max(4, (currentPoint.batterySocPercent / 100) * 144)}
              height="30"
              rx="6"
              fill="#06b6d4"
              opacity="0.25"
            />
            <text x="362" y="208" fill="#22d3ee" fontSize="11" fontWeight="700">
              BESS {Math.round(currentPoint.batterySocPercent)}%
            </text>
            <text x="362" y="222" fill="#cbd5e1" fontSize="9.5">
              {clockLabels[batState]} ({currentPoint.batteryFlowKw >= 0 ? '+' : ''}
              {Math.round(currentPoint.batteryFlowKw)} kW)
            </text>
          </g>

          {/* Feeder -> City */}
          <path
            d="M 494 122 L 605 122"
            fill="none"
            stroke={isBlackout ? '#f43f5e' : '#10b981'}
            strokeWidth="4.5"
            opacity="0.3"
          />
          <path
            d="M 494 122 L 605 122"
            fill="none"
            stroke={isBlackout ? '#f43f5e' : '#10b981'}
            strokeWidth="4.5"
            strokeDasharray="8 10"
            className="energy-flow-line"
          />

          <g transform="translate(608, 48)">
            <rect
              x="0"
              y="0"
              width="192"
              height="154"
              rx="14"
              fill="#0f172a"
              stroke={isBlackout ? '#f43f5e' : '#1e293b'}
              strokeWidth="1.8"
            />
            <rect x="20" y="54" width="32" height="66" rx="3" fill="#1e293b" />
            <rect x="58" y="34" width="40" height="86" rx="3" fill="#273549" />
            <rect x="104" y="46" width="34" height="74" rx="3" fill="#1e293b" />
            <rect x="144" y="64" width="28" height="56" rx="3" fill="#273549" />
            {[
              [26, 62], [38, 62], [26, 78], [38, 78],
              [66, 44], [82, 44], [66, 60], [82, 60], [66, 76], [82, 76],
              [111, 56], [124, 56], [111, 72], [124, 72],
              [151, 74], [161, 74], [151, 90], [161, 90],
            ].map(([wx, wy], idx) => (
              <rect
                key={idx}
                x={wx}
                y={wy}
                width="7"
                height="8"
                rx="1.5"
                fill={
                  isBlackout
                    ? idx % 3 === 0
                      ? '#ef4444'
                      : '#0f172a'
                    : isDay
                    ? '#38bdf8'
                    : '#fde047'
                }
                opacity={isBlackout ? 0.55 : isDay ? 0.55 : 0.92}
              />
            ))}
            <text
              x="96"
              y="138"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="12"
              fontWeight="700"
            >
              CITY: {Math.round(currentPoint.demandKw)} kW
            </text>
          </g>
        </svg>
      </div>

      {/* MOBILE NATIVE TOPOLOGY (< 700px) — 100% CRISP & READABLE */}
      <div className="microgrid-mobile">
        <div className="mobile-sources-grid">
          {SOURCE_META.map((src) => {
            const kw = powerMap[src.id];
            const active = kw > 0.5;
            return (
              <button
                key={src.id}
                type="button"
                className="mobile-src-pill"
                style={{
                  borderColor: active ? src.color : '#1e2d4a',
                }}
                onClick={() => onFocusSource?.(src.id)}
              >
                <span
                  className="dot"
                  style={{ background: active ? src.color : '#475569' }}
                />
                <span className="mobile-src-name">
                  {sourceLabels[src.id].split(' ')[0]}
                </span>
                <strong style={{ color: active ? src.color : '#64748b' }}>
                  {Math.round(kw)} kW
                </strong>
              </button>
            );
          })}
        </div>

        <div className="mobile-bus-row">
          <div className="mobile-bus-box" style={{ borderColor: gridStatusColor }}>
            <span className="mobile-bus-label">GEN</span>
            <strong>{Math.round(currentPoint.totalGenKw)} kW</strong>
          </div>

          <div className="mobile-bess-box">
            <div className="mobile-bess-top">
              <span className="txt-cyan">
                <BatteryCharging size={13} /> {Math.round(currentPoint.batterySocPercent)}%
              </span>
              <span className="mobile-bess-flow">
                {batState === 'charging' && <ArrowUp size={12} className="txt-emerald" />}
                {batState === 'discharging' && <ArrowDown size={12} className="txt-amber" />}
                {currentPoint.batteryFlowKw >= 0 ? '+' : ''}
                {Math.round(currentPoint.batteryFlowKw)} kW
              </span>
            </div>
            <div className="mobile-bess-bar">
              <div
                className="mobile-bess-fill"
                style={{ width: `${Math.round(currentPoint.batterySocPercent)}%` }}
              />
            </div>
          </div>

          <div
            className="mobile-bus-box"
            style={{ borderColor: isBlackout ? '#f43f5e' : '#1e2d4a' }}
          >
            <span className="mobile-bus-label">
              <Building2 size={11} /> CITY
            </span>
            <strong>{Math.round(currentPoint.demandKw)} kW</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
