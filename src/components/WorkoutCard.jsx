import {Dumbbell,Play,Clock3,ChevronRight} from 'lucide-react';

const genericPush='https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&q=80';
const genericStrength='https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80';
const genericCore='https://images.unsplash.com/photo-1566241142559-40e1e2f3f4e7?w=600&q=80';
const images={
  'push-up':genericPush,'incline-push-up':genericPush,'pike-push-up':genericPush,'close-grip-push-up':genericPush,
  'plank':genericCore,'side-plank':genericCore,'hollow-hold':genericCore,'leg-raise':genericCore,
  'squat':'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&q=80',
  'reverse-lunge':genericStrength,'glute-bridge':genericStrength,'calf-raise':genericStrength,
  'backpack-row':genericStrength,'reverse-snow-angel':genericStrength,'ytw-raise':genericStrength,
  'superman':genericCore,'biceps-curl':genericStrength,'mountain-climber':genericCore,
  'bear-crawl':genericCore,'warm-up':genericStrength,'mobility':genericStrength,
  'sprint':genericStrength,'walk':genericStrength,'cooldown':genericStrength
};

export default function WorkoutCard({plan,week,onSelect,onStart,checked,onToggle}){
  return <article className="workout-card glass-panel">
    <div className="workout-card-head"><div><span className="eyebrow">{plan.day.toUpperCase()} · {plan.category}</span><h2>{plan.title}</h2><p>{plan.focus}</p></div><button className={`complete-toggle ${checked?'checked':''}`} onClick={onToggle} aria-label="Mark workout complete">{checked?'✓':'○'}</button></div>
    <div className="exercise-list">{plan.items.map((item,index)=>{
      const [name,sets,target,muscles='Full body',equipment='Bodyweight',level='Beginner',asset='push-up']=item;
      return <button className="exercise-row" key={`${plan.id}-${index}`} onClick={()=>onSelect({name,sets,target,muscles,equipment,level,asset,cues:getCues(name)})}>
        <div className="exercise-thumb"><img src={images[asset]||genericStrength} alt={`${name} exercise`} loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/><Dumbbell size={18}/></div>
        <div className="exercise-info"><b>{name}</b><span>{target}</span></div><span className="exercise-sets">{sets}</span><ChevronRight size={16}/>
      </button>
    })}</div>
    <div className="workout-card-foot"><span><Clock3 size={14}/> 35–50 min</span><button className="text-button" onClick={onStart}><Play size={14}/> Start workout</button></div>
  </article>;
}

export function getCues(name){
  const n=name.toLowerCase();
  if(n.includes('push-up'))return ['Brace your core and keep a straight line from head to heels.','Lower under control without letting the elbows flare excessively.','Press the floor away and breathe steadily.'];
  if(n.includes('squat'))return ['Keep the whole foot grounded.','Send hips back and bend knees in a comfortable range.','Stand tall without bouncing at the bottom.'];
  if(n.includes('plank')||n.includes('hold'))return ['Keep ribs gently tucked and breathe normally.','Avoid letting the lower back sag.','Stop the hold when position can no longer be maintained.'];
  if(n.includes('row'))return ['Hinge at the hips with a neutral back.','Keep the load secure and pull toward the lower ribs.','Lower slowly; never use an unstable table.'];
  if(n.includes('sprint')||n.includes('acceleration'))return ['Warm up fully before faster running.','Build speed smoothly; do not force an all-out effort.','Walk until breathing and control recover before repeating.'];
  return ['Move slowly and stay in a pain-free range.','Keep your trunk controlled and breathe throughout.','Prioritise clean technique over extra repetitions.'];
}
