import React, { useState } from 'react';
import { HourlyPoint } from '../engine/energyPhysics';

interface GridChart24hProps {
  hourly: HourlyPoint[];
  labels: {
    title: string;
    generation: string;
    demand: string;
    battery: string;
    hour: string;
  };
}

export const GridChart24h: React.FC<GridChart24hProps> = ({ hourly, labels }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const height = 270;
  const pad = { top: 20, right: 44, bottom: 32, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxKw = Math.max(
    600,
    ...hourly.map((h) => Math.max(h.totalGenKw, h.demandKw))
  );

  const xFor = (i: number) => pad.left + (i / 23) * plotW;
  const yKwFor = (kw: number) => pad.top + plotH - (kw / maxKw) * plotH;
  const ySocFor = (soc: number) => pad.top + plotH - (soc / 100) * plotH;

  const genPath = hourly
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yKwFor(pt.totalGenKw).toFixed(1)}`)
    .join(' ');

  const genArea = `${genPath} L ${xFor(23).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const demandPath = hourly
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yKwFor(pt.demandKw).toFixed(1)}`)
    .join(' ');

  const socPath = hourly
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${ySocFor(pt.batterySocPercent).toFixed(1)}`)
    .join(' ');

  const active = hoverIdx !== null ? hourly[hoverIdx] : null;

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3>{labels.title}</h3>
        <div className="chart-legend">
          <span className="legend-item">
            <span className="dot dot-emerald" /> {labels.generation}
          </span>
          <span className="legend-item">
            <span className="dot dot-amber" /> {labels.demand}
          </span>
          <span className="legend-item">
            <span className="dot dot-cyan" /> {labels.battery}
          </span>
        </div>
      </div>

      <div className="chart-wrap">
        <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
          {/* Grid lines */}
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
                  fill="#64748b"
                  fontSize="10"
                >
                  {Math.round(maxKw * frac)}
                </text>
                <text
                  x={width - pad.right + 8}
                  y={y + 4}
                  textAnchor="start"
                  fill="#22d3ee"
                  fontSize="10"
                >
                  {Math.round(frac * 100)}%
                </text>
              </g>
            );
          })}

          {/* Blackout Hour Highlight Bars */}
          {hourly.map((pt, i) =>
            pt.netGridKw < -5 ? (
              <rect
                key={`blk-${i}`}
                x={xFor(i) - plotW / 46}
                y={pad.top}
                width={plotW / 23}
                height={plotH}
                fill="#ef4444"
                opacity="0.12"
              />
            ) : null
          )}

          {/* Generation Area & Line */}
          <path d={genArea} fill="#10b981" opacity="0.16" />
          <path d={genPath} fill="none" stroke="#10b981" strokeWidth="2.5" />

          {/* Demand Line */}
          <path
            d={demandPath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />

          {/* Battery SoC Line */}
          <path d={socPath} fill="none" stroke="#22d3ee" strokeWidth="2" />

          {/* X-axis labels */}
          {[0, 3, 6, 9, 12, 15, 18, 21, 23].map((hr) => (
            <text
              key={hr}
              x={xFor(hr)}
              y={height - 8}
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
            >
              {String(hr).padStart(2, '0')}:00
            </text>
          ))}

          {/* Interactive Hover Targets */}
          {hourly.map((_, i) => (
            <rect
              key={`hit-${i}`}
              x={xFor(i) - plotW / 46}
              y={pad.top}
              width={plotW / 23}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onClick={() => setHoverIdx(i)}
            />
          ))}

          {active && (
            <line
              x1={xFor(active.hour)}
              y1={pad.top}
              x2={xFor(active.hour)}
              y2={pad.top + plotH}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}
        </svg>

        {active && (
          <div className="chart-tooltip">
            <strong>{String(active.hour).padStart(2, '0')}:00</strong> —{' '}
            <span className="txt-emerald">
              {Math.round(active.totalGenKw)} kW
            </span>{' '}
            |{' '}
            <span className="txt-amber">
              {Math.round(active.demandKw)} kW
            </span>{' '}
            |{' '}
            <span className="txt-cyan">
              SoC: {Math.round(active.batterySocPercent)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
