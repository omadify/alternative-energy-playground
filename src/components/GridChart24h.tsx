import React, { useRef } from 'react';
import { EnergySourceId, HourlyPoint } from '../engine/energyPhysics';

interface GridChart24hProps {
  hourly: HourlyPoint[];
  activeHour: number;
  onSelectHour: (hour: number) => void;
  sourceLabels: Record<EnergySourceId, string>;
  labels: {
    title: string;
    generation: string;
    demand: string;
    battery: string;
    surplus: string;
    deficit: string;
  };
}

const STACK_LAYERS: Array<{
  key: keyof Pick<
    HourlyPoint,
    'biomassKw' | 'geothermalKw' | 'hydroKw' | 'windKw' | 'solarKw'
  >;
  id: EnergySourceId;
  color: string;
}> = [
  { key: 'biomassKw', id: 'biomass', color: '#4ade80' },
  { key: 'geothermalKw', id: 'geothermal', color: '#fb923c' },
  { key: 'hydroKw', id: 'hydro', color: '#0ea5e9' },
  { key: 'windKw', id: 'wind', color: '#38bdf8' },
  { key: 'solarKw', id: 'solar', color: '#facc15' },
];

export const GridChart24h: React.FC<GridChart24hProps> = ({
  hourly,
  activeHour,
  onSelectHour,
  sourceLabels,
  labels,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const width = 760;
  const height = 290;
  const pad = { top: 20, right: 48, bottom: 34, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxKw = Math.max(
    600,
    ...hourly.map((h) => Math.max(h.totalGenKw, h.demandKw))
  );

  const xFor = (i: number) => pad.left + (i / 23) * plotW;
  const yKwFor = (kw: number) => pad.top + plotH - (kw / maxKw) * plotH;
  const ySocFor = (soc: number) => pad.top + plotH - (soc / 100) * plotH;

  const pickHourFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    const frac = Math.min(1, Math.max(0, (relX - pad.left) / plotW));
    onSelectHour(Math.round(frac * 23));
  };

  const cumulative = hourly.map(() => 0);
  const stackedPolygons = STACK_LAYERS.map((layer) => {
    const basePoints = hourly.map((_, i) => cumulative[i]);
    const topPoints = hourly.map((pt, i) => {
      const next = cumulative[i] + pt[layer.key];
      cumulative[i] = next;
      return next;
    });

    const topPath = topPoints
      .map(
        (val, i) =>
          `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yKwFor(val).toFixed(1)}`
      )
      .join(' ');
    const bottomPath = basePoints
      .map((val, i) => ({ val, i }))
      .reverse()
      .map(({ val, i }) => `L ${xFor(i).toFixed(1)} ${yKwFor(val).toFixed(1)}`)
      .join(' ');

    return {
      ...layer,
      d: `${topPath} ${bottomPath} Z`,
    };
  });

  const demandPath = hourly
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yKwFor(pt.demandKw).toFixed(1)}`
    )
    .join(' ');

  const socPath = hourly
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${ySocFor(
          pt.batterySocPercent
        ).toFixed(1)}`
    )
    .join(' ');

  const active = hourly[activeHour];

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3>{labels.title}</h3>
        <div className="chart-legend">
          {STACK_LAYERS.map((l) => (
            <span className="legend-item" key={l.id}>
              <span className="dot" style={{ background: l.color }} />
              {sourceLabels[l.id].split(' ')[0]}
            </span>
          ))}
          <span className="legend-item">
            <span className="dot dot-rose" /> {labels.demand}
          </span>
          <span className="legend-item">
            <span className="dot dot-cyan" /> {labels.battery}
          </span>
        </div>
      </div>

      <div className="chart-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="chart-svg"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => pickHourFromClientX(e.clientX)}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'mouse') {
              pickHourFromClientX(e.clientX);
            }
          }}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = pad.top + plotH * (1 - frac);
            return (
              <g key={frac}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="11.5"
                >
                  {Math.round(maxKw * frac)}
                </text>
                <text
                  x={width - pad.right + 8}
                  y={y + 4}
                  textAnchor="start"
                  fill="#22d3ee"
                  fontSize="11.5"
                >
                  {Math.round(frac * 100)}%
                </text>
              </g>
            );
          })}

          {hourly.map((pt, i) =>
            pt.deficitKw > 5 ? (
              <rect
                key={`blk-${i}`}
                x={xFor(i) - plotW / 46}
                y={pad.top}
                width={plotW / 23}
                height={plotH}
                fill="#f43f5e"
                opacity="0.18"
              />
            ) : null
          )}

          {stackedPolygons.map((poly) => (
            <path
              key={poly.id}
              d={poly.d}
              fill={poly.color}
              opacity="0.34"
              stroke={poly.color}
              strokeWidth="1.2"
            />
          ))}

          <path
            d={demandPath}
            fill="none"
            stroke="#f43f5e"
            strokeWidth="2.8"
            strokeDasharray="6 4"
          />

          <path d={socPath} fill="none" stroke="#22d3ee" strokeWidth="2.4" />

          <line
            x1={xFor(activeHour)}
            y1={pad.top}
            x2={xFor(activeHour)}
            y2={pad.top + plotH}
            stroke="#f8fafc"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          <circle
            cx={xFor(activeHour)}
            cy={yKwFor(active.totalGenKw)}
            r="5"
            fill="#10b981"
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <circle
            cx={xFor(activeHour)}
            cy={yKwFor(active.demandKw)}
            r="5"
            fill="#f43f5e"
            stroke="#0f172a"
            strokeWidth="1.5"
          />

          {[0, 3, 6, 9, 12, 15, 18, 21, 23].map((hr) => (
            <text
              key={hr}
              x={xFor(hr)}
              y={height - 8}
              textAnchor="middle"
              fill={hr === activeHour ? '#f8fafc' : '#94a3b8'}
              fontSize="11.5"
              fontWeight={hr === activeHour ? '700' : '400'}
            >
              {String(hr).padStart(2, '0')}:00
            </text>
          ))}
        </svg>

        {/* Quick-Tap Hour Selector for Mobile Touch */}
        <div className="hour-quick-bar">
          {[0, 4, 8, 12, 16, 20, 23].map((h) => (
            <button
              key={h}
              type="button"
              className={`hour-chip ${activeHour === h ? 'active' : ''}`}
              onClick={() => onSelectHour(h)}
            >
              {String(h).padStart(2, '0')}:00
            </button>
          ))}
        </div>

        <div className="chart-tooltip">
          <strong>{String(active.hour).padStart(2, '0')}:00</strong> —{' '}
          <span className="txt-emerald">
            {labels.generation}: {Math.round(active.totalGenKw)} kW
          </span>{' '}
          |{' '}
          <span className="txt-rose">
            {labels.demand}: {Math.round(active.demandKw)} kW
          </span>{' '}
          |{' '}
          <span className="txt-cyan">
            BESS: {Math.round(active.batterySocPercent)}% (
            {active.batteryFlowKw >= 0 ? '+' : ''}
            {Math.round(active.batteryFlowKw)} kW)
          </span>
          {active.deficitKw > 5 && (
            <span className="txt-rose">
              {' '}
              | ⚠ {labels.deficit}: -{Math.round(active.deficitKw)} kW
            </span>
          )}
          {active.surplusKw > 5 && (
            <span className="txt-emerald">
              {' '}
              | +{Math.round(active.surplusKw)} kW {labels.surplus}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
