// HEX 333 — workout library. Workouts are built from the local exercise
// database using simple, deterministic filters (category / equipment /
// difficulty / keyword), so the whole library stays 100% local & static.

function pickExercises(opts){
  let pool = EXERCISES.filter(e=>{
    if (opts.categories && !opts.categories.includes(e.category)) return false;
    if (opts.equipment && e.equipment!==opts.equipment) return false;
    if (opts.equipmentIn && !opts.equipmentIn.includes(e.equipment)) return false;
    if (opts.difficulty && e.difficulty!==opts.difficulty) return false;
    if (opts.keyword && !(e.name.toLowerCase().includes(opts.keyword) || e.primaryMuscle.toLowerCase().includes(opts.keyword))) return false;
    if (opts.exclude && opts.exclude.includes(e.equipment)) return false;
    return true;
  });
  if (opts.sortMoveType){
    const order = opts.sortMoveType;
    pool = pool.slice().sort((a,b)=> order.indexOf(a.movementType)-order.indexOf(b.movementType));
  }
  return pool.slice(0, opts.count || 6).map(e=>e.id);
}

let _wid = 1;
function orderWorkoutExercises(exObjs){
  const phase = {
    fullbody: 10, press: 20, squat: 20, hinge: 20, row: 20, pulldown: 20, pull: 20,
    fly: 30, curl: 30, extension: 30, raise: 30, carry: 30,
    core: 40, cardio: 50
  };
  return exObjs.slice().sort((a,b)=>{
    const pa=phase[a.movementType] ?? 30;
    const pb=phase[b.movementType] ?? 30;
    if(pa!==pb) return pa-pb;
    return a.name.localeCompare(b.name);
  });
}

function makeWorkout(def){
  const rawIds = def.exerciseIds || pickExercises(def.pick);
  const rawObjs = rawIds.map(id=>EX_BY_ID[id]).filter(Boolean);
  const exObjs = orderWorkoutExercises(rawObjs);
  const exIds = exObjs.map(e=>e.id);
  const estMinutes = def.minutes || Math.max(15, Math.round(exObjs.length * 5.5));
  return {
    id: 'wk' + String(_wid++).padStart(3,'0'),
    name: def.name,
    category: def.category,
    tags: def.tags || [],
    difficulty: def.difficulty || 'Intermediate',
    equipment: def.equipment || 'Mixed',
    exerciseIds: exIds,
    exerciseCount: exObjs.length,
    minutes: estMinutes,
    warmupMinutes: def.warmupMinutes ?? (def.category==='cardio' ? 3 : 5),
    cooldownMinutes: def.cooldownMinutes ?? 3,
    restDefault: def.restDefault ?? 60,
    phases: [...new Set(exObjs.map(e=>phaseLabel(e.movementType)))],
    description: def.description || `A focused ${def.category} session built from ${exObjs.length} exercises.`
  };
}

function phaseLabel(move){
  if(['fullbody','press','squat','hinge','row','pulldown','pull'].includes(move)) return 'PRIMARY';
  if(['fly','curl','extension','raise','carry'].includes(move)) return 'ISOLATION';
  if(move==='core') return 'CORE';
  if(move==='cardio') return 'FINISHER';
  return 'ACCESSORY';
}

