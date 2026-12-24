import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Play, Pause, RotateCcw, Eye, Sparkles } from 'lucide-react';

// Software WebGL probe (used ONLY for rendering cost: dpr, antialias, shadows)
const IS_SOFTWARE_GL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

const CAMERA_PRESETS = {
  iso: { pos: [3.1, 2.25, 3.6], target: [0, 0.85, 0], label: '3/4' },
  front: { pos: [0, 1.35, 4.4], target: [0, 0.9, 0], label: 'Front' },
  side: { pos: [4.3, 1.25, 0.1], target: [0, 0.85, 0], label: 'Side' },
  top: { pos: [0.05, 5.1, 0.65], target: [0, 0.4, 0], label: 'Top' },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function CameraRig({ presetKey, presetSeq, controlsRef }) {
  const { camera } = useThree();
  const activeGoalRef = useRef(null);

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.iso;
    activeGoalRef.current = {
      pos: preset.pos,
      target: preset.target,
    };
  }, [presetKey, presetSeq]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return undefined;
    const cancel = () => {
      activeGoalRef.current = null;
    };
    controls.addEventListener('start', cancel);
    return () => controls.removeEventListener('start', cancel);
  }, [controlsRef]);

  useFrame((_, rawDelta) => {
    const goal = activeGoalRef.current;
    const controls = controlsRef.current;
    if (!goal || !controls) return;
    const dt = Math.min(rawDelta, 0.05);
    _targetPos.set(goal.pos[0], goal.pos[1], goal.pos[2]);
    _targetLook.set(goal.target[0], goal.target[1], goal.target[2]);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 7, dt);
    controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, dt);
    controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, dt);
    controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, dt);
    controls.update();
    if (camera.position.distanceTo(_targetPos) < 0.025 && controls.target.distanceTo(_targetLook) < 0.025) {
      activeGoalRef.current = null;
    }
  });

  return null;
}

