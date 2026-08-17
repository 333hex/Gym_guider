// HEX 333 — Gym Assist
// A local keyword/intent engine. No AI API, no network calls.
// It matches the user's text against known patterns and either:
//   (a) answers from the built-in knowledge base,
//   (b) generates a workout from the local exercise data,
//   (c) looks up exercise info/alternatives, or
//   (d) offers a Google Search link for anything outside its local scope.

const ASSIST_KB = [
  { id:'warmup', kws:['warm up','warmup','before workout'],
    a:'A good warm-up runs 5-8 minutes: start with light cardio to raise your heart rate, then do dynamic movements (leg swings, arm circles, bodyweight squats) that mimic what you\u2019re about to train. Finish with 1-2 light warm-up sets of your first exercise before working weight.' },
  { id:'cooldown', kws:['cool down','cooldown','after workout stretch'],
    a:'Cool down with 3-5 minutes of easy movement to bring your heart rate down, then static stretch the muscles you trained, holding each stretch for 20-30 seconds. This isn\u2019t essential for results, but it helps you leave the session feeling better.' },
  { id:'rest_recovery', kws:['rest day','recovery','how much rest','overtraining'],
    a:'Most muscle groups need 48-72 hours before training them hard again. Sleep is where most recovery happens — aim for 7-9 hours. If your performance is dropping across sessions and you feel run down, that\u2019s a signal to add an extra rest day.' },
  { id:'progressive_overload', kws:['progressive overload','get stronger','plateau','not progressing'],
    a:'Progressive overload just means gradually asking your muscles to do more over time — more weight, more reps, more sets, or better form at the same load. Track your numbers (HEX 333\u2019s Previous Performance card does this automatically) and aim to beat last session in some small way.' },
  { id:'frequency', kws:['how often should i train','training frequency','how many days a week'],
    a:'For most goals, training each muscle group 2x per week works well. Beginners often do great on a 3-day full body split; more advanced lifters often move to 4-6 day splits like Upper/Lower or Push/Pull/Legs.' },
  { id:'beginner_guidance', kws:['im new','i am new','just starting','beginner tips','new to gym'],
    a:'Welcome in. Start with full-body sessions 3x a week, focus on learning form on the big compound lifts, and don\u2019t chase heavy weight in week one. Consistency for the first 8-12 weeks matters far more than intensity.' },
  { id:'protein', kws:['protein','how much protein'],
    a:'A common target is roughly 1.6-2.2g of protein per kg of bodyweight per day if you\u2019re training regularly, spread across 3-4 meals. Good sources: chicken, eggs, fish, paneer, Greek yogurt, lentils, tofu, and whey protein.' },
  { id:'carbs', kws:['carbohydrate','carbs','how many carbs'],
    a:'Carbs are your main training fuel. Whole sources like rice, oats, roti, potatoes, and fruit work well around workouts. Fat-loss phases often reduce carbs somewhat; muscle-building phases usually keep them higher to fuel training.' },
  { id:'fats', kws:['healthy fats','dietary fat','how much fat'],
    a:'Fats support hormone health — aim for roughly 20-30% of your daily calories from sources like nuts, seeds, olive oil, ghee, and fatty fish. Don\u2019t cut fat too low, especially long-term.' },
  { id:'calories', kws:['how many calories','calorie deficit','calorie surplus','bulk','cut calories'],
    a:'Fat loss needs a calorie deficit (eating a bit less than you burn); muscle gain needs a small surplus (eating a bit more). A modest 300-500 calorie deficit or surplus per day is a sustainable starting point — track weight trends weekly, not daily.' },
  { id:'hydration', kws:['hydration','how much water','drink water'],
    a:'A common baseline is roughly 30-35ml of water per kg of bodyweight per day, more on hot days or high-sweat sessions. Your urine being pale yellow is a decent practical gauge.' },
  { id:'pre_workout_food', kws:['pre workout food','before gym food','eat before workout'],
    a:'1-2 hours before training, aim for an easily digested carb + a little protein — banana with peanut butter, poha, a small bowl of oats, or toast with eggs. Avoid heavy, high-fat meals right before training.' },
  { id:'post_workout_food', kws:['post workout food','after gym food','eat after workout','what should i eat after gym'],
    a:'Within a couple hours post-workout, pair protein with carbs to kickstart recovery: grilled chicken with rice, a protein shake with a banana, paneer with roti, or eggs with toast all work well.' },
  { id:'muscle_gain_nutrition', kws:['muscle gain nutrition','bulking diet','eat to build muscle'],
    a:'To build muscle, eat in a small calorie surplus with adequate protein (roughly 1.6-2.2g/kg), train with progressive overload, and prioritize sleep. Spread protein across the day rather than one big meal.' },
  { id:'fatloss_nutrition', kws:['fat loss nutrition','cutting diet','lose fat diet'],
    a:'Fat loss comes down to a sustainable calorie deficit with enough protein to protect muscle (1.6-2.2g/kg). Favor whole foods, fiber-rich vegetables, and enough sleep — crash diets usually backfire.' },
  { id:'veg_protein', kws:['vegetarian protein','veg protein sources','plant protein'],
    a:'Solid vegetarian protein sources: paneer, Greek yogurt, dal/lentils, chickpeas, rajma, tofu, edamame, quinoa, and whey or plant protein powder. Combining legumes with grains gives a fuller amino acid profile.' },
  { id:'indian_food', kws:['indian food','indian diet','indian meal'],
    a:'High-protein Indian options: dal + rice/roti, paneer tikka, egg bhurji, sprouts chaat, curd/dahi, chana masala, grilled tandoori chicken or fish, and moong dal chilla — all solid building blocks for most goals.' },
  { id:'high_protein_foods', kws:['high protein foods','protein rich foods'],
    a:'Top picks: chicken breast, eggs, fish, Greek yogurt, paneer, cottage cheese, lentils, chickpeas, tofu, edamame, and whey protein. Aim to include a protein source in every meal.' },
];

