import React from 'react';
import { interpolate } from 'remotion';

/**
 * Grounded lineless side/rear-angled upper torso + cervical spine + bilateral vertebral arteries
 * leading up into the posterior brain. Dark crimson-charcoal lighting so captions pop cleanly.
 */
export const CervicalArteryRig: React.FC<{
  frame: number;
  twistAngle?: number; // degrees of neck twist
  highlightTear?: boolean;
  clotProgress?: number; // 0..1
  flowSpeed?: number;
}> = ({ frame, twistAngle = 0, highlightTear = false, clotProgress = 0, flowSpeed = 1.0 }) => {
  const t = frame / 30;
  const pulse = 1 + Math.sin(t * 5.2) * 0.03;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="crimsonMoodBg" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#3b1817" />
          <stop offset="55%" stopColor="#1d1212" />
          <stop offset="100%" stopColor="#0f0c0c" />
        </radialGradient>
        <linearGradient id="arteryRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6b57" />
          <stop offset="100%" stopColor="#b82924" />
        </linearGradient>
        <linearGradient id="vertebraBone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e8d4bc" />
          <stop offset="100%" stopColor="#b49778" />
        </linearGradient>
        <linearGradient id="torsoSlate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a313c" />
          <stop offset="100%" stopColor="#181c22" />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#crimsonMoodBg)" />

      {/* Grounded lower torso & shoulders */}
      <path d="M 190 1920 L 235 1420 Q 260 1290 420 1265 L 660 1265 Q 820 1290 845 1420 L 890 1920 Z" fill="url(#torsoSlate)" />

      {/* Cervical Spine Vertebrae (C1-C7) */}
      <g transform={`translate(540, 1260) rotate(${twistAngle * 0.45})`}>
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const vy = -idx * 62;
          return (
            <g key={idx} transform={`translate(0, ${vy})`}>
              <rect x="-46" y="-22" width="92" height="44" rx="16" fill="url(#vertebraBone)" opacity="0.88" />
              <rect x="-14" y="-12" width="28" height="24" rx="8" fill="#6b533e" opacity="0.45" />
            </g>
          );
        })}
      </g>

      {/* Head & Cranium with twist rotation */}
      <g transform={`translate(540, 740) rotate(${twistAngle}) scale(${pulse})`}>
        <path
          d="M -175 40 C -195 -135 -115 -265 0 -265 C 115 -265 195 -135 175 40 C 165 125 105 185 55 205 L -55 205 C -105 185 -165 125 -175 40 Z"
          fill="rgba(232, 185, 158, 0.22)"
          stroke="rgba(255, 196, 166, 0.55)"
          strokeWidth="4"
        />
        {/* Posterior Brain Lobes inside cranium */}
        <path
          d="M -125 -35 C -135 -145 -65 -215 15 -215 C 95 -215 142 -150 132 -55 C 122 25 55 65 -15 65 C -85 65 -118 25 -125 -35 Z"
          fill="rgba(242, 166, 146, 0.34)"
        />
        {/* Cerebellum */}
        <ellipse cx="-35" cy="68" rx="68" ry="42" fill="rgba(224, 128, 114, 0.42)" />
      </g>

      {/* Bilateral Vertebral Arteries running up alongside spine into posterior brain */}
      {[-82, 82].map((ax, sideIdx) => {
        const isTarget = sideIdx === 1 && highlightTear;
        return (
          <g key={sideIdx}>
            <path
              d={`M ${540 + ax} 1360 Q ${540 + ax * 0.85} 1050 ${540 + ax * 0.55} 740`}
              fill="none"
              stroke={isTarget ? '#ff4d4d' : 'url(#arteryRed)'}
              strokeWidth={isTarget ? 24 : 18}
              strokeLinecap="round"
            />
            {/* Animated red blood cells flowing up */}
            {[0, 1, 2, 3, 4].map((pIdx) => {
              const prog = (((t * 0.65 * flowSpeed) + pIdx / 5) % 1 + 1) % 1;
              const py = interpolate(prog, [0, 1], [1340, 750]);
              const px = 540 + interpolate(prog, [0, 1], [ax, ax * 0.55]);
              return (
                <circle
                  key={pIdx}
                  cx={px}
                  cy={py}
                  r="6"
                  fill={isTarget && prog > 0.45 ? '#ffd875' : '#ff9b8a'}
                />
              );
            })}
          </g>
        );
      })}

      {/* Tear flash & traveling clot */}
      {highlightTear && (
        <g>
          <circle cx="605" cy="1020" r={26 + Math.sin(t * 14) * 8} fill="rgba(255, 77, 77, 0.35)" stroke="#ff6b57" strokeWidth="4" />
        </g>
      )}
      {clotProgress > 0.02 && (
        <g transform={`translate(${interpolate(clotProgress, [0, 1], [605, 555])}, ${interpolate(clotProgress, [0, 1], [1020, 720])})`}>
          <circle cx="0" cy="0" r="16" fill="#991b1b" stroke="#fca5a5" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
};

/**
 * 3-Layer Arterial Wall Dissection Cutaway:
 * Shows Tunica Adventitia (Outer), Tunica Media (Muscle), Tunica Intima (Inner Lining)
 * tearing open, blood dissecting into wall, narrowing the lumen, and clot forming.
 */
export const ArterialDissectionCutaway: React.FC<{
  frame: number;
  u: number;
  stageMode: 'tear' | 'narrow' | 'clot';
  labels: { outer: string; muscle: string; inner: string; narrowed: string; clot: string };
}> = ({ frame, u, stageMode, labels }) => {
  const t = frame / 30;
  const tearOpen = stageMode === 'tear' ? interpolate(u, [0, 0.7], [0, 1], { extrapolateRight: 'clamp' }) : 1;
  const lumenPinch = stageMode === 'narrow' ? interpolate(u, [0, 0.75], [0, 46], { extrapolateRight: 'clamp' }) : stageMode === 'clot' ? 46 : 12;
  const clotX = stageMode === 'clot' ? interpolate(u, [0.15, 0.85], [340, 680], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 340;

  return (
    <div style={{ position: 'absolute', left: 70, top: 500, width: 940, height: 860, borderRadius: 28, background: 'rgba(18, 12, 12, 0.92)', border: '2.5px solid rgba(255, 107, 87, 0.45)', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.65)' }}>
      <svg width="940" height="860" viewBox="0 0 940 860">
        {/* Outer Adventitia Wall (Top & Bottom) */}
        <rect x="70" y="210" width="800" height="440" rx="34" fill="#5c2424" />
        {/* Middle Smooth Muscle Layer */}
        <rect x="86" y="232" width="768" height="396" rx="26" fill="#8f322e" />

        {/* Inner Lining (Tunica Intima) with animated intimal flap tear */}
        <path
          d={`M 96 290 L 360 290 L ${395 + tearOpen * 38} ${290 + tearOpen * 42} L 844 290`}
          fill="none"
          stroke="#ff9e8f"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d={`M 96 ${570 - lumenPinch} Q 470 ${570 - lumenPinch * 1.15} 844 ${570 - lumenPinch}`}
          fill="none"
          stroke="#ff9e8f"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Narrowed / Dissected Lumen */}
        <path
          d={`M 96 300 L 360 300 L ${395 + tearOpen * 38} ${300 + tearOpen * 42} L 844 300 L 844 ${562 - lumenPinch} Q 470 ${562 - lumenPinch * 1.15} 96 ${562 - lumenPinch} Z`}
          fill="#2b0e0e"
        />

        {/* Blood pocket pushing into arterial wall */}
        {tearOpen > 0.15 && (
          <ellipse
            cx="435"
            cy="264"
            rx={68 * tearOpen}
            ry={24 * tearOpen}
            fill="#ef4444"
            opacity={0.85 * tearOpen}
          />
        )}

        {/* Flowing Red Blood Cells through Lumen */}
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const prog = (((t * (stageMode === 'clot' ? 0.35 : 0.7)) + idx / 6) % 1 + 1) % 1;
          const bx = interpolate(prog, [0, 1], [120, 810]);
          const by = interpolate(prog, [0, 1], [360, 490 - lumenPinch * 0.45]);
          const blocked = stageMode === 'clot' && bx > clotX - 36;
          return (
            <ellipse
              key={idx}
              cx={blocked ? clotX - 34 - idx * 8 : bx}
              cy={by}
              rx="15"
              ry="9"
              fill="#f87171"
              opacity={blocked ? 0.35 : 0.9}
            />
          );
        })}

        {/* Blood Clot / Thrombus */}
        {(stageMode === 'clot' || tearOpen > 0.75) && (
          <g transform={`translate(${clotX}, 355)`}>
            <circle cx="0" cy="0" r="26" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="4" />
            <circle cx="-10" cy="-6" r="8" fill="#991b1b" />
            <circle cx="11" cy="7" r="9" fill="#991b1b" />
            <circle cx="6" cy="-10" r="6" fill="#b91c1c" />
          </g>
        )}

        {/* Layer Callout Labels */}
        <text x="90" y="130" fill="#fca5a5" fontSize="22" fontWeight="800">{labels.outer}</text>
        <text x="380" y="130" fill="#fdba74" fontSize="22" fontWeight="800">{labels.muscle}</text>
        <text x="650" y="130" fill="#ffd875" fontSize="22" fontWeight="800">{labels.inner}</text>

        <rect x="86" y="685" width="380" height="54" rx="14" fill="rgba(239,68,68,0.2)" stroke="#f87171" strokeWidth="2.5" />
        <text x="276" y="719" fill="#fdf8ef" fontSize="22" fontWeight="800" textAnchor="middle">{labels.narrowed}</text>

        <rect x="500" y="685" width="354" height="54" rx="14" fill="rgba(245,158,11,0.2)" stroke="#fbbf24" strokeWidth="2.5" />
        <text x="677" y="719" fill="#ffd875" fontSize="22" fontWeight="800" textAnchor="middle">{labels.clot}</text>
      </svg>
    </div>
  );
};

