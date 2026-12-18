import React from 'react';
import { EnergySourceId, SystemSummary } from '../engine/energyPhysics';
import { Lang } from '../i18n/translations';

interface ComparisonPanelProps {
  lang: Lang;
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
  lang,
  summary,
  sourceLabels,
  labels,
}) => {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const totalAccounted = Math.max(
    1,
    summary.dailyDeliveredKwh + summary.batteryLossKwh + summary.curtailedKwh
  );
  const deliveredPct = (summary.dailyDeliveredKwh / totalAccounted) * 100;
  const lossPct = (summary.batteryLossKwh / totalAccounted) * 100;
  const curtailPct = (summary.curtailedKwh / totalAccounted) * 100;

  return (
    <div className="compare-stack">
      {/* Strict Energy Balance Bar */}
      <div className="source-card">
        <h3 className="card-heading">
          {lang === 'uz'
            ? 'Kunlik Energiya Balansi (Foydali vs Yoʻqotish vs Isrof)'
            : 'Daily Energy Accounting (Delivered vs BESS Loss vs Curtailed)'}
        </h3>
        <div className="balance-bar">
          <div
            className="balance-seg seg-delivered"
            style={{ width: `${deliveredPct}%` }}
            title="Delivered"
          />
          <div
            className="balance-seg seg-loss"
            style={{ width: `${lossPct}%` }}
            title="Battery Loss"
          />
          <div
            className="balance-seg seg-curtail"
            style={{ width: `${curtailPct}%` }}
            title="Curtailed"
          />
        </div>
        <div className="balance-stats">
          <span>
            <span className="dot dot-emerald" />{' '}
            {lang === 'uz' ? 'Foydali yetkazilgan:' : 'Delivered:'}{' '}
            <strong>{Math.round(summary.dailyDeliveredKwh).toLocaleString()} kWh</strong>
          </span>
          <span>
            <span className="dot dot-cyan" />{' '}
            {lang === 'uz' ? 'Batareya yoʻqotishi:' : 'BESS Loss:'}{' '}
            <strong>{Math.round(summary.batteryLossKwh).toLocaleString()} kWh</strong>
          </span>
          <span>
            <span className="dot dot-amber" />{' '}
            {lang === 'uz' ? 'Ortiqcha (isrof):' : 'Curtailed:'}{' '}
            <strong>
              {Math.round(summary.curtailedKwh).toLocaleString()} kWh ({summary.curtailmentPercent}%)
            </strong>
          </span>
          <span>
            <span className="dot dot-rose" />{' '}
            {lang === 'uz' ? 'Taqchillik:' : 'Unmet Deficit:'}{' '}
            <strong>{Math.round(summary.deficitKwh).toLocaleString()} kWh</strong>
          </span>
        </div>
      </div>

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
                {(summary.dailyGeneratedKwh / 1000).toFixed(1)}
              </text>
              <text
                x="90"
                y="104"
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
              >
                MWh / {lang === 'uz' ? 'kun' : 'day'}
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
                  <th>{lang === 'uz' ? 'Nominal (kW)' : 'Rated (kW)'}</th>
                  <th>{labels.dailyKwh}</th>
                  <th>{labels.capFactor}</th>
                  <th>CAPEX</th>
                  <th>{labels.lcoe}</th>
                  <th>{labels.co2}</th>
                </tr>
              </thead>
              <tbody>
                {summary.breakdown.map((item) => (
                  <tr key={item.id} style={{ opacity: item.enabled ? 1 : 0.45 }}>
                    <td>
                      <span className="legend-item">
                        <span
                          className="dot"
                          style={{ backgroundColor: SOURCE_COLORS[item.id] }}
                        />
                        <strong>{sourceLabels[item.id]}</strong>
                      </span>
                    </td>
                    <td>{Math.round(item.ratedKw).toLocaleString()}</td>
                    <td>{Math.round(item.dailyKwh).toLocaleString()}</td>
                    <td>{item.capacityFactorPercent.toFixed(0)}%</td>
                    <td>${item.capexUsd.toLocaleString()}</td>
                    <td>
                      {item.lcoeUsdPerMwh > 0
                        ? `$${item.lcoeUsdPerMwh.toFixed(0)}`
                        : '—'}
                    </td>
                    <td>{item.lifecycleCo2GPerKwh} g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