const EQUIPMENT_KEYWORDS = {
  'Dumbbell': ['dumbbell','dumbbells'], 'Barbell': ['barbell','barbells'], 'Cable': ['cable','cables'],
  'Machine': ['machine','machines','gym equipment'], 'Kettlebell': ['kettlebell','kettlebells'],
  'Resistance Band': ['band','bands','resistance band'], 'Bodyweight': ['bodyweight','no equipment','home workout','without equipment','no gym'],
  'Bench': ['bench'], 'Pull-up Bar': ['pull up bar','pullup bar','pull-up bar'],
};
const CATEGORY_KEYWORDS = {
  chest:['chest','pecs'], back:['back','lats'], shoulders:['shoulder','delts','deltoid'],
  biceps:['bicep','biceps'], triceps:['tricep','triceps'], forearms:['forearm'],
  quads:['quad','quads','thigh'], hamstrings:['hamstring'], glutes:['glute','glutes','butt'],
  calves:['calf','calves'], abs:['ab ','abs','core','six pack','six-pack'], cardio:['cardio','hiit','fat burn','fat-burning'],
  fullbody:['full body','fullbody','total body'],
};
const GOAL_KEYWORDS = {
  muscle:['muscle gain','build muscle','bulk','hypertrophy','mass'], fatloss:['fat loss','lose fat','weight loss','lean out','cutting'],
  strength:['strength','get stronger','powerlifting'], endurance:['endurance','stamina'], fitness:['general fitness','overall fitness'],
};

