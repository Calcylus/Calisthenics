import React from 'react';

// Accurate multi-phase biomechanical pose diagrams for all 24 exercises.
// phase: 0 = Start Position, 1 = Execution / Drive, 2 = Peak / Control Hold.

const GREEN = '#34d399';
const GREEN_SOFT = 'rgba(52, 211, 153, 0.22)';
const CYAN = '#22d3ee';
const BODY = '#d9eae4';
const BODY_MUTED = '#6d8380';
const FLOOR = 'rgba(179, 220, 202, 0.22)';
const SURFACE = 'rgba(34, 211, 238, 0.16)';

function Arrow({ x1, y1, x2, y2, color = GREEN }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = 7;
  const lx = x2 - ux * head - uy * (head * 0.65);
  const ly = y2 - uy * head + ux * (head * 0.65);
  const rx = x2 - ux * head + uy * (head * 0.65);
  const ry = y2 - uy * head - ux * (head * 0.65);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 3" />
      <polyline points={`${lx},${ly} ${x2},${y2} ${rx},${ry}`} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function StickFigure({ joints, highlights = [], backLimb = [] }) {
  const { head, sh, hip, knee, ankle, elbow, hand, knee2, ankle2, elbow2, hand2 } = joints;
  const seg = (a, b, key, stroke = BODY, w = 8) =>
    a && b ? (
      <line
        key={key}
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={highlights.includes(key) ? GREEN : stroke}
        strokeWidth={w}
        strokeLinecap="round"
      />
    ) : null;

  return (
    <g>
      {backLimb.includes('leg') && seg(hip, knee2, 'thigh2', BODY_MUTED, 7)}
      {backLimb.includes('leg') && seg(knee2, ankle2, 'shin2', BODY_MUTED, 6.5)}
      {backLimb.includes('arm') && seg(sh, elbow2, 'uarm2', BODY_MUTED, 6)}
      {backLimb.includes('arm') && seg(elbow2, hand2, 'farm2', BODY_MUTED, 5.5)}

      {seg(hip, knee, 'thigh', BODY, 8.5)}
      {seg(knee, ankle, 'shin', BODY, 7.5)}
      {seg(sh, hip, 'torso', BODY, 10.5)}
      {seg(sh, elbow, 'uarm', BODY, 7)}
      {seg(elbow, hand, 'farm', BODY, 6.5)}

      {head && (
        <circle cx={head[0]} cy={head[1]} r="11.5" fill="#0d1826" stroke={highlights.includes('head') ? GREEN : BODY} strokeWidth="3.2" />
      )}
      {sh && <circle cx={sh[0]} cy={sh[1]} r="3.5" fill={highlights.includes('sh') ? GREEN : CYAN} />}
      {hip && <circle cx={hip[0]} cy={hip[1]} r="3.5" fill={highlights.includes('hip') ? GREEN : CYAN} />}
    </g>
  );
}

function getPoseConfig(asset, phase) {
  const p = Math.max(0, Math.min(2, phase));

  switch (asset) {
    case 'push-up':
    case 'close-grip-push-up': {
      const drop = [0, 22, 34][p];
      const shY = 104 + drop;
      const hipY = 119 + drop * 0.48;
      return {
        label: ['High plank setup', 'Smooth lowering', 'Bottom control & press'][p],
        floorY: 162,
        joints: {
          ankle: [76, 155],
          knee: [128, 138 + drop * 0.22],
          hip: [182, hipY],
          sh: [248, shY],
          head: [276, shY - 8],
          elbow: [246 - (p > 0 ? 18 : 2), shY + (p === 2 ? 12 : 28)],
          hand: [252, 158],
        },
        highlights: p === 2 ? ['torso', 'uarm', 'farm'] : ['torso'],
        arrow: p === 1 ? [248, 86, 248, 126] : p === 2 ? [248, 126, 248, 84] : null,
        extra: asset === 'close-grip-push-up' ? 'Hands stacked narrow' : 'Elbows 30–45°',
      };
    }

    case 'incline-push-up': {
      const drop = [0, 18, 28][p];
      return {
        label: ['Hands elevated setup', 'Controlled descent', 'Strong press back'][p],
        floorY: 164,
        prop: <rect x="242" y="112" width="66" height="52" rx="6" fill={SURFACE} stroke={CYAN} strokeWidth="1.5" />,
        joints: {
          ankle: [78, 157],
          knee: [130, 136 + drop * 0.2],
          hip: [178, 114 + drop * 0.42],
          sh: [238, 80 + drop],
          head: [262, 66 + drop],
          elbow: [232 - (p > 0 ? 16 : 0), 94 + drop * 0.7],
          hand: [254, 110],
        },
        highlights: p === 2 ? ['torso', 'uarm'] : ['torso'],
        arrow: p === 1 ? [232, 62, 244, 96] : p === 2 ? [244, 96, 228, 60] : null,
        extra: 'Use a solid, non-slip surface',
      };
    }

    case 'pike-push-up': {
      const drop = [0, 18, 30][p];
      return {
        label: ['Downward-V pike', 'Lower head forward', 'Press through shoulders'][p],
        floorY: 164,
        joints: {
          ankle: [92, 158],
          knee: [132, 122],
          hip: [172, 76],
          sh: [228, 110 + drop * 0.78],
          head: [254, 124 + drop * 0.86],
          elbow: [228 - p * 12, 134 + drop * 0.4],
          hand: [248, 160],
        },
        highlights: ['sh', 'uarm', 'farm'],
        arrow: p === 1 ? [252, 102, 260, 136] : p === 2 ? [260, 136, 250, 98] : null,
        extra: 'Triangle head-to-hands path',
      };
    }

    case 'squat': {
      const d = [0, 0.55, 1][p];
      const hipY = 102 + d * 34;
      const shY = 58 + d * 30;
      const hipX = 160 - d * 24;
      const kneeX = 165 + d * 22;
      return {
        label: ['Tall tripod stance', 'Hips back & knees out', 'Controlled bottom depth'][p],
        floorY: 164,
        joints: {
          ankle: [164, 158],
          knee: [kneeX, 130 - d * 2],
          hip: [hipX, hipY],
          sh: [hipX + 4 + d * 18, shY],
          head: [hipX + 6 + d * 22, shY - 18],
          elbow: [hipX + 26 + d * 22, shY + 14],
          hand: [hipX + 46 + d * 24, shY + 10],
        },
        highlights: p === 2 ? ['thigh', 'shin', 'hip'] : ['thigh'],
        arrow: p === 1 ? [116, 86, 116, 134] : p === 2 ? [116, 134, 116, 86] : null,
        extra: 'Whole foot flat on floor',
      };
    }

    case 'reverse-lunge': {
      const d = [0, 0.6, 1][p];
      const hipX = 164;
      const hipY = 100 + d * 28;
      return {
        label: ['Hip-width start', 'Step back & lower', 'Hover knee & drive up'][p],
        floorY: 164,
        backLimb: ['leg'],
        joints: {
          ankle: [188 + d * 10, 158],
          knee: [190 + d * 18, 128 - d * 4],
          hip: [hipX, hipY],
          sh: [hipX + d * 8, hipY - 44],
          head: [hipX + d * 10, hipY - 62],
          elbow: [hipX + d * 10 - 6, hipY - 22],
          hand: [hipX + d * 12 + 8, hipY - 10],
          knee2: [148 - d * 26, 128 + d * 24],
          ankle2: [142 - d * 54, 158 - d * 2],
        },
        highlights: p >= 1 ? ['thigh', 'thigh2'] : ['hip'],
        arrow: p === 1 ? [136, 98, 108, 126] : p === 2 ? [196, 114, 196, 76] : null,
        extra: 'Back knee hovers softly',
      };
    }

    case 'glute-bridge': {
      const lift = [0, 20, 32][p];
      return {
        label: ['Supine bent-knee setup', 'Drive through heels', 'Glute squeeze at top'][p],
        floorY: 162,
        joints: {
          head: [78, 148],
          sh: [106, 153],
          hip: [164, 154 - lift],
          knee: [212, 118 - lift * 0.15],
          ankle: [224, 158],
          elbow: [130, 158],
          hand: [158, 158],
        },
        highlights: p >= 1 ? ['hip', 'torso', 'thigh'] : ['hip'],
        arrow: p === 1 ? [164, 142, 164, 106] : p === 2 ? [164, 108, 164, 134] : null,
        extra: 'Squeeze glutes, not lower back',
      };
    }

    case 'calf-raise': {
      const lift = [0, 12, 22][p];
      return {
        label: ['Flat balanced stance', 'Rise onto balls of feet', '1s peak squeeze'][p],
        floorY: 164,
        joints: {
          ankle: [166, 156 - lift * 0.6],
          knee: [166, 126 - lift * 0.6],
          hip: [166, 94 - lift * 0.6],
          sh: [166, 52 - lift * 0.6],
          head: [166, 34 - lift * 0.6],
          elbow: [162, 74 - lift * 0.6],
          hand: [176, 86 - lift * 0.6],
        },
        highlights: ['shin'],
        arrow: p >= 1 ? [204, 148, 204, 112] : null,
        extra: 'Slow 2–3s lower down',
      };
    }

    case 'backpack-row': {
      const pull = [0, 18, 30][p];
      return {
        label: ['Hinged flat-back setup', 'Pull elbows to ribs', 'Squeeze & lower slowly'][p],
        floorY: 164,
        prop: (
          <rect
            x={198 - pull * 0.35}
            y={128 - pull * 0.78}
            width="28"
            height="24"
            rx="6"
            fill={SURFACE}
            stroke={CYAN}
            strokeWidth="1.6"
          />
        ),
        joints: {
          ankle: [132, 158],
          knee: [142, 126],
          hip: [132, 94],
          sh: [188, 72],
          head: [212, 62],
          elbow: [194 - pull * 0.85, 102 - pull * 0.9],
          hand: [210 - pull * 0.35, 128 - pull * 0.78],
        },
        highlights: p >= 1 ? ['torso', 'uarm'] : ['torso'],
        arrow: p === 1 ? [222, 134, 186, 92] : p === 2 ? [184, 92, 222, 136] : null,
        extra: 'Keep spine neutral & flat',
      };
    }

    case 'reverse-snow-angel':
    case 'ytw-raise': {
      const spread = [0, 26, 44][p];
      return {
        label:
          asset === 'ytw-raise'
            ? ['Y — 45° thumbs-up lift', 'T — wide side squeeze', 'W — elbows tucked lift'][p]
            : ['Hands by thighs', 'Wide arc sweep', 'Overhead control'][p],
        floorY: 162,
        joints: {
          ankle: [72, 154],
          knee: [118, 154],
          hip: [164, 150],
          sh: [216, 146],
          head: [244, 140],
          elbow: [216 + spread * 0.7, 138 - spread * 0.65],
          hand: [222 + spread * 1.15, 126 - spread * 0.95],
        },
        highlights: ['torso', 'sh', 'uarm'],
        arrow: p === 1 ? [222, 136, 260, 96] : null,
        extra: 'Neck neutral, shoulders down',
      };
    }

    case 'superman': {
      const lift = [0, 14, 24][p];
      return {
        label: ['Prone relaxed start', 'Engage glutes & lift', 'Smooth isometric hold'][p],
        floorY: 162,
        joints: {
          ankle: [72, 154 - lift * 0.85],
          knee: [118, 154 - lift * 0.35],
          hip: [164, 153],
          sh: [212, 150 - lift * 0.55],
          head: [238, 146 - lift * 0.7],
          elbow: [248, 146 - lift * 0.85],
          hand: [280, 144 - lift],
        },
        highlights: p >= 1 ? ['torso', 'thigh', 'hip'] : ['torso'],
        arrow: p >= 1 ? [262, 142, 262, 112] : null,
        extra: 'Look down at floor',
      };
    }

    case 'biceps-curl': {
      const ang = [0, 1, 2][p];
      const handPts = [
        [182, 112],
        [202, 86],
        [188, 60],
      ][ang];
      return {
        label: ['Start with arm extended', 'Curl against hand pressure', 'Peak squeeze & lower'][p],
        floorY: 164,
        joints: {
          ankle: [162, 158],
          knee: [162, 128],
          hip: [162, 96],
          sh: [162, 54],
          head: [162, 36],
          elbow: [176, 86],
          hand: handPts,
        },
        highlights: ['uarm', 'farm'],
        arrow: p === 1 ? [208, 110, 200, 66] : p === 2 ? [198, 64, 208, 108] : null,
        extra: 'Opposite hand resists smoothly',
      };
    }

    case 'plank': {
      return {
        label: ['Forearms under shoulders', 'Brace core & glutes', 'Steady alignment hold'][p],
        floorY: 162,
        joints: {
          ankle: [78, 154],
          knee: [130, 142],
          hip: [182, 130],
          sh: [244, 122],
          head: [272, 114],
          elbow: [242, 156],
          hand: [272, 156],
        },
        highlights: p >= 1 ? ['torso', 'hip', 'sh'] : ['torso'],
        arrow: p === 1 ? [182, 112, 182, 126] : null,
        extra: 'Breathe steadily — flat back',
      };
    }

    case 'side-plank': {
      const lift = [0, 18, 28][p];
      return {
        label: ['Elbow directly under shoulder', 'Lift hips into straight line', 'Hold stacked & steady'][p],
        floorY: 162,
        joints: {
          ankle: [86, 155],
          knee: [132, 154 - lift * 0.45],
          hip: [178, 152 - lift * 0.85],
          sh: [232, 140 - lift * 0.85],
          head: [258, 128 - lift * 0.85],
          elbow: [230, 156],
          hand: [254, 156],
        },
        highlights: p >= 1 ? ['torso', 'hip'] : ['sh'],
        arrow: p === 1 ? [178, 150, 178, 118] : null,
        extra: 'Repeat equally on both sides',
      };
    }

    case 'leg-raise': {
      const legY = [150, 112, 74][p];
      const legX = [258, 232, 178][p];
      return {
        label: ['Lower back glued to floor', 'Lift legs with control', 'Stop before back arches'][p],
        floorY: 162,
        joints: {
          head: [78, 146],
          sh: [106, 152],
          hip: [164, 154],
          knee: [(164 + legX) / 2, (154 + legY) / 2],
          ankle: [legX, legY],
          elbow: [122, 156],
          hand: [152, 156],
        },
        highlights: p >= 1 ? ['torso', 'thigh'] : ['torso'],
        arrow: p === 1 ? [246, 134, 210, 86] : p === 2 ? [196, 86, 236, 134] : null,
        extra: 'Keep lower back flat',
      };
    }

    case 'hollow-hold': {
      const tuck = [0, 12, 20][p];
      return {
        label: ['Press lower back flat', 'Lift shoulder blades', 'Extend to controlled hollow'][p],
        floorY: 162,
        joints: {
          head: [88, 138 - tuck * 0.6],
          sh: [112, 146 - tuck * 0.45],
          hip: [162, 154],
          knee: [212, 142 - tuck * 0.55],
          ankle: [256, 136 - tuck * 0.85],
          elbow: [134, 138 - tuck * 0.6],
          hand: [162, 134 - tuck * 0.75],
        },
        highlights: ['torso', 'hip', 'thigh'],
        arrow: p === 1 ? [112, 152, 112, 124] : null,
        extra: 'No gap under lower back',
      };
    }

    case 'mountain-climber': {
      const kneeIn = [0, 26, 44][p];
      return {
        label: ['High-plank bracing', 'Drive knee to chest', 'Alternate cleanly'][p],
        floorY: 162,
        backLimb: ['leg'],
        joints: {
          ankle: [112 + kneeIn, 152 - kneeIn * 0.2],
          knee: [142 + kneeIn * 1.4, 134 - kneeIn * 0.3],
          hip: [168, 114],
          sh: [236, 108],
          head: [262, 98],
          elbow: [238, 134],
          hand: [240, 158],
          knee2: [122, 134],
          ankle2: [76, 155],
        },
        highlights: ['thigh', 'torso'],
        arrow: p >= 1 ? [146, 132, 206, 122] : null,
        extra: 'Keep hips flat & level',
      };
    }

    case 'bear-crawl': {
      const step = [0, 12, 24][p];
      return {
        label: ['Hands & toes hover setup', 'Flat tabletop back', 'Opposite hand & foot step'][p],
        floorY: 162,
        backLimb: ['leg', 'arm'],
        joints: {
          ankle: [92 + step * 0.7, 154],
          knee: [120 + step * 0.7, 146],
          hip: [128 + step * 0.4, 106],
          sh: [212 + step * 0.5, 106],
          head: [242 + step * 0.5, 100],
          elbow: [214 + step * 0.6, 132],
          hand: [216 + step * 0.8, 158],
          knee2: [138, 146],
          ankle2: [110, 154],
          elbow2: [196, 132],
          hand2: [194, 158],
        },
        highlights: ['torso', 'sh'],
        arrow: p >= 1 ? [184, 88, 226, 88] : null,
        extra: 'Knees hover 1–2 in above floor',
      };
    }

    case 'sprint':
    case 'warm-up':
    case 'walk':
    case 'cooldown': {
      const fast = asset === 'sprint';
      const stride = fast ? [16, 36, 46][p] : [10, 20, 26][p];
      const lean = fast ? [12, 20, 14][p] : [2, 4, 4][p];
      return {
        label: fast
          ? ['Split-stance setup', 'Smooth controlled acceleration', 'Tall stride & decelerate'][p]
          : ['Upright relaxed posture', 'Easy rhythmic stride', 'Calm breathing & recovery'][p],
        floorY: 164,
        backLimb: ['leg', 'arm'],
        joints: {
          ankle: [158 + stride, 156 - (fast ? 6 : 0)],
          knee: [164 + stride * 0.65, 122],
          hip: [152, 98],
          sh: [152 + lean, 58],
          head: [156 + lean, 40],
          elbow: [152 + lean + 14, 78],
          hand: [152 + lean + 28, 66],
          knee2: [148 - stride * 0.4, 128],
          ankle2: [138 - stride, 154],
          elbow2: [144 + lean - 14, 80],
          hand2: [130 + lean - 18, 92],
        },
        highlights: fast ? ['thigh', 'shin', 'torso'] : ['shin'],
        arrow: p >= 1 ? [208, 68, 256, 68] : null,
        extra: fast ? 'Build smoothly, never max out' : 'Keep jaw & shoulders loose',
      };
    }

    default: {
      return {
        label: ['Starting position', 'Controlled execution', 'Finish with tension'][p],
        floorY: 162,
        joints: {
          ankle: [162, 158],
          knee: [162, 128],
          hip: [162, 96],
          sh: [162, 54],
          head: [162, 36],
          elbow: [176, 80],
          hand: [190, 96],
        },
        highlights: ['torso'],
        arrow: null,
        extra: 'Move smoothly with control',
      };
    }
  }
}

export default function ExercisePhaseSVG({ asset, phase = 0 }) {
  const cfg = getPoseConfig(asset, phase);
  const floorY = cfg.floorY || 162;

  return (
    <svg viewBox="0 0 340 190" className="phase-svg" role="img" aria-label={cfg.label}>
      <defs>
        <radialGradient id="phaseGlow" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor={GREEN_SOFT} />
          <stop offset="100%" stopColor="rgba(7, 13, 22, 0)" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="340" height="190" fill="#09131f" />
      <rect x="0" y="0" width="340" height="190" fill="url(#phaseGlow)" />

      {/* Subtle studio floor grid line */}
      <line x1="22" y1={floorY} x2="318" y2={floorY} stroke={FLOOR} strokeWidth="2" strokeLinecap="round" />

      {cfg.prop || null}

      <StickFigure
        joints={cfg.joints}
        highlights={cfg.highlights}
        backLimb={cfg.backLimb || []}
      />

      {cfg.arrow && <Arrow x1={cfg.arrow[0]} y1={cfg.arrow[1]} x2={cfg.arrow[2]} y2={cfg.arrow[3]} />}

      {/* Top phase caption */}
      <text x="16" y="22" fill="#8ea39d" fontSize="11" fontFamily="DM Sans, sans-serif">
        {`Step ${phase + 1} · ${cfg.label}`}
      </text>

      {/* Bottom cue caption */}
      {cfg.extra && (
        <text x="170" y="180" textAnchor="middle" fill={GREEN} fontSize="11" fontWeight="600" fontFamily="DM Sans, sans-serif">
          {cfg.extra}
        </text>
      )}
    </svg>
  );
}
