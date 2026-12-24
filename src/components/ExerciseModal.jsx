import React,{Suspense,useMemo,useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls,useGLTF} from '@react-three/drei';
import {X,Play,Pause,RotateCcw,CheckCircle2,Clock3,Activity,Video,Box,Info,AlertCircle} from 'lucide-react';
import {useTimer} from '../hooks/useTimer';

function Model({src}){
  const {scene}=useGLTF(src);
  return <primitive object={scene} scale={1.4}/>
}

// A lightweight, animated 3D mannequin keeps the viewer useful before custom GLB assets are added.
function ProceduralFigure({asset}){
  const root=useRef();
  const torso=useRef();
  const leftArm=useRef();
  const rightArm=useRef();
  const leftForearm=useRef();
  const rightForearm=useRef();
  const leftLeg=useRef();
  const rightLeg=useRef();
  const leftShin=useRef();
  const rightShin=useRef();
  const prone=['push-up','incline-push-up','close-grip-push-up','plank','side-plank','mountain-climber','bear-crawl','backpack-row','reverse-snow-angel','ytw-raise','superman','hollow-hold'].includes(asset);

  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    const wave=Math.sin(t*2.25);
    if(!root.current) return;
    root.current.rotation.z=prone?Math.PI/2:0;
    root.current.position.y=prone?0.77+(asset==='plank'||asset==='side-plank'?0:wave*.055):0.04+(asset==='squat'?Math.max(0,wave)*.12:Math.sin(t*2)*.025);
    if(torso.current) torso.current.rotation.z=asset==='squat'?wave*.12:0;
    const armMotion=asset==='push-up'||asset==='incline-push-up'||asset==='close-grip-push-up'?0.38+Math.max(0,wave)*.48:asset==='backpack-row'?-.45+wave*.2:asset==='pike-push-up'?0.5+Math.max(0,wave)*.35:0.12;
    if(leftArm.current) leftArm.current.rotation.z=armMotion;
    if(rightArm.current) rightArm.current.rotation.z=-armMotion;
    if(leftForearm.current) leftForearm.current.rotation.z=-armMotion*.55;
    if(rightForearm.current) rightForearm.current.rotation.z=armMotion*.55;
    let l=0,r=0;
    if(asset==='squat'){l=r=.38+Math.max(0,wave)*.38;}
    else if(asset==='reverse-lunge'){l=.15+Math.max(0,wave)*.5;r=.15+Math.max(0,-wave)*.5;}
    else if(asset==='mountain-climber'||asset==='bear-crawl'){l=.2+Math.max(0,wave)*.6;r=.2+Math.max(0,-wave)*.6;}
    else if(asset==='reverse-snow-angel'||asset==='ytw-raise'){l=r=.22+wave*.16;}
    else if(asset==='calf-raise'){root.current.position.y=.04+Math.max(0,wave)*.13;}
    if(leftLeg.current) leftLeg.current.rotation.z=l;
    if(rightLeg.current) rightLeg.current.rotation.z=-r;
    if(leftShin.current) leftShin.current.rotation.z=-l*.55;
    if(rightShin.current) rightShin.current.rotation.z=r*.55;
  });

  const skin='#b9d7c8',suit='#45b98a',joint='#8be7b2';
  return <group ref={root}>
    <mesh ref={torso} position={[0,1.28,0]}><capsuleGeometry args={[.23,.66,8,16]}/><meshStandardMaterial color={suit} roughness={.42}/></mesh>
    <mesh position={[0,1.94,0]}><sphereGeometry args={[.22,24,24]}/><meshStandardMaterial color={skin}/></mesh>
    <group ref={leftArm} position={[-.27,1.58,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.085,.42,6,12]}/><meshStandardMaterial color={skin}/></mesh><mesh position={[0,-.49,0]}><sphereGeometry args={[.09,16,16]}/><meshStandardMaterial color={joint}/></mesh><group ref={leftForearm} position={[0,-.5,0]}><mesh position={[0,-.23,0]}><capsuleGeometry args={[.075,.4,6,12]}/><meshStandardMaterial color={skin}/></mesh></group></group>
    <group ref={rightArm} position={[.27,1.58,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.085,.42,6,12]}/><meshStandardMaterial color={skin}/></mesh><mesh position={[0,-.49,0]}><sphereGeometry args={[.09,16,16]}/><meshStandardMaterial color={joint}/></mesh><group ref={rightForearm} position={[0,-.5,0]}><mesh position={[0,-.23,0]}><capsuleGeometry args={[.075,.4,6,12]}/><meshStandardMaterial color={skin}/></mesh></group></group>
    <group ref={leftLeg} position={[-.14,.94,0]}><mesh position={[0,-.27,0]}><capsuleGeometry args={[.105,.48,6,12]}/><meshStandardMaterial color={suit}/></mesh><mesh position={[0,-.52,0]}><sphereGeometry args={[.105,16,16]}/><meshStandardMaterial color={joint}/></mesh><group ref={leftShin} position={[0,-.53,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.085,.46,6,12]}/><meshStandardMaterial color={skin}/></mesh></group></group>
    <group ref={rightLeg} position={[.14,.94,0]}><mesh position={[0,-.27,0]}><capsuleGeometry args={[.105,.48,6,12]}/><meshStandardMaterial color={suit}/></mesh><mesh position={[0,-.52,0]}><sphereGeometry args={[.105,16,16]}/><meshStandardMaterial color={joint}/></mesh><group ref={rightShin} position={[0,-.53,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.085,.46,6,12]}/><meshStandardMaterial color={skin}/></mesh></group></group>
  </group>;
}