function extractDuration(text){
  const m = text.match(/(\d{1,3})\s*(?:min|minute|minutes)/);
  return m ? parseInt(m[1],10) : null;
}
function extractEquipment(text){
  for (const key in EQUIPMENT_KEYWORDS){
    if (EQUIPMENT_KEYWORDS[key].some(k=>text.includes(k))) return key;
  }
  return null;
}
function extractCategory(text){
  for (const key in CATEGORY_KEYWORDS){
    if (CATEGORY_KEYWORDS[key].some(k=>text.includes(k))) return key;
  }
  return null;
}
function extractGoal(text){
  for (const key in GOAL_KEYWORDS){
    if (GOAL_KEYWORDS[key].some(k=>text.includes(k))) return key;
  }
  return null;
}
function findExerciseMention(text){
  // fast path: exact substring match on the full exercise name
  let best = null, bestLen = 0;
  EXERCISES.forEach(e=>{
    const n = e.name.toLowerCase();
    if (text.includes(n) && n.length > bestLen){ best = e; bestLen = n.length; }
  });
  if (best) return best;
  // fuzzy path: word-overlap match, so "barbell squat" still finds "Barbell Back Squat"
  const textWords = new Set(text.split(/[^a-z0-9]+/).filter(Boolean));
  let bestScore = 0, bestFuzzy = null;
  EXERCISES.forEach(e=>{
    const nameWords = e.name.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const matched = nameWords.filter(w=>textWords.has(w));
    const ratio = matched.length / nameWords.length;
    if (ratio >= 0.66 && matched.length > bestScore){ bestScore = matched.length; bestFuzzy = e; }
  });
  return bestFuzzy;
}
function matchKB(text){
  let best=null, bestScore=0;
  ASSIST_KB.forEach(entry=>{
    entry.kws.forEach(kw=>{
      if (text.includes(kw) && kw.length > bestScore){ best = entry; bestScore = kw.length; }
    });
  });
  return best;
}

const SAFETY_TERMS = ['injur','pain','hurt','tore','torn','sprain','fracture','medication','medicine','disease','disorder','diagnos'];

function needsSafetyNote(text){
  return SAFETY_TERMS.some(t=>text.includes(t));
}