function ExerciseFloor({ asset }) {
  const { gl } = useThree();
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f1822';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle gym grid
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.12)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    // Fine grain
    for (let i = 0; i < 1800; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    return tex;
  }, [gl]);

  useEffect(() => () => texture.dispose(), [texture]);

  const showTrackLines = asset === 'sprint' || asset === 'walk' || asset === 'warm-up' || asset === 'cooldown';

  return (
    <group>
      {/* Studio floor disk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[5.5, 64]} />
        <meshStandardMaterial map={texture} roughness={0.86} metalness={0.08} />
      </mesh>
      {/* Exercise mat */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.03, 1.35]} />
        <meshStandardMaterial
          color={showTrackLines ? '#1c2b36' : '#13252c'}
          roughness={0.92}
          metalness={0.04}
        />
      </mesh>
      {/* Accent border ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[2.75, 2.81, 64]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.28} />
      </mesh>
      {showTrackLines && (
        <>
          <mesh position={[0, 0.033, -0.35]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 0.035]} />
            <meshBasicMaterial color="#5eead4" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0, 0.033, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 0.035]} />
            <meshBasicMaterial color="#5eead4" transparent opacity={0.45} />
          </mesh>
        </>
      )}
    </group>
  );
}

// Sculpted multi-part articulated 3D anatomical mannequin with muscle group highlighting
function ArticulatedAthlete({ asset, muscleKeys = [], highlightMuscles, playing, speed, resetToken }) {
  const rootRef = useRef();
  const torsoRef = useRef();
  const headRef = useRef();
  const leftShoulderRef = useRef();
  const rightShoulderRef = useRef();
  const leftElbowRef = useRef();
  const rightElbowRef = useRef();
  const leftHipRef = useRef();
  const rightHipRef = useRef();
  const leftKneeRef = useRef();
  const rightKneeRef = useRef();
  const timeRef = useRef(0);

  useEffect(() => {
    timeRef.current = 0;
  }, [resetToken, asset]);

  const active = useMemo(() => new Set(muscleKeys), [muscleKeys]);
  const isHi = (key) => highlightMuscles && active.has(key);

  const matProps = (key, baseColor, roughness = 0.45, metalness = 0.12) => {
    const lit = isHi(key);
    return {
      color: lit ? '#34d399' : baseColor,
      emissive: lit ? '#0f766e' : '#000000',
      emissiveIntensity: lit ? 0.65 : 0,
      roughness: lit ? 0.32 : roughness,
      metalness,
    };
  };

  useFrame((_, rawDelta) => {
    if (playing) timeRef.current += Math.min(rawDelta, 0.05) * speed;
    const t = timeRef.current;
    const s = Math.sin(t * 2.2);
    const wave = (Math.sin(t * 2.2 - Math.PI / 2) + 1) / 2; // 0..1 smooth cycle
    const root = rootRef.current;
    const torso = torsoRef.current;
    const lS = leftShoulderRef.current;
    const rS = rightShoulderRef.current;
    const lE = leftElbowRef.current;
    const rE = rightElbowRef.current;
    const lH = leftHipRef.current;
    const rH = rightHipRef.current;
    const lK = leftKneeRef.current;
    const rK = rightKneeRef.current;
    const head = headRef.current;

    if (!root || !torso || !lS || !rS || !lE || !rE || !lH || !rH || !lK || !rK) return;

    // Reset baseline pose each frame for clean transitions
    root.position.set(0, 0.03, 0);
    root.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    if (head) head.rotation.set(0, 0, 0);
    lS.rotation.set(0, 0, 0.1);
    rS.rotation.set(0, 0, -0.1);
    lE.rotation.set(0, 0, 0);
    rE.rotation.set(0, 0, 0);
    lH.rotation.set(0, 0, 0);
    rH.rotation.set(0, 0, 0);
    lK.rotation.set(0, 0, 0);
    rK.rotation.set(0, 0, 0);

    switch (asset) {
      case 'push-up':
      case 'close-grip-push-up': {
        const drop = wave * 0.24;
        const armAngle = asset === 'close-grip-push-up' ? 0.05 : 0.24;
        root.position.set(0, 0.56 - drop, 0);
        root.rotation.x = Math.PI / 2 - 0.14 - wave * 0.06;
        lS.rotation.set(-Math.PI / 2 + 0.15 + wave * 0.68, 0, armAngle);
        rS.rotation.set(-Math.PI / 2 + 0.15 + wave * 0.68, 0, -armAngle);
        lE.rotation.x = -0.15 - wave * 1.15;
        rE.rotation.x = -0.15 - wave * 1.15;
        if (head) head.rotation.x = -0.3;
        break;
      }
      case 'incline-push-up': {
        const drop = wave * 0.2;
        root.position.set(0, 0.78 - drop * 0.65, 0.15);
        root.rotation.x = Math.PI / 2 - 0.52 - wave * 0.1;
        lS.rotation.set(-1.1 + wave * 0.6, 0, 0.18);
        rS.rotation.set(-1.1 + wave * 0.6, 0, -0.18);
        lE.rotation.x = -0.12 - wave * 1.05;
        rE.rotation.x = -0.12 - wave * 1.05;
        break;
      }
      case 'pike-push-up': {
        root.position.set(0, 0.88 - wave * 0.22, -0.05);
        root.rotation.x = Math.PI * 0.66;
        lH.rotation.x = -1.35;
        rH.rotation.x = -1.35;
        lS.rotation.set(-2.3 + wave * 0.65, 0, 0.18);
        rS.rotation.set(-2.3 + wave * 0.65, 0, -0.18);
        lE.rotation.x = -0.15 - wave * 1.1;
        rE.rotation.x = -0.15 - wave * 1.1;
        break;
      }
      case 'plank': {
        root.position.set(0, 0.42 + Math.sin(t * 1.5) * 0.008, 0);
        root.rotation.x = Math.PI / 2 - 0.1;
        lS.rotation.set(-1.45, 0, 0.08);
        rS.rotation.set(-1.45, 0, -0.08);
        lE.rotation.x = -1.55;
        rE.rotation.x = -1.55;
        if (head) head.rotation.x = -0.25;
        break;
      }
      case 'side-plank': {
        root.position.set(0, 0.48 + Math.sin(t * 1.6) * 0.008, 0);
        root.rotation.set(0, 0, Math.PI / 2 - 0.14);
        lS.rotation.set(0, 0, 0.25);
        lE.rotation.z = -1.45;
        rS.rotation.set(0, 0, -1.55);
        break;
      }
      case 'squat': {
        const d = wave;
        root.position.set(0, -d * 0.34, -d * 0.08);
        torso.rotation.x = d * 0.46;
        lH.rotation.x = -d * 1.15;
        rH.rotation.x = -d * 1.15;
        lK.rotation.x = d * 1.25;
        rK.rotation.x = d * 1.25;
        lS.rotation.set(-d * 1.1, 0, 0.12);
        rS.rotation.set(-d * 1.1, 0, -0.12);
        break;
      }
      case 'reverse-lunge': {
        const stepL = Math.max(0, s);
        const stepR = Math.max(0, -s);
        const depth = Math.abs(s);
        root.position.set(0, -depth * 0.28, 0);
        torso.rotation.x = depth * 0.18;
        lH.rotation.x = -stepL * 1.0 + stepR * 0.52;
        rH.rotation.x = -stepR * 1.0 + stepL * 0.52;
        lK.rotation.x = depth * 1.15;
        rK.rotation.x = depth * 1.15;
        lS.rotation.x = -stepR * 0.45;
        rS.rotation.x = -stepL * 0.45;
        break;
      }
      case 'glute-bridge': {
        root.position.set(0, 0.22 + wave * 0.18, 0);
        root.rotation.x = -Math.PI / 2 + wave * 0.35;
        lH.rotation.x = -0.8 - wave * 0.35;
        rH.rotation.x = -0.8 - wave * 0.35;
        lK.rotation.x = 1.65;
        rK.rotation.x = 1.65;
        lS.rotation.set(0, 0, 0.25);
        rS.rotation.set(0, 0, -0.25);
        break;
      }
      case 'calf-raise': {
        root.position.set(0, 0.03 + wave * 0.13, 0);
        lS.rotation.set(0, 0, 0.12);
        rS.rotation.set(0, 0, -0.12);
        break;
      }
      case 'leg-raise': {
        root.position.set(0, 0.18, 0);
        root.rotation.x = -Math.PI / 2;
        const lift = wave * 1.38;
        lH.rotation.x = -lift;
        rH.rotation.x = -lift;
        lK.rotation.x = 0.08;
        rK.rotation.x = 0.08;
        lS.rotation.set(0.25, 0, 0.3);
        rS.rotation.set(0.25, 0, -0.3);
        break;
      }
      case 'backpack-row': {
        root.position.set(0, -0.06, 0);
        torso.rotation.x = 0.72;
        lH.rotation.x = -0.42;
        rH.rotation.x = -0.42;
        lK.rotation.x = 0.38;
        rK.rotation.x = 0.38;
        const pull = wave * 0.92;
        lS.rotation.set(-0.85 + pull, 0, 0.14);
        rS.rotation.set(-0.85 + pull, 0, -0.14);
        lE.rotation.x = -0.2 - wave * 1.25;
        rE.rotation.x = -0.2 - wave * 1.25;
        break;
      }
      case 'reverse-snow-angel': {
        root.position.set(0, 0.2, 0);
        root.rotation.x = Math.PI / 2;
        const sweep = wave * 2.15;
        lS.rotation.set(-0.22, 0, 0.2 + sweep);
        rS.rotation.set(-0.22, 0, -0.2 - sweep);
        break;
      }
      case 'ytw-raise': {
        root.position.set(0, 0.2, 0);
        root.rotation.x = Math.PI / 2;
        const phase3 = ((t * 0.45) % 3);
        const lift = wave * 0.35;
        if (phase3 < 1) {
          lS.rotation.set(-0.25 - lift, 0, 2.35);
          rS.rotation.set(-0.25 - lift, 0, -2.35);
        } else if (phase3 < 2) {
          lS.rotation.set(-0.25 - lift, 0, 1.55);
          rS.rotation.set(-0.25 - lift, 0, -1.55);
        } else {
          lS.rotation.set(-0.25 - lift, 0, 0.9);
          rS.rotation.set(-0.25 - lift, 0, -0.9);
          lE.rotation.x = -1.2;
          rE.rotation.x = -1.2;
        }
        break;
      }
      case 'superman': {
        const arch = 0.22 + wave * 0.14;
        root.position.set(0, 0.22 + wave * 0.03, 0);
        root.rotation.x = Math.PI / 2;
        torso.rotation.x = -arch;
        lS.rotation.set(-2.75 - arch, 0, 0.2);
        rS.rotation.set(-2.75 - arch, 0, -0.2);
        lH.rotation.x = arch * 1.1;
        rH.rotation.x = arch * 1.1;
        break;
      }
      case 'biceps-curl': {
        const curl = wave * 1.85;
        rS.rotation.set(-0.15, 0, -0.1);
        rE.rotation.x = -0.2 - curl;
        lS.rotation.set(-0.45 - wave * 0.4, 0, 0.28);
        lE.rotation.x = -0.7 - wave * 0.7;
        break;
      }
      case 'mountain-climber': {
        root.position.set(0, 0.56, 0);
        root.rotation.x = Math.PI / 2 - 0.12;
        lS.rotation.set(-1.45, 0, 0.12);
        rS.rotation.set(-1.45, 0, -0.12);
        const drive = Math.sin(t * 4.5);
        lH.rotation.x = -Math.max(0, drive) * 1.25;
        rH.rotation.x = -Math.max(0, -drive) * 1.25;
        lK.rotation.x = Math.max(0, drive) * 1.3;
        rK.rotation.x = Math.max(0, -drive) * 1.3;
        break;
      }
      case 'bear-crawl': {
        root.position.set(0, 0.46, Math.sin(t * 1.8) * 0.16);
        root.rotation.x = Math.PI / 2 - 0.04;
        const step = Math.sin(t * 3.2);
        lS.rotation.set(-1.5 + step * 0.35, 0, 0.1);
        rS.rotation.set(-1.5 - step * 0.35, 0, -0.1);
        lH.rotation.x = -1.45 - step * 0.32;
        rH.rotation.x = -1.45 + step * 0.32;
        lK.rotation.x = 1.48;
        rK.rotation.x = 1.48;
        break;
      }
      case 'hollow-hold': {
        root.position.set(0, 0.2 + Math.sin(t * 1.6) * 0.015, 0);
        root.rotation.x = -Math.PI / 2 + 0.18;
        torso.rotation.x = 0.24;
        lH.rotation.x = -0.35;
        rH.rotation.x = -0.35;
        lS.rotation.set(-2.5, 0, 0.15);
        rS.rotation.set(-2.5, 0, -0.15);
        break;
      }
      case 'sprint': {
        const stride = Math.sin(t * 5.8);
        root.position.set(0, 0.05 + Math.abs(stride) * 0.08, 0);
        torso.rotation.x = 0.32;
        lH.rotation.x = stride * 0.85;
        rH.rotation.x = -stride * 0.85;
        lK.rotation.x = Math.max(0.15, -stride * 1.05 + 0.45);
        rK.rotation.x = Math.max(0.15, stride * 1.05 + 0.45);
        lS.rotation.x = -stride * 0.9;
        rS.rotation.x = stride * 0.9;
        lE.rotation.x = -1.35;
        rE.rotation.x = -1.35;
        break;
      }
      case 'walk':
      case 'warm-up':
      case 'cooldown': {
        const freq = asset === 'warm-up' ? 3.2 : 2.3;
        const stride = Math.sin(t * freq);
        root.position.set(0, 0.03 + Math.abs(stride) * 0.03, 0);
        lH.rotation.x = stride * 0.42;
        rH.rotation.x = -stride * 0.42;
        lK.rotation.x = Math.max(0, -stride * 0.45);
        rK.rotation.x = Math.max(0, stride * 0.45);
        lS.rotation.x = -stride * 0.38;
        rS.rotation.x = stride * 0.38;
        lE.rotation.x = -0.3;
        rE.rotation.x = -0.3;
        break;
      }
      case 'mobility': {
        const swing = Math.sin(t * 2.8);
        lH.rotation.x = swing * 0.72;
        lK.rotation.x = Math.max(0, swing * 0.25);
        lS.rotation.set(0, 0, 0.5 + wave * 0.65);
        rS.rotation.set(0, 0, -0.5 - wave * 0.65);
        break;
      }
      default: {
        lS.rotation.set(0, 0, 0.14);
        rS.rotation.set(0, 0, -0.14);
      }
    }
  });

  const skin = '#64748b';
  const suit = '#1e293b';
  const joint = '#475569';

  return (
    <group>
      {/* Optional contextual props */}
      {asset === 'incline-push-up' && (
        <mesh position={[0, 0.24, 0.85]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.46, 0.45]} />
          <meshStandardMaterial color="#243442" roughness={0.62} metalness={0.2} />
        </mesh>
      )}
      {asset === 'backpack-row' && (
        <group position={[0, 0.32, 0.38]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.42, 0.24]} />
            <meshStandardMaterial color="#2b3d4a" roughness={0.78} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <torusGeometry args={[0.09, 0.02, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#5eead4" roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      )}

      {/* Articulated Mannequin */}
      <group ref={rootRef} position={[0, 0.03, 0]}>
        {/* Pelvis / Glutes pivot */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <boxGeometry args={[0.32, 0.18, 0.2]} />
          <meshStandardMaterial {...matProps('glutes', suit, 0.55)} />
        </mesh>

        {/* Torso assembly */}
        <group ref={torsoRef} position={[0, 0.98, 0]}>
          {/* Core / Abdomen */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <capsuleGeometry args={[0.135, 0.18, 6, 16]} />
            <meshStandardMaterial {...matProps('core', suit, 0.52)} />
          </mesh>
          {/* Chest / Pectorals */}
          <mesh position={[0, 0.4, 0.03]} castShadow>
            <boxGeometry args={[0.36, 0.24, 0.22]} />
            <meshStandardMaterial {...matProps('chest', '#243547', 0.45)} />
          </mesh>
          {/* Back / Lats plate */}
          <mesh position={[0, 0.41, -0.075]} castShadow>
            <boxGeometry args={[0.34, 0.26, 0.08]} />
            <meshStandardMaterial {...matProps('back', '#1e2c3b', 0.48)} />
          </mesh>
          {/* Neck */}
          <mesh position={[0, 0.58, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.11, 14]} />
            <meshStandardMaterial color={skin} roughness={0.5} />
          </mesh>
          {/* Head + subtle facing visor band */}
          <group ref={headRef} position={[0, 0.72, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.125, 24, 24]} />
              <meshStandardMaterial color="#7d8fa3" roughness={0.4} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.02, 0.095]}>
              <boxGeometry args={[0.15, 0.045, 0.06]} />
              <meshStandardMaterial color="#5eead4" roughness={0.25} metalness={0.4} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group ref={leftShoulderRef} position={[-0.24, 0.47, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial {...matProps('shoulders', joint, 0.42)} />
            </mesh>
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.062, 0.2, 6, 12]} />
              <meshStandardMaterial {...matProps('triceps', skin, 0.48)} />
            </mesh>
            <mesh position={[0, -0.17, 0.032]} castShadow>
              <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
              <meshStandardMaterial {...matProps('biceps', skin, 0.48)} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.34, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.052, 12, 12]} />
                <meshStandardMaterial color={joint} roughness={0.45} metalness={0.2} />
              </mesh>
              <mesh position={[0, -0.15, 0]} castShadow>
                <capsuleGeometry args={[0.046, 0.18, 6, 12]} />
                <meshStandardMaterial color={skin} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.29, 0]} castShadow>
                <boxGeometry args={[0.065, 0.075, 0.04]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.5} />
              </mesh>
            </group>
          </group>

          {/* Right Arm */}
          <group ref={rightShoulderRef} position={[0.24, 0.47, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial {...matProps('shoulders', joint, 0.42)} />
            </mesh>
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.062, 0.2, 6, 12]} />
              <meshStandardMaterial {...matProps('triceps', skin, 0.48)} />
            </mesh>
            <mesh position={[0, -0.17, 0.032]} castShadow>
              <capsuleGeometry args={[0.048, 0.16, 6, 10]} />
              <meshStandardMaterial {...matProps('biceps', skin, 0.48)} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.34, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.052, 12, 12]} />
                <meshStandardMaterial color={joint} roughness={0.45} metalness={0.2} />
              </mesh>
              <mesh position={[0, -0.15, 0]} castShadow>
                <capsuleGeometry args={[0.046, 0.18, 6, 12]} />
                <meshStandardMaterial color={skin} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.29, 0]} castShadow>
                <boxGeometry args={[0.065, 0.075, 0.04]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.5} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftHipRef} position={[-0.11, 0.86, 0]}>
          <mesh position={[0, -0.21, 0.015]} castShadow>
            <capsuleGeometry args={[0.078, 0.26, 6, 14]} />
            <meshStandardMaterial {...matProps('quads', suit, 0.52)} />
          </mesh>
          <mesh position={[0, -0.21, -0.025]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 12]} />
            <meshStandardMaterial {...matProps('hamstrings', '#182433', 0.54)} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.43, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.064, 14, 14]} />
              <meshStandardMaterial color={joint} roughness={0.45} metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.26, 6, 12]} />
              <meshStandardMaterial {...matProps('calves', skin, 0.48)} />
            </mesh>
            <mesh position={[0, -0.41, 0.05]} castShadow>
              <boxGeometry args={[0.095, 0.06, 0.2]} />
              <meshStandardMaterial color="#334155" roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightHipRef} position={[0.11, 0.86, 0]}>
          <mesh position={[0, -0.21, 0.015]} castShadow>
            <capsuleGeometry args={[0.078, 0.26, 6, 14]} />
            <meshStandardMaterial {...matProps('quads', suit, 0.52)} />
          </mesh>
          <mesh position={[0, -0.21, -0.025]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 12]} />
            <meshStandardMaterial {...matProps('hamstrings', '#182433', 0.54)} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.43, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.064, 14, 14]} />
              <meshStandardMaterial color={joint} roughness={0.45} metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.26, 6, 12]} />
              <meshStandardMaterial {...matProps('calves', skin, 0.48)} />
            </mesh>
            <mesh position={[0, -0.41, 0.05]} castShadow>
              <boxGeometry args={[0.095, 0.06, 0.2]} />
              <meshStandardMaterial color="#334155" roughness={0.62} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