function ModelErrorBoundary({children,fallback}){
  return <Boundary fallback={fallback}>{children}</Boundary>;
}
class Boundary extends React.Component{
  constructor(props){super(props);this.state={failed:false}}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){/* missing model is handled by the procedural viewer */}
  render(){return this.state.failed?this.props.fallback:this.props.children}
}

function Viewer({exercise}){
  const [mode,setMode]=useState('3d');
  const [videoError,setVideoError]=useState(false);
  const model=`/models/${exercise.asset}.glb`;
  const video=`/videos/exercises/${exercise.asset}.mp4`;
  return <div className="viewer-wrap">
    <div className="viewer-top"><span><Box size={15}/> EXERCISE DEMONSTRATION</span><div className="viewer-actions"><button className={mode==='3d'?'selected':''} onClick={()=>setMode('3d')}><RotateCcw size={14}/> 3D</button><button className={mode==='video'?'selected':''} onClick={()=>{setVideoError(false);setMode('video')}}><Video size={14}/> Video</button></div></div>
    {mode==='3d'?<div className="viewer-canvas"><Canvas camera={{position:[3,2.5,4],fov:42}}><color attach="background" args={['#101923']}/><ambientLight intensity={1.3}/><directionalLight position={[4,6,3]} intensity={2}/><OrbitControls enablePan={false}/><Suspense fallback={<ProceduralFigure asset={exercise.asset}/> }><ModelErrorBoundary fallback={<ProceduralFigure asset={exercise.asset}/> }><Model src={model}/></ModelErrorBoundary></Suspense><mesh position={[0,-.15,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[2.8,64]}/><meshStandardMaterial color="#172a30"/></mesh></Canvas><div className="viewer-hint">Animated 3D preview · drag to rotate · scroll to zoom</div></div>:<div className="media-frame">{!videoError?<video controls playsInline preload="metadata" src={video} onError={()=>setVideoError(true)}/>:<div className="video-missing"><AlertCircle size={25}/><b>Video asset not installed yet</b><span>Add an exercise-specific MP4 to <code>public/videos/exercises/{exercise.asset}.mp4</code>.</span><button onClick={()=>setMode('3d')}>Return to 3D demonstration</button></div>}</div>}
    <div className="asset-note"><Info size={14}/><span>3D uses an animated procedural mannequin until a matching exercise-specific GLB is supplied. Custom MP4 videos can be added as a second demonstration mode.</span></div>
  </div>;
}

export default function ExerciseModal({exercise,onClose,onComplete}){
  const [set,setSet]=useState(1);
  const [done,setDone]=useState([]);
  const timer=useTimer(90);
  const total=Number(exercise.sets.match(/\d+/)?.[0]||3);
  const complete=done.length>=total;
  const formatted=useMemo(()=>`${String(Math.floor(timer.remaining/60)).padStart(2,'0')}:${String(timer.remaining%60).padStart(2,'0')}`,[timer.remaining]);
  const finishSet=()=>{
    if(done.includes(set)) return;
    setDone(v=>[...v,set]);
    timer.reset(90);
    timer.start();
  };
  const nextSet=()=>{
    if(set<total) setSet(v=>v+1);
    else if(complete) onComplete?.();
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="exercise-modal" role="dialog" aria-modal="true" aria-label={`${exercise.name} details`}>
    <header className="modal-header"><div><span className="eyebrow">EXERCISE STUDIO</span><h2>{exercise.name}</h2><p>{exercise.muscles}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X/></button></header>
    <Viewer exercise={exercise}/>
    <div className="modal-grid"><div className="glass-panel"><span className="mini-label">SETS</span><strong>{exercise.sets}</strong></div><div className="glass-panel"><span className="mini-label">TARGET</span><strong>{exercise.target}</strong></div><div className="glass-panel"><span className="mini-label">LEVEL</span><strong>{exercise.level}</strong></div></div>
    <div className="modal-content-grid"><div className="glass-panel"><h3><Activity size={17}/> Form cues</h3><ul>{exercise.cues.map(x=><li key={x}>{x}</li>)}</ul><p className="muted small">Equipment: {exercise.equipment}</p></div><div className="glass-panel timer-panel"><h3><Clock3 size={17}/> Rest timer</h3><div className="timer-display">{formatted}</div><div className="timer-controls"><button onClick={timer.running?timer.pause:timer.start}>{timer.running?<Pause size={16}/>:<Play size={16}/>} {timer.running?'Pause':'Start'}</button><button onClick={()=>timer.reset(90)}><RotateCcw size={16}/> Reset</button></div><div className="timer-controls minor"><button onClick={()=>timer.adjust(-15)}>-15s</button><button onClick={()=>timer.adjust(15)}>+15s</button></div></div></div>
    <div className="set-footer"><div><b>Set {set} of {total}</b><div className="set-dots">{Array.from({length:total},(_,i)=><span className={done.includes(i+1)?'filled':''} key={i}/>)}</div></div><div className="timer-controls"><button className="primary-btn" disabled={done.includes(set)} onClick={finishSet}><CheckCircle2 size={16}/> Complete set</button><button onClick={nextSet} disabled={!done.includes(set)}>{set===total?'Finish exercise':'Next set'}</button></div></div>
    {complete&&<p className="success-message">All sets recorded. Excellent work — move on when you're ready.</p>}
  </section></div>;
}