// Main entry point. ctx = { equipment, goal } persisted session hints.
function gymAssistRespond(rawText, ctx){
  const text = rawText.toLowerCase().trim();
  ctx = ctx || {};

  if (!text) return { type:'text', text:'Ask me about a workout, an exercise, or nutrition — or tap one of the suggestions below.' };

  // 1) Exercise alternative request
  if (text.includes('alternative') || text.includes('instead of') || text.includes('substitute')){
    const ex = findExerciseMention(text);
    if (ex && ex.alternativeIds.length){
      const alts = ex.alternativeIds.map(id=>EX_BY_ID[id]).filter(Boolean);
      return { type:'alternatives', text:`Alternatives for ${ex.name}:`, exercise:ex, alternatives:alts };
    }
    if (ex){
      return { type:'text', text:`I don\u2019t have alternatives logged for ${ex.name} yet — try the Exercises tab to browse similar movements.` };
    }
  }

  // 2) "What muscles does X work" / exercise info
  if (text.includes('muscle') || text.includes('what does') || (text.includes('work') && !text.includes('workout'))){
    const ex = findExerciseMention(text);
    if (ex){
      const sec = ex.secondaryMuscles.length ? `\n\nSecondary muscles:\n${ex.secondaryMuscles.map(s=>'\u2022 '+s).join('\n')}` : '';
      return { type:'exercise_info', text:`${ex.name} primarily trains the ${ex.primaryMuscle}.${sec}\n\nIt's a ${ex.movementType} movement using ${ex.equipment.toLowerCase()}.`, exercise:ex };
    }
  }

  // 3) Direct exercise name mention (e.g. "bench press" alone) → show info
  const directEx = findExerciseMention(text);
  if (directEx && text.length < directEx.name.length + 20 && !text.includes('workout') && !text.includes('routine')){
    return { type:'exercise_info', text:`${directEx.name} — ${directEx.category} \u00b7 ${directEx.equipment} \u00b7 ${directEx.difficulty}.\nPrimary: ${directEx.primaryMuscle}.`, exercise:directEx };
  }

  // 3.5) "Show me chest exercises" / "best exercise for upper chest" — list
  // straight from the local exercise database rather than a full workout.
  if ((text.includes('exercise') || text.includes('exercises')) && !text.includes('workout') && !text.includes('routine')){
    const category = extractCategory(text);
    if (category){
      const list = EXERCISES.filter(e=>e.category===category).slice(0,6);
      if (list.length) return { type:'exercise_list', text:`Here are some ${CATEGORY_META[category].label.toLowerCase()} exercises:`, list };
    }
  }

  // 4) Safety-flagged queries pre-empt workout generation — don't recommend
  // exercises for something the person describes as painful or injured.
  if (needsSafetyNote(text) && !matchKB(text)){
    return { type:'text', text:'I can\u2019t give medical advice or diagnose pain or injuries. For anything involving pain, an injury, or a medical condition, please check with a doctor or physiotherapist. I\u2019m happy to help with general workout or nutrition questions in the meantime.' };
  }

  // 5) Workout generation
  if (text.includes('workout') || text.includes('routine') || text.includes('session') || text.includes('exercises for')){
    const duration = extractDuration(text);
    const equipment = extractEquipment(text) || ctx.equipment;
    const category = extractCategory(text);
    const goal = extractGoal(text) || ctx.goal;

    let categories = category ? [category] : null;
    if (!categories && goal){
      const g = PROGRAMS.find(p=>p.goal===goal);
      categories = g ? g.focus : null;
    }
    if (!categories) categories = ['chest','back','quads','shoulders','abs'];

    const count = duration ? Math.max(3, Math.min(9, Math.round(duration/6))) : 6;
    const pickOpts = { categories, count };
    if (equipment) pickOpts.equipment = equipment;
    let ids = pickExercises(pickOpts);
    if (ids.length < 3 && equipment){ // relax equipment filter if too few results
      delete pickOpts.equipment;
      ids = pickExercises(pickOpts);
    }
    if (!ids.length){
      return { type:'text', text:'I couldn\u2019t build a workout from those filters — try naming a muscle group like chest, back, or legs.' };
    }
    const exObjs = ids.map(id=>EX_BY_ID[id]);
    const label = [duration ? `${duration} MIN` : null, category ? CATEGORY_META[category].label.toUpperCase() : (goal ? GOAL_META[goal].label.toUpperCase() : 'CUSTOM')].filter(Boolean).join(' ');
    return {
      type:'workout', text:`Here\u2019s a ${label.toLowerCase()} workout:`,
      generatedWorkout:{ name:label, exercises:exObjs, minutes: duration || Math.round(exObjs.length*5.5) },
    };
  }

  // 6) Knowledge base match
  const kb = matchKB(text);
  if (kb){
    let a = kb.a;
    if (needsSafetyNote(text)) a += '\n\nThis is general information, not medical advice — if it involves pain, an injury, or a health condition, please check with a doctor or physiotherapist.';
    return { type:'text', text:a };
  }

  // 7) Equipment-only statement ("I only have dumbbells") — remember it for
  // this session and ask what's next. Checked late so it never shadows a
  // more specific request that happens to mention equipment in passing.
  const eqOnly = extractEquipment(text);
  const looksLikeJustEquipment = eqOnly && text.split(' ').length <= 6 && !extractCategory(text);
  if (looksLikeJustEquipment){
    ctx.equipment = eqOnly;
    return { type:'text', text:`Got it — I\u2019ll use ${eqOnly.toLowerCase()} exercises for you. What would you like to train?`, ctx };
  }

  // 8) Fallback → offer Google Search
  return { type:'fallback', text:'I don\u2019t have that in my local knowledge yet. Want me to search Google for it?', query: rawText };
}

const ASSIST_SUGGESTIONS = [
  { icon:'chest', q:'Give me a chest workout' },
  { icon:'triceps', q:'Best exercise for upper chest?' },
  { icon:'legs', q:'Alternative to squats?' },
  { icon:'protein', q:'What should I eat after gym?' },
  { icon:'apple', q:'High protein foods?' },
  { icon:'clock', q:'Give me a 30 minute workout' },
  { icon:'dumbbell_eq', q:'I only have dumbbells' },
  { icon:'flame', q:'Workout for fat loss' },
  { icon:'biceps', q:'Workout for muscle gain' },
];
