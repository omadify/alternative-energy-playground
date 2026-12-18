import React from 'react';
import { EnergySourceId, SystemSummary } from '../engine/energyPhysics';

interface ComparisonPanelProps {
  summary: SystemSummary;
  sourceLabels: Record<EnergySourceId, string>;
  labels: {
    title: string;
    mixTitle: string;
    source: string;
    dailyKwh: string;
    share: string;
    capFactor: string;
    lcoe: string;
    co2: string;
    type: string;
    intermittent: string;
    baseload: string;
  };
}

const SOURCE_COLORS: Record<EnergySourceId, string> = {
  solar: '#facc15',
  wind: '#38bdf8',
  hydro: '#0ea5e9',
  geothermal: '#fb923c',
  biomass: '#4ade80',
};

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({
  summary,
  sourceLabels,
  labels,
}) => {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="compare-layout">
      {/* Donut Mix Visualization */}
      <div className="source-card donut-card">
        <h3 className="card-heading">{labels.mixTitle}</h3>
        <div className="donut-wrap">
          <svg viewBox="0 0 180 180" className="donut-svg">
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="#1e293b"
              strokeWidth="22"
            />
            {summary.breakdown.map((item) => {
              const segLen = (item.sharePercent / 100) * circumference;
              const dashOffset = -offset;
              offset += segLen;
              if (segLen < 0.5) return null;
              return (
                <circle
                  key={item.id}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={SOURCE_COLORS[item.id]}
                  strokeWidth="22"
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 90 90)"
                />
              );
            })}
            <text
              x="90"
              y="86"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="16"
              fontWeight="800"
            >
              {(summary.dailyEnergyKwh / 1000).toFixed(1)}
            </text>
            <text
              x="90"
              y="104"
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              MWh / day
            </text>
          </svg>

          <div className="donut-legend">
            {summary.breakdown.map((item) => (
              <div key={item.id} className="donut-legend-row">
                <span className="legend-item">
                  <span
                    className="dot"
                    style={{ backgroundColor: SOURCE_COLORS[item.id] }}
                  />
                  {sourceLabels[item.id]}
                </span>
                <strong>{item.sharePercent.toFixed(1)}%</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scientific & Economic Matrix */}
      <div className="source-card table-card">
        <h3 className="card-heading">{labels.title}</h3>
        <div className="table-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th>{labels.source}</th>
                <th>{labels.dailyKwh}</th>
                <th>{labels.share}</th>
                <th>{labels.capFactor}</th>
                <th>{labels.lcoe}</th>
                <th>{labels.co2}</th>
                <th>{labels.type}</th>
              </tr>
            </thead>
            <tbody>
              {summary.breakdown.map((item) => {
                const isIntermittent = item.id === 'solar' || item.id === 'wind';
                return (
                  <tr key={item.id}>
                    <td>
                      <span className="legend-item">
                        <span
                          className="dot"
                          style={{ backgroundColor: SOURCE_COLORS[item.id] }}
                        />
                        <strong>{sourceLabels[item.id]}</strong>
                      </span>
                    </td>
                    <td>{Math.round(item.dailyKwh).toLocaleString()}</td>
                    <td>{item.sharePercent.toFixed(1)}%</td>
                    <td>{item.capacityFactorPercent.toFixed(0)}%</td>
                    <td>${item.lcoeUsdPerMwh}</td>
                    <td>{item.lifecycleCo2GPerKwh} g</td>
                    <td>
                      <span
                        className={`status-pill ${
                          isIntermittent ? 'status-warn' : 'status-ok'
                        }`}
                      >
                        {isIntermittent ? labels.intermittent : labels.baseload}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
