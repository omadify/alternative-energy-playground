import React from 'react';
import {
  BiomassOutput,
  BiomassParams,
  EnergySourceId,
  GeothermalOutput,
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
    effectiveTiltDeg?: number;
  };
  wind: {
    params: WindParams;
    hourlyOutput: WindOutput;
    hourlySpeed: number;
  };
  hydro: { params: HydroParams; output: HydroOutput };
  geothermal: GeothermalParams;
  geoOutput?: GeothermalOutput;
  biomass: BiomassParams;
  bioOutput?: BiomassOutput;
}

export const SourceVisual: React.FC<SourceVisualProps> = ({
  source,
  solar,
  wind,
  hydro,
  geothermal,
  geoOutput,
  biomass,
  bioOutput,
}) => {
  /* ===================== 1. SOLAR PV SCENE ===================== */
  if (source === 'solar') {
    const isDay = solar.solarProfile > 0.04;
    const active = solar.params.enabled && solar.hourlyKw > 0.5;
    const sunIntensity =
      solar.params.enabled && isDay
        ? Math.max(0.28, (solar.params.irradiance / 1150) * solar.solarProfile)
        : 0;
    const cloudOpacity = (solar.params.cloudCover / 100) * 0.92;
    const tiltDeg = solar.effectiveTiltDeg ?? solar.params.tiltAngle;
    const tiltTransform = `rotate(${-tiltDeg * 0.58} 190 134)`;
    const dustOpacity = Math.min(0.65, (solar.params.dustPercent / 40) * 0.65);

    return (
      <svg viewBox="0 0 360 190" className="visual-svg" aria-label="Solar PV interactive model">
        <defs>
          <linearGradient id="solarSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDay ? '#0c2752' : '#040915'} />
            <stop offset="65%" stopColor={isDay ? '#163b6e' : '#0b132b'} />
            <stop offset="100%" stopColor={isDay ? '#1f365c' : '#10192e'} />
          </linearGradient>
          <radialGradient id="sunCorona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity={sunIntensity} />
            <stop offset="45%" stopColor="#f59e0b" stopOpacity={sunIntensity * 0.5} />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="panelGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="50%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="groundSolar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090f1d" />
          </linearGradient>
        </defs>

        <rect width="360" height="190" rx="12" fill="url(#solarSky)" />

        {/* Distant Horizon Hills */}
        <path
          d="M0 148 Q75 118 165 138 T360 132 L360 190 L0 190 Z"
          fill="#0f1c33"
          opacity="0.7"
        />
        <path
          d="M0 160 Q110 146 240 156 T360 152 L360 190 L0 190 Z"
          fill="url(#groundSolar)"
        />

        {/* Sun Corona OR Starry Night Moon */}
        {isDay ? (
          <g>
            <circle cx="64" cy="46" r="56" fill="url(#sunCorona)" />
            <circle cx="64" cy="46" r="18" fill="#fde047" opacity={Math.max(0.4, sunIntensity)} />
            <circle cx="64" cy="46" r="12" fill="#fef9c3" opacity={Math.max(0.45, sunIntensity)} />
          </g>
        ) : (
          <g>
            <circle cx="64" cy="44" r="14" fill="#e2e8f0" opacity="0.8" />
            <circle cx="70" cy="40" r="12.5" fill="#060d1f" />
            {[
              [130, 26, 1.4], [188, 38, 1.2], [248, 22, 1.7], [308, 35, 1.3], [285, 58, 1.1],
            ].map(([sx, sy, sr], idx) => (
              <circle key={idx} cx={sx} cy={sy} r={sr} fill="#e2e8f0" opacity="0.7" />
            ))}
          </g>
        )}

        {/* Volumetric Sun Beams */}
        {active && (
          <g>
            <polygon
              points="76,54 148,120 228,118 86,44"
              fill="#fde047"
              opacity={0.07 * sunIntensity}
            />
            <g stroke="#fde047" strokeWidth="1.6" strokeDasharray="6 7" opacity={0.62 * sunIntensity}>
              <line x1="80" y1="54" x2="164" y2="112" className="ray-flow" />
              <line x1="74" y1="62" x2="195" y2="116" className="ray-flow" />
              <line x1="66" y1="66" x2="220" y2="122" className="ray-flow" />
            </g>
          </g>
        )}

        {/* Layered Fluffy Clouds */}
        {solar.params.cloudCover > 4 && (
          <g opacity={cloudOpacity}>
            <g transform="translate(82, 22)">
              <ellipse cx="32" cy="24" rx="28" ry="12" fill="#94a3b8" />
              <ellipse cx="52" cy="18" rx="22" ry="13" fill="#cbd5e1" />
              <ellipse cx="70" cy="24" rx="18" ry="10" fill="#e2e8f0" />
            </g>
            {solar.params.cloudCover > 40 && (
              <g transform="translate(205, 14)" opacity="0.8">
                <ellipse cx="26" cy="20" rx="24" ry="10" fill="#94a3b8" />
                <ellipse cx="44" cy="16" rx="18" ry="11" fill="#cbd5e1" />
              </g>
            )}
          </g>
        )}

        {/* Ground Shadow under Panel */}
        <ellipse cx="190" cy="162" rx="68" ry="7" fill="#020617" opacity="0.65" />

        {/* Mounting Pedestal & Hydraulic Auto-Tracker Actuator */}
        <rect x="184" y="134" width="12" height="28" rx="2" fill="#475569" />
        <rect x="172" y="158" width="36" height="6" rx="3" fill="#64748b" />
        <line
          x1="196"
          y1="152"
          x2="215"
          y2="132"
          stroke={solar.params.autoTracker ? '#10b981' : '#64748b'}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Tilting 3D-Styled Photovoltaic Array */}
        <g transform={tiltTransform} opacity={solar.params.enabled ? 1 : 0.35}>
          {/* Aluminum Frame */}
          <rect
            x="116"
            y="114"
            width="148"
            height="19"
            rx="3"
            fill="url(#panelGlass)"
            stroke="#93c5fd"
            strokeWidth="2"
          />
          {/* Silicon Cell Grid */}
          {[138, 160, 182, 204, 226, 246].map((gx) => (
            <line key={gx} x1={gx} y1="115" x2={gx} y2="132" stroke="#60a5fa" strokeWidth="1" opacity="0.65" />
          ))}
          <line x1="117" y1="123.5" x2="263" y2="123.5" stroke="#60a5fa" strokeWidth="1" opacity="0.6" />
          {/* Glossy Reflection Streak */}
          <polygon points="124,116 154,116 142,131 119,131" fill="#ffffff" opacity="0.16" />
          {/* Dust / Soiling Layer */}
          {solar.params.dustPercent > 0 && (
            <rect
              x="117"
              y="115"
              width="146"
              height="17"
              rx="2"
              fill="#b45309"
              opacity={dustOpacity}
            />
          )}
        </g>

        {/* DC -> Inverter Box & Live Power Cable */}
        <path
          d="M 190 158 Q 250 162 292 148"
          fill="none"
          stroke={active ? '#facc15' : '#334155'}
          strokeWidth="2.8"
          strokeDasharray={active ? '6 6' : 'none'}
          className={active ? 'energy-flow-line' : ''}
        />
        <g transform="translate(292, 128)">
          <rect width="48" height="32" rx="6" fill="#0f172a" stroke={active ? '#facc15' : '#334155'} strokeWidth="1.5" />
          <text x="24" y="14" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="700">
            INVERTER
          </text>
          <text x="24" y="26" textAnchor="middle" fill={active ? '#fde047' : '#64748b'} fontSize="9.5" fontWeight="800">
            {solar.hourlyKw.toFixed(0)}kW
          </text>
        </g>

        {/* HUD Badges inside Scene */}
        <g transform="translate(12, 166)">
          <text fill="#cbd5e1" fontSize="10" fontWeight="700">
            θ={tiltDeg}° {solar.params.autoTracker ? '· AUTO TRACKER' : ''}
            {solar.params.dustPercent > 0 ? ` · Chang ${solar.params.dustPercent}%` : ' · Toza'}
          </text>
        </g>
      </svg>
    );
  }

  /* ===================== 2. WIND FARM SCENE ===================== */
  if (source === 'wind') {
    const isBraked =
      wind.hourlyOutput.status === 'cut_out_brake' ||
      wind.hourlyOutput.status === 'manual_brake';
    const spinning = wind.params.enabled && wind.hourlyOutput.rpm > 0.2 && !isBraked;
    const spinDur = spinning
      ? `${Math.max(0.45, 9.2 / wind.hourlyOutput.rpm).toFixed(2)}s`
      : null;

    return (
      <svg viewBox="0 0 360 190" className="visual-svg" aria-label="Wind farm interactive model">
        <defs>
          <linearGradient id="windSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071326" />
            <stop offset="65%" stopColor="#0f2544" />
            <stop offset="100%" stopColor="#163252" />
          </linearGradient>
          <linearGradient id="towerShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="55%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>

        <rect width="360" height="190" rx="12" fill="url(#windSky)" />

        {/* Rolling Wind Ridge Silhouettes */}
        <path d="M0 150 Q95 112 205 142 T360 132 L360 190 L0 190 Z" fill="#0d1e36" />
        <path d="M0 162 Q130 142 250 158 T360 152 L360 190 L0 190 Z" fill="#091324" />

        {/* Flowing Curved Aerodynamic Wind Ribbons */}
        {wind.hourlySpeed > 1 && (
          <g
            fill="none"
            stroke={isBraked ? '#fb7185' : '#38bdf8'}
            strokeLinecap="round"
            opacity={wind.params.enabled ? 0.65 : 0.2}
          >
            <path d="M 14 42 Q 65 32 122 44" strokeWidth="2" strokeDasharray="14 14" className="wind-streak" />
            <path d="M 8 74 Q 72 64 134 76" strokeWidth="2.4" strokeDasharray="18 14" className="wind-streak" />
            <path d="M 22 108 Q 76 100 128 110" strokeWidth="1.8" strokeDasharray="12 14" className="wind-streak" />
          </g>
        )}

        {/* Background Depth Turbines when turbineCount > 1 */}
        {wind.params.turbineCount >= 2 && (
          <g transform="translate(275, 42) scale(0.55)" opacity="0.6">
            <polygon points="0,190 10,190 7,60 3,60" fill="#64748b" />
            <g>
              {spinDur && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="30 5 60"
                  to="390 5 60"
                  dur={spinDur}
                  repeatCount="indefinite"
                />
              )}
              {[0, 120, 240].map((d) => (
                <path key={d} d="M5 60 L1 12 L5 6 L8 14 Z" fill="#cbd5e1" transform={`rotate(${d} 5 60)`} />
              ))}
            </g>
          </g>
        )}
        {wind.params.turbineCount >= 4 && (
          <g transform="translate(88, 62) scale(0.42)" opacity="0.45">
            <polygon points="0,190 10,190 7,60 3,60" fill="#475569" />
            <g>
              {spinDur && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="75 5 60"
                  to="435 5 60"
                  dur={spinDur}
                  repeatCount="indefinite"
                />
              )}
              {[0, 120, 240].map((d) => (
                <path key={d} d="M5 60 L1 12 L5 6 L8 14 Z" fill="#94a3b8" transform={`rotate(${d} 5 60)`} />
              ))}
            </g>
          </g>
        )}

        {/* Hero Foreground Turbine */}
        <ellipse cx="195" cy="164" rx="22" ry="4" fill="#020617" opacity="0.7" />
        <polygon points="188,164 202,164 198,66 192,66" fill="url(#towerShade)" />

        {/* Nacelle Housing + Aviation Beacon */}
        <rect x="187" y="58" width="24" height="12" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
        <circle cx="204" cy="57" r="2.5" fill={isBraked ? '#f43f5e' : '#10b981'} />

        {/* Rotating Sculpted Airfoil Blades */}
        <g opacity={wind.params.enabled ? 1 : 0.35}>
          {spinDur && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 190 64"
              to="360 190 64"
              dur={spinDur}
              repeatCount="indefinite"
            />
          )}
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 190 64)`}>
              <path
                d="M190 64 C186 44 185 24 189 10 C191 10 193 26 194 64 Z"
                fill={isBraked ? '#fb7185' : '#f8fafc'}
                stroke={isBraked ? '#e11d48' : '#cbd5e1'}
                strokeWidth="0.8"
              />
              <path
                d="M189 15 L191 26"
                stroke={isBraked ? '#9f1239' : '#38bdf8'}
                strokeWidth="2"
              />
            </g>
          ))}
          <circle cx="190" cy="64" r="6.5" fill="#0f172a" stroke={isBraked ? '#f43f5e' : '#38bdf8'} strokeWidth="2.5" />
        </g>

        {/* Brake Warning Tag */}
        {isBraked && (
          <g transform="translate(226, 20)">
            <rect width="122" height="24" rx="6" fill="rgba(244,63,94,0.2)" stroke="#f43f5e" strokeWidth="1.2" />
            <text x="61" y="15.5" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="800">
              🛑 {wind.hourlyOutput.status === 'manual_brake' ? 'QOʻL TORMOZI' : 'BOʻRON TORMOZI'}
            </text>
          </g>
        )}

        {/* HUD Readout */}
        <text x="14" y="176" fill="#cbd5e1" fontSize="10" fontWeight="700">
          v={wind.hourlySpeed} m/s · N={wind.params.turbineCount} ·{' '}
          {wind.params.autoYaw ? 'Avto-Yaw' : `Yaw ogʻishi ${wind.params.yawErrorDeg}°`}
        </text>
      </svg>
    );
  }

  /* ===================== 3. HYDROELECTRIC GES SCENE ===================== */
  if (source === 'hydro') {
    const gateFrac = hydro.params.sluiceGatePercent / 100;
    const flowActive = hydro.params.enabled && hydro.output.powerKw > 0.5 && gateFrac > 0.02;
    const waterTopY = Math.max(36, 98 - (hydro.params.headHeight / 120) * 58);
    const penstockWidth = Math.max(4, Math.min(13, 3 + hydro.output.effectiveFlowRate * 0.45));

    return (
      <svg viewBox="0 0 360 190" className="visual-svg" aria-label="Hydroelectric GES interactive model">
        <defs>
          <linearGradient id="hydroSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071a2f" />
            <stop offset="100%" stopColor="#0e2c49" />
          </linearGradient>
          <linearGradient id="reservoirWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0369a1" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="damConcrete" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        <rect width="360" height="190" rx="12" fill="url(#hydroSky)" />

        {/* Snow-capped Alpine Peaks */}
        <polygon points="0,120 68,26 142,120" fill="#172b47" />
        <polygon points="52,48 68,26 84,48 75,45 68,52 60,45" fill="#e2e8f0" opacity="0.7" />
        <polygon points="90,120 175,38 258,120" fill="#12233b" />

        {/* Upper Reservoir Water (Height syncs to Head H!) */}
        <rect
          x="10"
          y={waterTopY}
          width="130"
          height={158 - waterTopY}
          fill="url(#reservoirWater)"
          rx="4"
        />
        <line
          x1="12"
          y1={waterTopY + 2}
          x2="136"
          y2={waterTopY + 2}
          stroke="#bae6fd"
          strokeWidth="2"
          strokeDasharray="10 6"
          className="water-flow"
        />

        {/* Concrete Dam Structure */}
        <polygon points="128,30 162,30 186,162 128,162" fill="url(#damConcrete)" stroke="#94a3b8" strokeWidth="1" />

        {/* Moving Sluice Gate Valve */}
        <rect x="132" y="82" width="10" height="32" rx="2" fill="#0f172a" />
        <rect
          x="133"
          y={82 + gateFrac * 24}
          width="8"
          height={Math.max(4, 28 - gateFrac * 24)}
          rx="1.5"
          fill="#f59e0b"
        />

        {/* Penstock Cutaway & Rushing Water */}
        <path
          d="M140 98 Q186 102 214 140"
          fill="none"
          stroke="#0f172a"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M140 98 Q186 102 214 140"
          fill="none"
          stroke={flowActive ? '#38bdf8' : '#334155'}
          strokeWidth={penstockWidth}
          strokeDasharray={flowActive ? '9 6' : 'none'}
          className={flowActive ? 'water-flow' : ''}
        />

        {/* Tailrace Lower River + Foam */}
        <rect x="184" y="148" width="166" height="22" fill="#0284c7" opacity="0.78" rx="4" />
        {flowActive && (
          <g fill="#e0f2fe" opacity="0.7">
            <circle cx="242" cy="152" r="4" />
            <circle cx="254" cy="154" r="3" />
            <circle cx="268" cy="151" r="2.5" />
          </g>
        )}

        {/* Powerhouse & Spinning Runner Turbine */}
        <rect x="196" y="108" width="52" height="46" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
        <g opacity={hydro.params.enabled ? 1 : 0.35}>
          {flowActive && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 222 136"
              to="360 222 136"
              dur={`${Math.max(0.35, 1.35 - gateFrac * 0.75).toFixed(2)}s`}
              repeatCount="indefinite"
            />
          )}
          <circle cx="222" cy="136" r="14" fill="#0c4a6e" stroke="#7dd3fc" strokeWidth="2.5" />
          {[0, 60, 120].map((d) => (
            <line
              key={d}
              x1="209"
              y1="136"
              x2="235"
              y2="136"
              stroke="#38bdf8"
              strokeWidth="2.4"
              transform={`rotate(${d} 222 136)`}
            />
          ))}
          <circle cx="222" cy="136" r="4" fill="#f8fafc" />
        </g>

        {/* Transmission Pylon & Energy Flow */}
        <path
          d="M 248 122 L 308 82"
          fill="none"
          stroke={flowActive ? '#facc15' : '#334155'}
          strokeWidth="2.4"
          strokeDasharray={flowActive ? '6 6' : 'none'}
          className={flowActive ? 'energy-flow-line' : ''}
        />
        <g stroke="#94a3b8" strokeWidth="1.8" fill="none">
          <path d="M308 148 L316 74 L324 148" />
          <line x1="302" y1="88" x2="330" y2="88" />
          <line x1="305" y1="106" x2="327" y2="106" />
        </g>

        <text x="14" y="178" fill="#cbd5e1" fontSize="10" fontWeight="700">
          H={hydro.params.headHeight}m · Shlyuz {hydro.params.sluiceGatePercent}% · {hydro.params.turbineType.toUpperCase()}
        </text>
      </svg>
    );
  }

  /* ===================== 4. GEOTHERMAL CUTAWAY SCENE ===================== */
  if (source === 'geothermal') {
    const heatNorm = Math.min(1, Math.max(0.2, (geothermal.reservoirTemp - 80) / 240));
    const active = geothermal.enabled && !geoOutput?.cycleMinTempNotMet;

    return (
      <svg viewBox="0 0 360 190" className="visual-svg" aria-label="Geothermal plant interactive model">
        <defs>
          <linearGradient id="geoSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1224" />
            <stop offset="100%" stopColor="#162238" />
          </linearGradient>
          <radialGradient id="magmaGlow" cx="50%" cy="90%" r="70%">
            <stop offset="0%" stopColor="#fb923c" stopOpacity={0.55 + heatNorm * 0.45} />
            <stop offset="55%" stopColor="#c2410c" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#431407" stopOpacity="0.95" />
          </radialGradient>
        </defs>

        <rect width="360" height="190" rx="12" fill="url(#geoSky)" />

        {/* Geological Earth Strata */}
        <rect x="0" y="92" width="360" height="16" fill="#1e293b" />
        <rect x="0" y="108" width="360" height="24" fill="#334155" />
        <rect x="0" y="132" width="360" height="24" fill="#573524" />
        <rect x="0" y="156" width="360" height="34" fill="url(#magmaGlow)" />

        {/* Hot Production Well (Left -> Rising Red-Orange Steam/Brine) */}
        <line
          x1="126"
          y1="76"
          x2="126"
          y2="168"
          stroke={active ? '#fb923c' : '#475569'}
          strokeWidth="6.5"
          strokeDasharray={active ? '8 6' : 'none'}
          className={active ? 'energy-flow-reverse' : ''}
        />

        {/* Cold Reinjection Well (Right -> Descending Blue Water) */}
        <line
          x1="234"
          y1="76"
          x2="234"
          y2="164"
          stroke={geothermal.reinjectionEnabled && active ? '#38bdf8' : '#475569'}
          strokeWidth="6"
          strokeDasharray={geothermal.reinjectionEnabled && active ? '8 6' : '3 5'}
          className={geothermal.reinjectionEnabled && active ? 'energy-flow-line' : ''}
        />

        {/* Surface Binary/Flash Turbine Hall */}
        <rect
          x="104"
          y="50"
          width="112"
          height="42"
          rx="6"
          fill="#0f172a"
          stroke={active ? '#fb923c' : '#475569'}
          strokeWidth="1.8"
        />
        <text x="160" y="69" textAnchor="middle" fill="#fdba74" fontSize="9.5" fontWeight="800">
          {geothermal.cycleType.replace('_', ' ').toUpperCase()}
        </text>
        <text x="160" y="83" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
          {active ? 'HEAT EXCHANGER' : 'TEMP TOO LOW'}
        </text>

        {/* Hyperbolic Cooling Tower + Rising Vapor Plumes */}
        <path d="M224 92 L232 48 L256 48 L264 92 Z" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
        {active && (
          <g opacity="0.65">
            <circle cx="244" cy="36" r="10" fill="#e2e8f0" />
            <circle cx="256" cy="24" r="13" fill="#f1f5f9" opacity="0.7" />
            <circle cx="272" cy="18" r="11" fill="#cbd5e1" opacity="0.5" />
          </g>
        )}

        <text x="14" y="178" fill="#fed7aa" fontSize="10.5" fontWeight="800">
          T={geothermal.reservoirTemp}°C · {geothermal.reinjectionEnabled ? 'Yopiq sikl' : 'Ochiq sikl'}
        </text>
      </svg>
    );
  }

  /* ===================== 5. BIOMASS & CHP COMPLEX SCENE ===================== */
  const fillRatio = Math.min(1, biomass.dailyMassTons / 60);
  const active = biomass.enabled;

  return (
    <svg viewBox="0 0 360 190" className="visual-svg" aria-label="Biomass and CHP interactive model">
      <defs>
        <linearGradient id="bioSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071a16" />
          <stop offset="100%" stopColor="#0f2b22" />
        </linearGradient>
        <linearGradient id="bioSlurry" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#15803d" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <rect width="360" height="190" rx="12" fill="url(#bioSky)" />
      <path d="M0 156 Q120 138 250 152 T360 148 L360 190 L0 190 Z" fill="#0a1f18" />

      {/* Anaerobic Bio-Digester Dome */}
      <g opacity={active ? 1 : 0.35}>
        <rect x="44" y="84" width="112" height="76" rx="8" fill="#0f172a" stroke="#22c55e" strokeWidth="2" />
        <path d="M44 84 Q100 32 156 84 Z" fill="#14532d" stroke="#22c55e" strokeWidth="2" />
        {/* Organic Fuel Fill Level */}
        <rect
          x="50"
          y={154 - fillRatio * 62}
          width="100"
          height={fillRatio * 62}
          rx="4"
          fill="url(#bioSlurry)"
        />
        {/* Rising Methane Bubbles */}
        {active && (
          <g fill="#bbf7d0" opacity="0.75">
            <circle cx="80" cy="88" r="3" />
            <circle cx="102" cy="76" r="4" />
            <circle cx="122" cy="84" r="2.5" />
          </g>
        )}
        <text x="100" y="72" textAnchor="middle" fill="#dcfce7" fontSize="9" fontWeight="700">
          BIO-DIGESTER
        </text>
      </g>

      {/* Biogas Feed Pipe -> CHP Turbine Hall */}
      <line
        x1="156"
        y1="112"
        x2="196"
        y2="112"
        stroke={active ? '#4ade80' : '#334155'}
        strokeWidth="5"
        strokeDasharray={active ? '6 5' : 'none'}
        className={active ? 'energy-flow-line' : ''}
      />

      {/* CHP Combustion & Generator Hall */}
      <rect
        x="196"
        y="90"
        width="108"
        height="70"
        rx="8"
        fill="#111c2d"
        stroke={biomass.chpEnabled && active ? '#f59e0b' : '#22c55e'}
        strokeWidth="1.8"
      />
      {/* Combustion Glow */}
      {active && (
        <ellipse cx="224" cy="134" rx="14" ry="11" fill="#f97316" opacity="0.78" />
      )}
      {active && (
        <ellipse cx="224" cy="136" rx="7" ry="6" fill="#fde047" opacity="0.95" />
      )}
      <text x="266" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="800">
        {biomass.chpEnabled ? 'CHP GEN' : 'TURBINE'}
      </text>
      <text x="266" y="130" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="700">
        ⚡ {(bioOutput?.powerKw ?? 0).toFixed(0)} kW
      </text>
      {biomass.chpEnabled && (
        <text x="266" y="145" textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="700">
          🔥 {(bioOutput?.thermalHeatKw ?? 0).toFixed(0)} kW_th
        </text>
      )}

      {/* Exhaust Scrubber Chimney */}
      <rect x="278" y="48" width="14" height="42" rx="2" fill="#334155" />
      {active && <circle cx="286" cy="36" r="8" fill="#cbd5e1" opacity="0.35" />}

      <text x="14" y="178" fill="#bbf7d0" fontSize="10" fontWeight="700">
        {biomass.dailyMassTons} t/kun {biomass.chpEnabled ? '· CHP Issiqlik' : ''}{' '}
        {biomass.smartBackupMode ? '· Aqlli Zaxira' : ''}
      </text>
    </svg>
  );
};

/* ===================== 6. BESS MEGAPACK VISUAL ===================== */
interface BessVisualProps {
  socPercent: number;
  flowKw: number;
  capacityKwh: number;
}

export const BessVisual: React.FC<BessVisualProps> = ({
  socPercent,
  flowKw,
  capacityKwh,
}) => {
  const isCharging = flowKw > 3;
  const isDischarging = flowKw < -3;
  const accent = isCharging ? '#10b981' : isDischarging ? '#f59e0b' : '#22d3ee';
  const clampedSoc = Math.max(0, Math.min(100, socPercent));

  return (
    <svg viewBox="0 0 360 150" className="visual-svg" aria-label="BESS Megapack Battery Station">
      <defs>
        <linearGradient id="bessBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071324" />
          <stop offset="100%" stopColor="#0b1a2f" />
        </linearGradient>
      </defs>
      <rect width="360" height="150" rx="12" fill="url(#bessBg)" />

      {/* Industrial Container Frame */}
      <rect x="20" y="20" width="218" height="104" rx="10" fill="#0f172a" stroke={accent} strokeWidth="1.8" />
      <text x="32" y="38" fill="#94a3b8" fontSize="9.5" fontWeight="800">
        MEGAPACK LiFePO4 · {capacityKwh.toLocaleString()} kWh
      </text>

      {/* 5 Live Vertical Battery Cell Modules */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const x = 32 + idx * 40;
        const cellFillH = Math.max(4, (clampedSoc / 100) * 60);
        return (
          <g key={idx}>
            <rect x={x} y="48" width="30" height="64" rx="5" fill="#17233a" stroke="#334155" strokeWidth="1.2" />
            <rect
              x={x + 2}
              y={110 - cellFillH}
              width="26"
              height={cellFillH}
              rx="3.5"
              fill={accent}
              opacity="0.82"
            />
          </g>
        );
      })}

      {/* Live Bidirectional Flow Line */}
      <line
        x1="238"
        y1="72"
        x2="274"
        y2="72"
        stroke={accent}
        strokeWidth="4"
        strokeDasharray={isCharging || isDischarging ? '6 5' : 'none'}
        className={
          isCharging
            ? 'energy-flow-reverse'
            : isDischarging
            ? 'energy-flow-line'
            : ''
        }
      />

      {/* Right Telemetry Pod */}
      <rect x="274" y="32" width="70" height="80" rx="10" fill="#0f172a" stroke="#1e2d4a" strokeWidth="1.5" />
      <text x="309" y="56" textAnchor="middle" fill={accent} fontSize="18" fontWeight="800">
        {Math.round(clampedSoc)}%
      </text>
      <text x="309" y="76" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
        {flowKw >= 0 ? '+' : ''}
        {Math.round(flowKw)} kW
      </text>
      <text x="309" y="96" textAnchor="middle" fill={accent} fontSize="8.5" fontWeight="700">
        {isCharging ? '⚡ CHARGE' : isDischarging ? '🔋 SUPPLY' : '● STANDBY'}
      </text>
    </svg>
  );
};