const WORKOUT_DEFS = [
  // ---- CHEST ----
  {name:'Beginner Chest', category:'chest', difficulty:'Beginner', pick:{categories:['chest'], difficulty:'Beginner', count:5}},
  {name:'Chest Strength', category:'chest', difficulty:'Advanced', pick:{categories:['chest'], sortMoveType:['press','fly'], count:5}, minutes:50},
  {name:'Chest Hypertrophy', category:'chest', difficulty:'Intermediate', pick:{categories:['chest'], count:7}},
  {name:'Upper Chest Focus', category:'chest', difficulty:'Intermediate', pick:{categories:['chest'], keyword:'upper', count:4}},
  {name:'Dumbbell Chest', category:'chest', difficulty:'Beginner', pick:{categories:['chest'], equipment:'Dumbbell', count:5}},
  {name:'Barbell Chest', category:'chest', difficulty:'Intermediate', pick:{categories:['chest'], equipment:'Barbell', count:3}},
  {name:'Chest + Triceps', category:'chest', difficulty:'Intermediate', pick:{categories:['chest','triceps'], count:8}},
  {name:'Push Day', category:'chest', difficulty:'Intermediate', pick:{categories:['chest','shoulders','triceps'], count:8}},
  {name:'15-Min Chest', category:'chest', difficulty:'Beginner', pick:{categories:['chest'], count:3}, minutes:15},
  {name:'No-Equipment Chest', category:'chest', difficulty:'Beginner', pick:{categories:['chest'], equipment:'Bodyweight', count:4}},

  // ---- BACK ----
  {name:'Beginner Back', category:'back', difficulty:'Beginner', pick:{categories:['back'], difficulty:'Beginner', count:5}},
  {name:'Back Strength', category:'back', difficulty:'Advanced', pick:{categories:['back'], count:5}, minutes:55},
  {name:'Back Hypertrophy', category:'back', difficulty:'Intermediate', pick:{categories:['back'], count:7}},
  {name:'Lat Focus', category:'back', difficulty:'Intermediate', pick:{categories:['back'], keyword:'lat', count:4}},
  {name:'Dumbbell Back', category:'back', difficulty:'Beginner', pick:{categories:['back'], equipment:'Dumbbell', count:4}},
  {name:'Back + Biceps', category:'back', difficulty:'Intermediate', pick:{categories:['back','biceps'], count:8}},
  {name:'Pull Day', category:'back', difficulty:'Intermediate', pick:{categories:['back','biceps'], count:8}},
  {name:'20-Min Back', category:'back', difficulty:'Beginner', pick:{categories:['back'], count:4}, minutes:20},

  // ---- SHOULDERS ----
  {name:'Beginner Shoulders', category:'shoulders', difficulty:'Beginner', pick:{categories:['shoulders'], difficulty:'Beginner', count:5}},
  {name:'Shoulder Strength', category:'shoulders', difficulty:'Advanced', pick:{categories:['shoulders'], count:4}, minutes:45},
  {name:'Shoulder Hypertrophy', category:'shoulders', difficulty:'Intermediate', pick:{categories:['shoulders'], count:7}},
  {name:'Full Shoulders', category:'shoulders', difficulty:'Intermediate', pick:{categories:['shoulders'], count:6}},
  {name:'Dumbbell Shoulders', category:'shoulders', difficulty:'Beginner', pick:{categories:['shoulders'], equipment:'Dumbbell', count:5}},
  {name:'Shoulder + Arms', category:'shoulders', difficulty:'Intermediate', pick:{categories:['shoulders','biceps','triceps'], count:8}},
  {name:'20-Min Shoulders', category:'shoulders', difficulty:'Beginner', pick:{categories:['shoulders'], count:4}, minutes:20},

  // ---- BICEPS ----
  {name:'Beginner Biceps', category:'biceps', difficulty:'Beginner', pick:{categories:['biceps'], difficulty:'Beginner', count:4}},
  {name:'Biceps Mass', category:'biceps', difficulty:'Intermediate', pick:{categories:['biceps'], count:6}},
  {name:'Dumbbell Biceps', category:'biceps', difficulty:'Beginner', pick:{categories:['biceps'], equipment:'Dumbbell', count:4}},
  {name:'Biceps Finisher', category:'biceps', difficulty:'Intermediate', pick:{categories:['biceps'], count:3}, minutes:12},

  // ---- TRICEPS ----
  {name:'Beginner Triceps', category:'triceps', difficulty:'Beginner', pick:{categories:['triceps'], difficulty:'Beginner', count:4}},
  {name:'Triceps Mass', category:'triceps', difficulty:'Intermediate', pick:{categories:['triceps'], count:6}},
  {name:'Dumbbell Triceps', category:'triceps', difficulty:'Beginner', pick:{categories:['triceps'], equipment:'Dumbbell', count:3}},
  {name:'Triceps Finisher', category:'triceps', difficulty:'Intermediate', pick:{categories:['triceps'], count:3}, minutes:12},

  // ---- ARMS ----
  {name:'Arms Day', category:'arms', difficulty:'Intermediate', pick:{categories:['biceps','triceps','forearms'], count:8}},
  {name:'Biceps + Triceps', category:'arms', difficulty:'Intermediate', pick:{categories:['biceps','triceps'], count:7}},
  {name:'20-Min Arms', category:'arms', difficulty:'Beginner', pick:{categories:['biceps','triceps'], count:4}, minutes:20},

  // ---- LEGS ----
  {name:'Beginner Legs', category:'legs', difficulty:'Beginner', pick:{categories:['quads','hamstrings','glutes','calves'], difficulty:'Beginner', count:5}},
  {name:'Leg Strength', category:'legs', difficulty:'Advanced', pick:{categories:['quads','hamstrings','glutes'], count:5}, minutes:60},
  {name:'Leg Hypertrophy', category:'legs', difficulty:'Intermediate', pick:{categories:['quads','hamstrings','glutes','calves'], count:9}},
  {name:'Quad Focus', category:'legs', difficulty:'Intermediate', pick:{categories:['quads'], count:5}},
  {name:'Hamstring Focus', category:'legs', difficulty:'Intermediate', pick:{categories:['hamstrings'], count:5}},
  {name:'Glute Focus', category:'legs', difficulty:'Intermediate', pick:{categories:['glutes'], count:5}},
  {name:'Dumbbell Legs', category:'legs', difficulty:'Beginner', pick:{categories:['quads','hamstrings','glutes'], equipment:'Dumbbell', count:5}},
  {name:'Squat Day', category:'legs', difficulty:'Intermediate', pick:{categories:['quads','glutes'], keyword:'squat', count:4}},
  {name:'Leg Day', category:'legs', difficulty:'Intermediate', pick:{categories:['quads','hamstrings','glutes','calves'], count:8}},
  {name:'No-Equipment Legs', category:'legs', difficulty:'Beginner', pick:{categories:['quads','hamstrings','glutes','calves'], equipment:'Bodyweight', count:5}},

  // ---- CORE ----
  {name:'Beginner Abs', category:'core', difficulty:'Beginner', pick:{categories:['abs','core'], difficulty:'Beginner', count:5}},
  {name:'Six-Pack Workout', category:'core', difficulty:'Intermediate', pick:{categories:['abs','core'], count:7}},
  {name:'Core Strength', category:'core', difficulty:'Intermediate', pick:{categories:['core'], count:5}},
  {name:'Lower Abs', category:'core', difficulty:'Intermediate', pick:{categories:['abs'], keyword:'lower', count:3}},
  {name:'Oblique Workout', category:'core', difficulty:'Beginner', pick:{categories:['abs','core'], keyword:'oblique', count:3}},
  {name:'10-Min Abs', category:'core', difficulty:'Beginner', pick:{categories:['abs'], count:4}, minutes:10},
  {name:'No-Equipment Abs', category:'core', difficulty:'Beginner', pick:{categories:['abs','core'], equipment:'Bodyweight', count:6}},

  // ---- CARDIO ----
  {name:'Beginner Cardio', category:'cardio', difficulty:'Beginner', pick:{categories:['cardio'], difficulty:'Beginner', count:3}, minutes:20},
  {name:'HIIT', category:'cardio', difficulty:'Advanced', pick:{categories:['cardio'], count:5}, minutes:25},
  {name:'Fat-Burning Circuit', category:'cardio', difficulty:'Intermediate', pick:{categories:['cardio','abs'], count:6}, minutes:30},
  {name:'Jump Rope Session', category:'cardio', difficulty:'Beginner', pick:{categories:['cardio'], keyword:'jump', count:1}, minutes:15},
  {name:'10-Min Cardio', category:'cardio', difficulty:'Beginner', pick:{categories:['cardio'], count:2}, minutes:10},
  {name:'30-Min Cardio', category:'cardio', difficulty:'Intermediate', pick:{categories:['cardio'], count:4}, minutes:30},

  // ---- HOME / NO-EQUIPMENT ----
  {name:'No-Equipment Full Body', category:'home', difficulty:'Beginner', pick:{categories:['chest','back','quads','abs'], equipment:'Bodyweight', count:6}},
  {name:'Dumbbell Full Body', category:'home', difficulty:'Beginner', pick:{categories:['chest','back','quads','shoulders'], equipment:'Dumbbell', count:6}},
  {name:'Resistance Band Full Body', category:'home', difficulty:'Beginner', pick:{categories:['back','shoulders','glutes'], count:5}},

  // ---- QUICK ----
  {name:'10-Min Full Body', category:'quick', difficulty:'Beginner', pick:{categories:['chest','back','quads','abs'], count:4}, minutes:10},
  {name:'30-Min Full Body', category:'quick', difficulty:'Intermediate', pick:{categories:['chest','back','quads','shoulders','abs'], count:8}, minutes:30},
  {name:'45-Min Full Body', category:'quick', difficulty:'Intermediate', pick:{categories:['chest','back','quads','hamstrings','shoulders','abs'], count:10}, minutes:45},

  // ---- STRUCTURED PROGRAM SESSIONS ----
  {name:'Push Power', category:'push', difficulty:'Advanced', tags:['strength','chest','shoulders','triceps'], pick:{categories:['chest','shoulders','triceps'], count:9}, minutes:55},
  {name:'Pull Power', category:'pull', difficulty:'Advanced', tags:['strength','back','biceps'], pick:{categories:['back','biceps'], count:9}, minutes:55},
  {name:'Leg Power', category:'legs', difficulty:'Advanced', tags:['strength','quads','hamstrings','glutes'], pick:{categories:['quads','hamstrings','glutes','calves'], count:9}, minutes:60},
  {name:'Upper Hypertrophy', category:'upper', difficulty:'Intermediate', tags:['hypertrophy','upper'], pick:{categories:['chest','back','shoulders','biceps','triceps'], count:10}, minutes:55},
  {name:'Lower Hypertrophy', category:'lower', difficulty:'Intermediate', tags:['hypertrophy','lower'], pick:{categories:['quads','hamstrings','glutes','calves'], count:10}, minutes:55},
  {name:'Dumbbell Push', category:'push', difficulty:'Beginner', tags:['dumbbell','home'], pick:{categories:['chest','shoulders','triceps'], equipment:'Dumbbell', count:8}, minutes:40},
  {name:'Dumbbell Pull', category:'pull', difficulty:'Beginner', tags:['dumbbell','home'], pick:{categories:['back','biceps'], equipment:'Dumbbell', count:7}, minutes:35},
  {name:'Dumbbell Lower Body', category:'legs', difficulty:'Beginner', tags:['dumbbell','legs'], pick:{categories:['quads','hamstrings','glutes'], equipment:'Dumbbell', count:8}, minutes:40},
  {name:'Core Stability', category:'core', difficulty:'Beginner', tags:['core','stability'], pick:{categories:['abs','core'], count:7}, minutes:20},
  {name:'Core + Cardio', category:'cardio', difficulty:'Intermediate', tags:['core','cardio'], pick:{categories:['abs','core','cardio'], count:8}, minutes:30},
  {name:'Home Full Body HIIT', category:'home', difficulty:'Intermediate', tags:['home','hiit'], pick:{categories:['fullbody','cardio','abs'], equipmentIn:['Bodyweight'], count:8}, minutes:25},
  {name:'Beginner Full Body A', category:'fullbody', difficulty:'Beginner', tags:['beginner','fullbody'], pick:{categories:['fullbody','chest','back','quads','abs'], difficulty:'Beginner', count:7}, minutes:35},
  {name:'Beginner Full Body B', category:'fullbody', difficulty:'Beginner', tags:['beginner','fullbody'], pick:{categories:['fullbody','shoulders','glutes','back','abs'], difficulty:'Beginner', count:7}, minutes:35},
  {name:'Strength + Core', category:'strength', difficulty:'Intermediate', tags:['strength','core'], pick:{categories:['chest','back','quads','core'], count:8}, minutes:50},
  {name:'Chest Pump', category:'chest', difficulty:'Intermediate', tags:['hypertrophy','chest','pump'], pick:{categories:['chest'], count:8}, minutes:40},
  {name:'Back Pump', category:'back', difficulty:'Intermediate', tags:['hypertrophy','back','pump'], pick:{categories:['back'], count:8}, minutes:40},
  {name:'Shoulder Pump', category:'shoulders', difficulty:'Intermediate', tags:['hypertrophy','shoulders','pump'], pick:{categories:['shoulders'], count:8}, minutes:35},
  {name:'Arm Pump', category:'arms', difficulty:'Intermediate', tags:['hypertrophy','arms','pump'], pick:{categories:['biceps','triceps','forearms'], count:8}, minutes:35},
  {name:'Glute + Hamstring', category:'legs', difficulty:'Intermediate', tags:['glutes','hamstrings'], pick:{categories:['glutes','hamstrings'], count:8}, minutes:45},
  {name:'Quad + Calf', category:'legs', difficulty:'Intermediate', tags:['quads','calves'], pick:{categories:['quads','calves'], count:7}, minutes:40},
  {name:'Travel Bodyweight', category:'home', difficulty:'Beginner', tags:['travel','bodyweight'], pick:{categories:['chest','quads','glutes','abs','fullbody'], equipment:'Bodyweight', count:8}, minutes:30},
  {name:'15-Min Express Full Body', category:'quick', difficulty:'Beginner', tags:['quick','fullbody'], pick:{categories:['fullbody','chest','quads','abs'], count:5}, minutes:15},
  {name:'25-Min Express Upper', category:'quick', difficulty:'Intermediate', tags:['quick','upper'], pick:{categories:['chest','back','shoulders','arms'], count:7}, minutes:25},
  {name:'40-Min Express Lower', category:'quick', difficulty:'Intermediate', tags:['quick','lower'], pick:{categories:['quads','hamstrings','glutes','calves'], count:8}, minutes:40},
  {name:'Conditioning Circuit', category:'cardio', difficulty:'Advanced', tags:['conditioning','cardio'], pick:{categories:['cardio','fullbody'], count:8}, minutes:35},
];

