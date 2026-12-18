import React from 'react';
import {
  BiomassParams,
  EnergySourceId,
  GeothermalParams,
  HydroOutput,
  HydroParams,
  SolarParams,
  WindOutput,
  WindParams,
} from '../engine/energyPhysics';

interface SourceVisualProps {
  source: EnergySourceId;
  solar: {
    params: SolarParams;
    hourlyKw: number;
    solarProfile: number;
  };
  wind: {
    params: WindParams;
    hourlyOutput: WindOutput;
    hourlySpeed: number;
  };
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
    const isDay = solar.solarProfile > 0.04;
    const active = solar.params.enabled && solar.hourlyKw > 0.5;
    const sunOpacity =
      solar.params.enabled && isDay
        ? Math.max(0.25, (solar.params.irradiance / 1150) * solar.solarProfile)
        : 0;
    const cloudOpacity = (solar.params.cloudCover / 100) * 0.9;
    const tiltTransform = `rotate(${-solar.params.tiltAngle * 0.62} 135 114)`;

    return (
      <svg viewBox="0 0 240 144" className="visual-svg" aria-label="Solar PV diagram">
        <defs>
          <radialGradient id="sunGlowV3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity={sunOpacity} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect
          width="240"
          height="144"
          rx="10"
          fill={isDay ? '#0d1b33' : '#060b16'}
        />

        {/* Day Sun vs Night Moon + Stars */}
        {isDay ? (
          <>
            <circle cx="48" cy="36" r="34" fill="url(#sunGlowV3)" />
            <circle cx="48" cy="36" r="13" fill="#facc15" opacity={Math.max(0.35, sunOpacity)} />
          </>
        ) : (
          <g>
            <circle cx="48" cy="34" r="10" fill="#cbd5e1" opacity="0.7" />
            <circle cx="52" cy="31" r="9" fill="#060b16" />
            <circle cx="95" cy="24" r="1.3" fill="#e2e8f0" opacity="0.7" />
            <circle cx="155" cy="32" r="1.2" fill="#e2e8f0" opacity="0.5" />
            <circle cx="195" cy="22" r="1.5" fill="#e2e8f0" opacity="0.65" />
          </g>
        )}

        {active && (
          <g stroke="#fde047" strokeWidth="1.5" strokeDasharray="5 5" opacity={0.6}>
            <line x1="64" y1="46" x2="116" y2="92" className="ray-flow" />
            <line x1="56" y1="52" x2="138" y2="98" className="ray-flow" />
          </g>
        )}
        {solar.params.cloudCover > 5 && (
          <g opacity={cloudOpacity} transform="translate(66, 18)">
            <ellipse cx="26" cy="18" rx="22" ry="11" fill="#94a3b8" />
            <ellipse cx="42" cy="15" rx="16" ry="10" fill="#cbd5e1" />
          </g>
        )}
        <line x1="15" y1="128" x2="225" y2="128" stroke="#334155" strokeWidth="2" />
        <line x1="135" y1="128" x2="135" y2="114" stroke="#64748b" strokeWidth="5" />
        <g transform={tiltTransform} opacity={solar.params.enabled ? 1 : 0.35}>
          <rect
            x="92"
            y="105"
            width="86"
            height="10"
            rx="2"
            fill="#1d4ed8"
            stroke="#93c5fd"
            strokeWidth="1.5"
          />
          <line x1="112" y1="105" x2="112" y2="115" stroke="#60a5fa" strokeWidth="1" />
          <line x1="135" y1="105" x2="135" y2="115" stroke="#60a5fa" strokeWidth="1" />
          <line x1="158" y1="105" x2="158" y2="115" stroke="#60a5fa" strokeWidth="1" />
        </g>
        <text x="16" y="118" fill="#94a3b8" fontSize="10.5">
          θ = {solar.params.tiltAngle}° {isDay ? '' : '· 🌙'}
        </text>
      </svg>
    );
  }

  if (source === 'wind') {
    const isBraked = wind.hourlyOutput.status === 'cut_out_brake';
    const spinning =
      wind.params.enabled && wind.hourlyOutput.rpm > 0.2 && !isBraked;
    const spinDur = spinning
      ? `${Math.max(0.45, 9.5 / wind.hourlyOutput.rpm).toFixed(2)}s`
      : null;

    return (
      <svg viewBox="0 0 240 144" className="visual-svg" aria-label="Wind turbine diagram">
        <rect width="240" height="144" rx="10" fill="#0b1324" />
        {wind.hourlySpeed > 1 && (
          <g
            stroke={isBraked ? '#f87171' : '#38bdf8'}
            strokeWidth="1.6"
            strokeDasharray="10 10"
            opacity={wind.params.enabled ? 0.65 : 0.2}
          >
            <line x1="16" y1="34" x2="82" y2="34" className="wind-streak" />
            <line x1="10" y1="58" x2="70" y2="58" className="wind-streak" />
            <line x1="24" y1="82" x2="88" y2="82" className="wind-streak" />
          </g>
        )}
        <line x1="15" y1="128" x2="225" y2="128" stroke="#334155" strokeWidth="2" />
        <polygon points="124,128 132,128 130,60 126,60" fill="#94a3b8" />
        {/* Native SVG animateTransform guarantees dead-center rotation in ALL mobile & desktop browsers */}
        <g opacity={wind.params.enabled ? 1 : 0.35}>
          {spinDur && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 128 60"
              to="360 128 60"
              dur={spinDur}
              repeatCount="indefinite"
            />
          )}
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 128 60)`}>
              <path
                d="M128 60 L124 22 L128 16 L131 24 Z"
                fill={isBraked ? '#f43f5e' : '#e2e8f0'}
              />
            </g>
          ))}
          <circle cx="128" cy="60" r="5" fill="#38bdf8" />
        </g>
        {isBraked && (
          <text x="144" y="28" fill="#f43f5e" fontSize="10.5" fontWeight="800">
            CUT-OUT BRAKE!
          </text>
        )}
        <text x="16" y="118" fill="#94a3b8" fontSize="10.5">
          v = {wind.hourlySpeed} m/s
        </text>
      </svg>
    );
  }

  if (source === 'hydro') {
    const flowActive = hydro.params.enabled && hydro.output.powerKw > 0.5;
    const flowWidth = Math.min(12, Math.max(3, hydro.params.flowRate / 2.6));

    return (
      <svg viewBox="0 0 240 144" className="visual-svg" aria-label="Hydroelectric diagram">
        <rect width="240" height="144" rx="10" fill="#0b1324" />
        <rect x="16" y="34" width="76" height="44" fill="#0284c7" opacity="0.78" rx="3" />
        <polygon points="86,26 104,26 118,124 86,124" fill="#475569" />
        <path
          d="M94 60 Q130 68 148 108"
          fill="none"
          stroke={flowActive ? '#38bdf8' : '#334155'}
          strokeWidth={flowWidth}
          strokeDasharray={flowActive ? '8 5' : 'none'}
          className={flowActive ? 'water-flow' : ''}
        />
        <rect x="118" y="116" width="106" height="16" fill="#0369a1" opacity="0.72" rx="3" />
        <g opacity={hydro.params.enabled ? 1 : 0.35}>
          {flowActive && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 150 108"
              to="360 150 108"
              dur="1.05s"
              repeatCount="indefinite"
            />
          )}
          <circle cx="150" cy="108" r="13" fill="none" stroke="#bae6fd" strokeWidth="3" />
          <line x1="137" y1="108" x2="163" y2="108" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="150" y1="95" x2="150" y2="121" stroke="#38bdf8" strokeWidth="2.5" />
        </g>
        <text x="16" y="116" fill="#94a3b8" fontSize="10.5">
          H = {hydro.params.headHeight}m
        </text>
      </svg>
    );
  }

  if (source === 'geothermal') {
    const heatIntensity = Math.min(1, geothermal.reservoirTemp / 300);
    return (
      <svg viewBox="0 0 240 144" className="visual-svg" aria-label="Geothermal diagram">
        <rect width="240" height="144" rx="10" fill="#0b1324" />
        <rect x="15" y="84" width="210" height="22" fill="#334155" rx="2" />
        <rect
          x="15"
          y="106"
          width="210"
          height="26"
          fill="#9a3412"
          opacity={0.35 + heatIntensity * 0.65}
          rx="4"
        />
        <line
          x1="92"
          y1="52"
          x2="92"
          y2="118"
          stroke={geothermal.enabled ? '#fb923c' : '#475569'}
          strokeWidth="5"
          strokeDasharray={geothermal.enabled ? '6 4' : 'none'}
          className={geothermal.enabled ? 'energy-flow-reverse' : ''}
        />
        <line
          x1="148"
          y1="52"
          x2="148"
          y2="118"
          stroke={geothermal.enabled ? '#38bdf8' : '#475569'}
          strokeWidth="5"
          strokeDasharray={geothermal.enabled ? '6 4' : 'none'}
          className={geothermal.enabled ? 'energy-flow-line' : ''}
        />
        <rect
          x="76"
          y="32"
          width="88"
          height="24"
          rx="5"
          fill="#1e293b"
          stroke={geothermal.enabled ? '#fb923c' : '#475569'}
          strokeWidth="1.5"
        />
        {geothermal.enabled && (
          <>
            <circle cx="110" cy="22" r="7" fill="#cbd5e1" opacity="0.55" />
            <circle cx="122" cy="16" r="9" fill="#e2e8f0" opacity="0.45" />
          </>
        )}
        <text x="18" y="123" fill="#fed7aa" fontSize="10.5" fontWeight="700">
          {geothermal.reservoirTemp}°C
        </text>
      </svg>
    );
  }

  const fillRatio = Math.min(1, biomass.dailyMassTons / 80);
  return (
    <svg viewBox="0 0 240 144" className="visual-svg" aria-label="Biomass diagram">
      <rect width="240" height="144" rx="10" fill="#0b1324" />
      <line x1="15" y1="128" x2="225" y2="128" stroke="#334155" strokeWidth="2" />
      <g opacity={biomass.enabled ? 1 : 0.35}>
        <rect
          x="74"
          y="60"
          width="74"
          height="68"
          rx="6"
          fill="#1e293b"
          stroke="#22c55e"
          strokeWidth="2"
        />
        <path
          d="M74 60 Q111 28 148 60 Z"
          fill="#14532d"
          stroke="#22c55e"
          strokeWidth="2"
        />
        <rect
          x="80"
          y={124 - fillRatio * 56}
          width="62"
          height={fillRatio * 56}
          rx="3"
          fill="#22c55e"
          opacity="0.58"
        />
        <rect
          x="159"
          y="86"
          width="42"
          height="42"
          rx="4"
          fill="#334155"
          stroke="#4ade80"
          strokeWidth="1.5"
        />
        <line x1="148" y1="102" x2="159" y2="102" stroke="#4ade80" strokeWidth="3" />
      </g>
      <text x="16" y="118" fill="#94a3b8" fontSize="10.5">
        {biomass.dailyMassTons} t/d
      </text>
    </svg>
  );
};
