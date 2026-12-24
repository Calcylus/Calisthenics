export const plans = [
  { id:'monday', day:'Monday', title:'Push strength', focus:'Chest, shoulders and triceps', category:'Strength', items:[
    ['Push-ups','3 sets','6–10 reps; use incline push-ups if needed','chest, triceps, shoulders','bodyweight','Beginner','push-up'],
    ['Incline push-ups','2 sets','10–12 reps','chest, triceps, shoulders','stable counter or wall','Beginner','incline-push-up'],
    ['Pike push-ups','2 sets','5–8 reps; shorten range if needed','shoulders, triceps','bodyweight','Beginner','pike-push-up'],
    ['Close-grip push-ups','2 sets','5–8 reps; use knees or incline if needed','triceps, chest','bodyweight','Beginner','close-grip-push-up'],
    ['Plank','2 sets','20–30 seconds','core, shoulders','bodyweight','Beginner','plank']
  ]},
  { id:'tuesday', day:'Tuesday', title:'Legs & core', focus:'Leg strength and trunk control', category:'Strength', items:[
    ['Bodyweight squats','3 sets','12–15 reps','quadriceps, glutes, core','bodyweight','Beginner','squat'],
    ['Reverse lunges','3 sets','8–10 each leg','quadriceps, glutes','bodyweight','Beginner','reverse-lunge'],
    ['Glute bridges','3 sets','12–15 reps','glutes, hamstrings','bodyweight','Beginner','glute-bridge'],
    ['Calf raises','3 sets','15–20 reps','calves','stable floor or step','Beginner','calf-raise'],
    ['Lying leg raises','2 sets','8–10 reps; bend knees if needed','abdominals, hip flexors','bodyweight','Beginner','leg-raise'],
    ['Side plank','2 sets','15–20 seconds each side','obliques, core','bodyweight','Beginner','side-plank']
  ]},
  { id:'thursday', day:'Thursday', title:'Pull & back', focus:'Back and biceps — pulling strength needs equipment for best results', category:'Strength', items:[
    ['Backpack bent-over rows','3 sets','10–12 reps; secure backpack, controlled movement','back, biceps','securely packed backpack','Beginner','backpack-row'],
    ['Reverse snow angels','3 sets','10–12 reps','upper back, rear shoulders','bodyweight','Beginner','reverse-snow-angel'],
    ['Prone Y-T-W raises','2 sets','6–8 each position','upper back, shoulders','bodyweight','Beginner','ytw-raise'],
    ['Superman hold','2 sets','15–20 seconds','back extensors, glutes','bodyweight','Beginner','superman'],
    ['Self-resisted biceps curls','2 sets','10 each arm','biceps','opposite hand provides resistance','Beginner','biceps-curl']
  ]},
  { id:'friday', day:'Friday', title:'Full-body athletic', focus:'Coordination, conditioning and whole-body strength', category:'Strength', items:[
    ['Push-ups','3 sets','6–10 reps','chest, triceps, shoulders','bodyweight','Beginner','push-up'],
    ['Bodyweight squats','3 sets','12–15 reps','quadriceps, glutes, core','bodyweight','Beginner','squat'],
    ['Mountain climbers','2 sets','20 total','core, shoulders, hip flexors','bodyweight','Beginner','mountain-climber'],
    ['Bear crawl','2 sets','15–20 seconds','shoulders, core, legs','clear floor space','Beginner','bear-crawl'],
    ['Hollow-body hold','2 sets','15–20 seconds; tuck knees if needed','abdominals, core','bodyweight','Beginner','hollow-hold']
  ]}
];

export const sprintPlan = {
  id:'wednesday-sprint', day:'Wednesday', title:'Sprint conditioning', focus:'Optional, controlled acceleration and recovery', category:'Conditioning',
  items:[
    ['Easy warm-up','1 round','5 minutes brisk walk or easy jog','whole body','clear, even surface','Beginner','warm-up'],
    ['Dynamic mobility','1 round','5 minutes: leg swings, ankle mobility, marching','hips, legs','bodyweight','Beginner','mobility'],
    ['Controlled acceleration','3 rounds','6–8 seconds at a controlled effort; not all-out','legs, glutes, cardiovascular system','safe flat running surface','Beginner','sprint'],
    ['Walking recovery','3 rounds','90–120 seconds between accelerations','recovery','safe flat running surface','Beginner','walk'],
    ['Cool-down walk','1 round','5 minutes easy walking','whole body','safe walking surface','Beginner','cooldown']
  ]
};

export const phases = [
  {name:'Foundation', range:'Weeks 1–4', description:'Learn good technique and leave 2–3 good reps in reserve. Do not train to failure.'},
  {name:'Strength', range:'Weeks 5–8', description:'Add 1–2 reps per set where you can keep clean form. Add a set only to one or two exercises if recovery is good.'},
  {name:'Progress', range:'Weeks 9–10', description:'Use slower repetitions or a securely loaded backpack only when the current movement is controlled. Keep reps smooth; no rushing.'},
  {name:'Consolidate', range:'Weeks 11–12', description:'Compare strength and technique. Keep the hardest variation you can perform cleanly; do not force a new progression.'}
];

export const getPhase = week => week <= 4 ? phases[0] : week <= 8 ? phases[1] : week <= 10 ? phases[2] : phases[3];
export const getPrescription = (item, week) => {
  const [name, sets, target] = item;
  if (week <= 4) return {sets, target};
  if (week <= 8) return {sets, target: target.replace(/(\d+)–(\d+)/, (_,a,b) => `${Number(a)+1}–${Number(b)+2}`)};
  if (week <= 10) return {sets, target: target + ' · slower tempo or a harder variation only if form is solid'};
  return {sets, target: target + ' · consolidate clean technique and compare performance'};
};
