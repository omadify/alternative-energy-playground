import React from 'react';
import {
  EnergySourceId,
  SolarParams,
  SolarOutput,
  WindParams,
  WindOutput,
  HydroParams,
  HydroOutput,
  GeothermalParams,
  BiomassParams,
} from '../engine/energyPhysics';

interface SourceVisualProps {
  source: EnergySourceId;
  solar: { params: SolarParams; output: SolarOutput };
  wind: { params: WindParams; output: WindOutput };
  hydro: { params: HydroParams; output: HydroOutput };
  geothermal: GeothermalParams;
  biomass: BiomassParams;
}

export const SourceVisual: React.FC<SourceVisualProps> = ({
  source,
  solar,
  wind,
  hydro,
  geothermal,
  biomass,
}) => {
  if (source === 'solar') {
    const sunOpacity = Math.max(0.15, solar.params.irradiance / 1100);
    const cloudOpacity = (solar.params.cloudCover / 100) * 0.92;
    const tiltTransform = `rotate(${-solar.params.tiltAngle * 0.65} 135 115)`;

    return (
      <svg viewBox="0 0 240 150" className="visual-svg" aria-label="Solar PV animation">
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity={sunOpacity} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="150" rx="12" fill="#0f172a" />
        {/* Sun */}
        <circle cx="48" cy="38" r="34" fill="url(#sunGlow)" />
        <circle cx="48" cy="38" r="14" fill="#facc15" opacity={sunOpacity} />
        {/* Rays */}
        {solar.output.powerKw > 0.5 && (
          <g stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55}>
            <line x1="64" y1="48" x2="118" y2="95" className="ray-flow" />
            <line x1="56" y1="54" x2="138" y2="102" className="ray-flow" />
          </g>
        )}
        {/* Cloud */}
        {solar.params.cloudCover > 5 && (
          <g opacity={cloudOpacity} transform="translate(65, 22)">
            <ellipse cx="26" cy="18" rx="22" ry="11" fill="#cbd5e1" />
            <ellipse cx="42" cy="15" rx="16" ry="10" fill="#e2e8f0" />
          </g>
        )}
        {/* Ground & Mounting Pole */}
        <line x1="15" y1="132" x2="225" y2="132" stroke="#334155" strokeWidth="2" />
        <line x1="135" y1="132" x2="135" y2="115" stroke="#64748b" strokeWidth="5" />
        {/* Tilting Solar Panel */}
        <g transform={tiltTransform}>
          <rect x="92" y="106" width="86" height="10" rx="2" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
          <line x1="112" y1="106" x2="112" y2="116" stroke="#60a5fa" strokeWidth="1" />
          <line x1="135" y1="106" x2="135" y2="116" stroke="#60a5fa" strokeWidth="1" />
          <line x1="158" y1="106" x2="158" y2="116" stroke="#60a5fa" strokeWidth="1" />
        </g>
      </svg>
    );
  }

  if (source === 'wind') {
    const isBraked = wind.output.status === 'cut_out_brake';
    const spinDuration =
      wind.output.rpm > 0.2 ? `${Math.max(0.45, 10 / wind.output.rpm)}s` : '0s';

    return (
      <svg viewBox="0 0 240 150" className="visual-svg" aria-label="Wind turbine animation">
        <rect width="240" height="150" rx="12" fill="#0f172a" />
        {/* Wind lines */}
        {wind.params.windSpeed > 1 && (
          <g stroke={isBraked ? '#f87171' : '#38bdf8'} strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
            <line x1="20" y1="35" x2="72" y2="35" className="wind-streak" />
            <line x1="12" y1="58" x2="58" y2="58" className="wind-streak" />
            <line x1="28" y1="82" x2="80" y2="82" className="wind-streak" />
          </g>
        )}
        {/* Ground */}
        <line x1="15" y1="134" x2="225" y2="134" stroke="#334155" strokeWidth="2" />
        {/* Tower */}
        <polygon points="124,134 132,134 130,62 126,62" fill="#94a3b8" />
        {/* Rotor Blades */}
        <g
          style={{
            transformOrigin: '128px 62px',
            animation:
              wind.output.rpm > 0.2 && !isBraked
                ? `spin ${spinDuration} linear infinite`
                : 'none',
          }}
        >
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 128 62)`}>
              <path d="M128 62 L124 22 L128 16 L131 24 Z" fill={isBraked ? '#ef4444' : '#e2e8f0'} />
            </g>
          ))}
          <circle cx="128" cy="62" r="5" fill="#38bdf8" />
        </g>
        {isBraked && (
          <text x="150" y="30" fill="#f87171" fontSize="11" fontWeight="bold">
            BRAKE!
          </text>
        )}
      </svg>
    );
  }

  if (source === 'hydro') {
    const flowActive = hydro.output.powerKw > 0.5;
    const flowWidth = Math.min(12, Math.max(3, hydro.params.flowRate / 3.5));

    return (
      <svg viewBox="0 0 240 150" className="visual-svg" aria-label="Hydroelectric animation">
        <rect width="240" height="150" rx="12" fill="#0f172a" />
        {/* Upper Reservoir */}
        <rect x="18" y="36" width="76" height="44" fill="#0284c7" opacity="0.75" rx="3" />
        {/* Dam Wall */}
        <polygon points="88,28 106,28 120,128 88,128" fill="#475569" />
        {/* Penstock / Falling Water */}
        <path
          d="M95 62 Q132 70 148 112"
          fill="none"
          stroke="#38bdf8"
          strokeWidth={flowWidth}
          strokeDasharray={flowActive ? '8 5' : 'none'}
          className={flowActive ? 'water-flow' : ''}
        />
        {/* Lower River */}
        <rect x="120" y="120" width="105" height="16" fill="#0369a1" opacity="0.7" rx="3" />
        {/* Turbine Wheel */}
        <g
          style={{
            transformOrigin: '150px 112px',
            animation: flowActive ? 'spin 1.1s linear infinite' : 'none',
          }}
        >
          <circle cx="150" cy="112" r="13" fill="none" stroke="#bae6fd" strokeWidth="3" />
          <line x1="137" y1="112" x2="163" y2="112" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="150" y1="99" x2="150" y2="125" stroke="#38bdf8" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  if (source === 'geothermal') {
    const heatIntensity = Math.min(1, geothermal.reservoirTemp / 300);
    return (
      <svg viewBox="0 0 240 150" className="visual-svg" aria-label="Geothermal animation">
        <rect width="240" height="150" rx="12" fill="#0f172a" />
        {/* Underground Earth Layers */}
        <rect x="15" y="88" width="210" height="22" fill="#334155" rx="2" />
        <rect x="15" y="110" width="210" height="28" fill="#7c2d12" opacity={0.4 + heatIntensity * 0.6} rx="4" />
        {/* Well Pipes */}
        <line x1="90" y1="54" x2="90" y2="122" stroke="#fb923c" strokeWidth="5" />
        <line x1="150" y1="54" x2="150" y2="122" stroke="#38bdf8" strokeWidth="5" />
        {/* Surface Plant */}
        <rect x="76" y="34" width="88" height="24" rx="4" fill="#1e293b" stroke="#fb923c" strokeWidth="1.5" />
        {/* Steam Plume */}
        <circle cx="110" cy="24" r="7" fill="#cbd5e1" opacity="0.55" />
        <circle cx="122" cy="18" r="9" fill="#e2e8f0" opacity="0.45" />
      </svg>
    );
  }

  // Biomass
  const fillRatio = Math.min(1, biomass.dailyMassTons / 80);
  return (
    <svg viewBox="0 0 240 150" className="visual-svg" aria-label="Biomass animation">
      <rect width="240" height="150" rx="12" fill="#0f172a" />
      {/* Ground */}
      <line x1="15" y1="132" x2="225" y2="132" stroke="#334155" strokeWidth="2" />
      {/* Digester / Boiler Dome */}
      <rect x="75" y="64" width="74" height="68" rx="6" fill="#1e293b" stroke="#22c55e" strokeWidth="2" />
      <path d="M75 64 Q112 32 149 64 Z" fill="#14532d" stroke="#22c55e" strokeWidth="2" />
      {/* Fuel Level */}
      <rect
        x="81"
        y={128 - fillRatio * 56}
        width="62"
        height={fillRatio * 56}
        rx="3"
        fill="#22c55e"
        opacity="0.55"
      />
      {/* Generator Box */}
      <rect x="160" y="90" width="40" height="42" rx="4" fill="#334155" stroke="#4ade80" strokeWidth="1.5" />
      <line x1="149" y1="104" x2="160" y2="104" stroke="#4ade80" strokeWidth="3" />
    </svg>
  );
};