const WORKOUTS = WORKOUT_DEFS.map(makeWorkout);
const WK_BY_ID = Object.fromEntries(WORKOUTS.map(w=>[w.id,w]));

const WORKOUT_CATEGORY_LIST = [
  {key:'chest', label:'Chest', icon:'chest', desc:'Pecs, Incline & Push Strength'},
  {key:'back', label:'Back', icon:'back_m', desc:'Lats, Upper Back & Thickness'},
  {key:'legs', label:'Legs', icon:'legs', desc:'Quads, Hamstrings & Glutes'},
  {key:'shoulders', label:'Shoulders', icon:'shoulders', desc:'Delts, Presses & Raises'},
  {key:'arms', label:'Arms', icon:'arms', desc:'Biceps, Triceps & Forearms'},
  {key:'core', label:'Core & Abs', icon:'core', desc:'Abs, Obliques & Deep Core'},
  {key:'cardio', label:'Cardio & HIIT', icon:'cardio', desc:'Conditioning & Fat Burn'},
  {key:'fullbody', label:'Full Body', icon:'fullbody', desc:'Total Body & Express Workouts'},
];

function workoutsByCategory(cat){ return workoutsByCategoryFlexible(cat); }

function workoutsByCategoryFlexible(cat){
  const c = (cat || '').toLowerCase().trim();
  if (!c || c === 'all') return WORKOUTS;

  return WORKOUTS.filter(w => {
    const wCat = (w.category || '').toLowerCase();
    const wName = (w.name || '').toLowerCase();
    const wTags = (w.tags || []).map(t => t.toLowerCase());

    // Exact category match
    if (wCat === c) return true;

    // Direct tag match
    if (wTags.includes(c)) return true;

    // Specific category logic
    if (c === 'chest') {
      if (wCat === 'chest' || wCat === 'push' || wName.includes('chest') || wTags.includes('chest')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ex.category === 'chest'; })) return true;
    }
    if (c === 'back') {
      if (wCat === 'back' || wCat === 'pull' || wName.includes('back') || wName.includes('lat') || wTags.includes('back')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ex.category === 'back'; })) return true;
    }
    if (c === 'legs') {
      if (['legs','quads','hamstrings','glutes','calves','lower'].includes(wCat) || wName.includes('leg') || wName.includes('squat') || wTags.includes('legs')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ['quads','hamstrings','glutes','calves'].includes(ex.category); })) return true;
    }
    if (c === 'shoulders') {
      if (wCat === 'shoulders' || wName.includes('shoulder') || wTags.includes('shoulders')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ex.category === 'shoulders'; })) return true;
    }
    if (c === 'arms') {
      if (['arms','biceps','triceps','forearms'].includes(wCat) || wName.includes('arm') || wName.includes('bicep') || wName.includes('tricep') || wTags.includes('arms')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ['biceps','triceps','forearms'].includes(ex.category); })) return true;
    }
    if (c === 'core') {
      if (['core','abs'].includes(wCat) || wName.includes('abs') || wName.includes('core') || wName.includes('six-pack') || wName.includes('oblique') || wTags.includes('core')) return true;
      if (w.exerciseIds && w.exerciseIds.some(id => { const ex = EX_BY_ID[id]; return ex && ['core','abs'].includes(ex.category); })) return true;
    }
    if (c === 'cardio') {
      if (['cardio','hiit','conditioning'].includes(wCat) || wName.includes('cardio') || wName.includes('hiit') || wName.includes('circuit') || wTags.includes('cardio')) return true;
    }
    if (c === 'fullbody') {
      if (['fullbody','home','quick','upper','lower','push','pull','strength'].includes(wCat) || wName.includes('full body') || wTags.includes('fullbody')) return true;
    }

    return false;
  });
}

function searchWorkouts(query){
  const q=(query||'').trim().toLowerCase();
  if (!q) return WORKOUTS;
  return WORKOUTS.filter(w=>w.name.toLowerCase().includes(q) || w.category.toLowerCase().includes(q) || (w.tags && w.tags.some(t=>t.toLowerCase().includes(q))));
}