// Loads a real GLB model ONLY when verified to exist on disk (avoids SPA index.html false-positives)
function LoadedGlbModel({ url, playing, speed, resetToken }) {
  const [gltf, setGltf] = useState(null);
  const mixerRef = useRef(null);
  const actionRef = useRef(null);

  useEffect(() => {
    let disposed = false;
    const loader = new GLTFLoader();
    loader.load(
      url,
      (loaded) => {
        if (disposed) return;
        loaded.scene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        const mixer = new THREE.AnimationMixer(loaded.scene);
        mixerRef.current = mixer;
        if (loaded.animations?.length > 0) {
          const action = mixer.clipAction(loaded.animations[0]);
          action.play();
          actionRef.current = action;
        }
        setGltf(loaded);
      },
      undefined,
      (err) => console.warn('GLB load failed:', err)
    );
    return () => {
      disposed = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [url]);

  useEffect(() => {
    if (actionRef.current) {
      actionRef.current.paused = !playing;
      actionRef.current.timeScale = speed;
    }
  }, [playing, speed]);

  useEffect(() => {
    if (actionRef.current) {
      actionRef.current.reset().play();
      actionRef.current.paused = !playing;
    }
  }, [resetToken, playing]);

  useFrame((_, delta) => {
    if (mixerRef.current && playing) {
      mixerRef.current.update(Math.min(delta, 0.05) * speed);
    }
  });

  if (!gltf) return null;
  return <primitive object={gltf.scene} />;
}

export default function ExerciseViewer3D({ exercise }) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [presetKey, setPresetKey] = useState('iso');
  const [presetSeq, setPresetSeq] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [highlightMuscles, setHighlightMuscles] = useState(true);
  const [glbAvailable, setGlbAvailable] = useState(false);
  const controlsRef = useRef(null);

  const modelUrl = exercise.modelPath || `/models/${exercise.asset}.glb`;

  useEffect(() => {
    let active = true;
    setGlbAvailable(false);
    fetch(modelUrl, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        const isValidGlb = res.ok && !ctype.includes('text/html');
        setGlbAvailable(isValidGlb);
      })
      .catch(() => {
        if (active) setGlbAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [modelUrl]);

  const setView = (key) => {
    setPresetKey(key);
    setPresetSeq((s) => s + 1);
  };

  return (
    <div className="viewer3d-shell">
      <div className="viewer3d-stage">
        <Canvas
          shadows={!IS_SOFTWARE_GL}
          dpr={IS_SOFTWARE_GL ? 1 : [1, 2]}
          camera={{ position: [3.1, 2.25, 3.6], fov: 38, near: 0.1, far: 40 }}
          gl={{
            antialias: !IS_SOFTWARE_GL,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={['#09111a']} />
          <fog attach="fog" args={['#09111a', 8, 22]} />
          <StudioEnvironment />

          {/* Balanced 3-point warm/cool studio rig */}
          <hemisphereLight args={['#a5f3fc', '#0f172a', 0.85]} />
          <directionalLight
            position={[4, 6.5, 4.5]}
            intensity={2.1}
            color="#fff5e6"
            castShadow={!IS_SOFTWARE_GL}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-3}
            shadow-camera-right={3}
            shadow-camera-top={3}
            shadow-camera-bottom={-3}
            shadow-bias={-0.0005}
            shadow-normalBias={0.02}
          />
          <directionalLight position={[-4, 3, -3.5]} intensity={0.95} color="#5eead4" />

          <ExerciseFloor asset={exercise.asset} />

          {glbAvailable ? (
            <LoadedGlbModel
              url={modelUrl}
              playing={playing}
              speed={speed}
              resetToken={resetToken}
            />
          ) : (
            <ArticulatedAthlete
              asset={exercise.asset}
              muscleKeys={exercise.muscleKeys}
              highlightMuscles={highlightMuscles}
              playing={playing}
              speed={speed}
              resetToken={resetToken}
            />
          )}

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableDamping={!IS_SOFTWARE_GL}
            dampingFactor={0.07}
            minDistance={1.9}
            maxDistance={8.5}
            maxPolarAngle={Math.PI / 2 - 0.04}
            target={[0, 0.85, 0]}
          />
          <CameraRig presetKey={presetKey} presetSeq={presetSeq} controlsRef={controlsRef} />
        </Canvas>
        <div className="viewer3d-caption">
          {glbAvailable ? 'Custom GLB model loaded' : 'Interactive 3D anatomical demonstration'}
          <span aria-hidden="true"> · </span>
          Drag to orbit · Scroll to zoom
        </div>
      </div>

      {/* Unified bottom control dock (solid translucent bar outside WebGL canvas — zero occlusion) */}
      <div className="viewer3d-dock" role="toolbar" aria-label="3D playback and camera controls">
        <div className="dock-group">
          <button
            type="button"
            className="dock-btn dock-primary"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="dock-btn"
            onClick={() => setResetToken((t) => t + 1)}
            aria-label="Restart animation"
          >
            <RotateCcw size={15} />
            <span>Restart</span>
          </button>
        </div>

        <div className="dock-group" role="group" aria-label="Playback speed">
          {[0.5, 1, 1.5].map((s) => (
            <button
              key={s}
              type="button"
              className={`dock-btn ${speed === s ? 'is-active' : ''}`}
              onClick={() => setSpeed(s)}
            >
              {s}×
            </button>
          ))}
        </div>

        <div className="dock-group" role="group" aria-label="Camera angles">
          <Eye size={14} className="dock-icon" aria-hidden="true" />
          {Object.entries(CAMERA_PRESETS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              className={`dock-btn ${presetKey === key ? 'is-active' : ''}`}
              onClick={() => setView(key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        {!glbAvailable && (
          <button
            type="button"
            className={`dock-btn ${highlightMuscles ? 'is-active' : ''}`}
            onClick={() => setHighlightMuscles((h) => !h)}
            title="Highlight target muscles"
          >
            <Sparkles size={14} />
            <span>Muscles</span>
          </button>
        )}
      </div>

      <p className="viewer3d-source-note">
        {glbAvailable ? (
          <>Showing custom animated asset from <code>public{modelUrl}</code>.</>
        ) : (
          <>Showing built-in articulated 3D guide with highlighted target muscles. Drop a custom animated file at <code>public{modelUrl}</code> to replace it automatically.</>
        )}
      </p>
    </div>
  );
}