/**
 * Ischemic Stroke Brain & Oxygen-Starved Neurons Visualization
 */
export const IschemicBrainWorld: React.FC<{
  frame: number;
  u: number;
  title: string;
  sub: string;
}> = ({ frame, u, title, sub }) => {
  const t = frame / 30;
  const starved = Math.min(1, u * 1.15);

  const nodes = [
    [320, 690], [450, 620], [600, 630], [730, 710],
    [360, 830], [520, 790], [680, 840],
    [420, 960], [580, 950],
  ];

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 46%, #361616 0%, #110d0d 100%)' }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        {/* Brain outline */}
        <path
          d="M 245 840 C 230 620 355 500 540 500 C 725 500 850 620 835 840 C 825 950 755 1030 670 1055 L 650 1165 L 555 1165 L 540 1065 L 430 1055 C 320 1035 255 950 245 840 Z"
          fill="rgba(220, 110, 100, 0.22)"
          stroke="#ff7b6b"
          strokeWidth="4"
        />

        {/* Connecting axons */}
        {nodes.map(([x1, y1], i) =>
          nodes.slice(i + 1).map(([x2, y2], j) => {
            const dist = Math.hypot(x2 - x1, y2 - y1);
            if (dist > 220) return null;
            return (
              <line
                key={`${i}-${j}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={starved > 0.55 ? '#6b7280' : '#f59e0b'}
                strokeWidth="3.5"
                opacity={0.55}
              />
            );
          })
        )}

        {/* Oxygen molecules drifting & fading */}
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const p = (((t * 0.55) + k / 6) % 1 + 1) % 1;
          const ox = interpolate(p, [0, 1], [190, 560]);
          const oy = interpolate(p, [0, 1], [1220, 790]);
          return (
            <g key={k} transform={`translate(${ox}, ${oy})`} opacity={(1 - p) * (1 - starved * 0.65)}>
              <circle r="22" fill="rgba(56, 189, 248, 0.25)" stroke="#7dd3fc" strokeWidth="2.5" />
              <text y="6" fill="#e0f2fe" fontSize="18" fontWeight="800" textAnchor="middle">O₂</text>
            </g>
          );
        })}

        {/* Neuron cell bodies transitioning from warm gold to dimmed grey */}
        {nodes.map(([nx, ny], idx) => {
          const isLost = starved > (idx / nodes.length) * 0.85;
          return (
            <circle
              key={idx}
              cx={nx}
              cy={ny}
              r={isLost ? 15 : 21 + Math.sin(t * 5 + idx) * 2}
              fill={isLost ? '#4b5563' : '#f59e0b'}
              stroke={isLost ? '#9ca3af' : '#fde68a'}
              strokeWidth="3"
              opacity={isLost ? 0.55 : 0.95}
            />
          );
        })}
      </svg>

      {/* Title & Subtitle Card */}
      <div style={{ position: 'absolute', left: '50%', top: 1350, transform: 'translateX(-50%)', width: 880, padding: '24px 36px', borderRadius: 22, background: 'rgba(18, 12, 12, 0.92)', border: '2.5px solid #ef4444', textAlign: 'center' }}>
        <div style={{ color: '#fca5a5', fontSize: 34, fontWeight: 900 }}>{title}</div>
        <div style={{ color: '#fdf8ef', fontSize: 23, fontWeight: 600, marginTop: 8 }}>{sub}</div>
      </div>
    </div>
  );
};
