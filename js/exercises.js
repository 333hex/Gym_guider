// HEX 333 — local exercise database (no external API).
// Each raw entry is expanded with template-driven instructions/tips/mistakes
// keyed by movementType, so every exercise gets real, useful guidance.

const MOVE_TEMPLATES = {
  press: {
    instructions: [
      'Set up with your target muscle under tension and a stable base — feet planted or back braced.',
      'Grip the implement slightly wider than shoulder width and unrack or lift into the starting position.',
      'Lower under control until you feel a stretch in the target muscle, keeping your joints stacked.',
      'Press back up to the start, exhaling as you drive through, without locking out aggressively.',
      'Reset your brace between reps and keep the movement path consistent set to set.',
    ],
    tips: ['Keep your shoulder blades pulled back and down through the whole set.', 'Control the eccentric — a slow lower builds more muscle than a slow press.', 'Stop the set 1-2 reps before your form breaks down.'],
    mistakes: ['Flaring the elbows too wide and stressing the shoulder joint.', 'Bouncing the weight at the bottom instead of controlling it.', 'Arching the lower back excessively to move more weight.'],
  },
  fly: {
    instructions: [
      'Set the implement or cables so resistance is aligned with the target muscle at the start.',
      'Start with a slight bend in the elbows and arms open wide, feeling a deep stretch.',
      'Sweep the arms together in an arcing motion, squeezing the target muscle at the top.',
      'Control the return to the stretched position without letting the weight drop.',
      'Keep the elbow bend constant throughout — this is not a pressing motion.',
    ],
    tips: ['Think about hugging a barrel rather than pushing weight.', 'Squeeze and hold for a full second at peak contraction.', 'Use a lighter load than you think — flys are about tension, not weight.'],
    mistakes: ['Turning the fly into a press by bending the elbows more at the top.', 'Using momentum to swing the weight through the middle range.', 'Going so heavy that the stretch position becomes unsafe.'],
  },
  row: {
    instructions: [
      'Hinge at the hips or sit tall depending on the variation, keeping a neutral spine.',
      'Grip the implement and let your arms fully extend to feel a stretch in your back.',
      'Pull your elbows back and down, driving them toward your hips, leading with the elbow.',
      'Squeeze your shoulder blades together at the top of the movement.',
      'Lower with control back to a full stretch before the next rep.',
    ],
    tips: ['Keep your chest up and avoid rounding your upper back.', 'Think "elbows to pockets" to bias the lats over the biceps.', 'Avoid using momentum from your legs or lower back.'],
    mistakes: ['Shrugging the shoulders up toward the ears instead of pulling with the back.', 'Using a jerky, momentum-driven pull.', 'Cutting the range of motion short at the stretch.'],
  },
  pulldown: {
    instructions: [
      'Sit tall with your thighs secured under the pad and grip the bar or handles.',
      'Initiate the pull by depressing your shoulder blades before bending the elbows.',
      'Pull the implement down toward your upper chest, driving your elbows down and back.',
      'Squeeze your lats hard at the bottom of the movement for a full second.',
      'Control the return to a full overhead stretch before the next rep.',
    ],
    tips: ['Lead with your elbows, not your hands.', 'Avoid leaning back excessively to move more weight.', 'Focus on pulling with your back rather than your biceps.'],
    mistakes: ['Using body swing to yank the weight down.', 'Only performing a partial range of motion.', 'Gripping too tightly, which shifts tension to the forearms.'],
  },
  curl: {
    instructions: [
      'Stand or sit tall with your elbows pinned close to your torso.',
      'Grip the implement with a full stretch at the bottom of the movement.',
      'Curl the weight up by flexing at the elbow, keeping your upper arm still.',
      'Squeeze at the top of the rep before slowly lowering back to a full stretch.',
      'Keep the tempo controlled — avoid using your shoulders or back to heave the weight.',
    ],
    tips: ['Keep your wrists neutral and avoid excessive flexion or extension.', 'Slow the eccentric down to 2-3 seconds for extra growth stimulus.', 'Avoid swinging the torso to generate momentum.'],
    mistakes: ['Letting the elbows drift forward as the weight gets heavier.', 'Using momentum from the hips and lower back.', 'Only training the top half of the range of motion.'],
  },
  extension: {
    instructions: [
      'Position your upper arm stable and close to your body or overhead depending on variation.',
      'Start with the target muscle in a fully stretched, bent position.',
      'Extend at the elbow, driving the implement until your arm is straight.',
      'Squeeze the muscle hard at full extension without locking the joint aggressively.',
      'Return under control to the stretched starting position.',
    ],
    tips: ['Keep your upper arm still — only the forearm should move.', 'Fully extend to get the peak contraction squeeze.', 'Use a slow, controlled tempo rather than fast reps.'],
    mistakes: ['Letting the elbow flare or drift during the movement.', 'Using body momentum to move the weight.', 'Cutting the stretch short at the bottom of the rep.'],
  },
  squat: {
    instructions: [
      'Set your feet shoulder-width apart with the implement positioned securely.',
      'Brace your core and unrack or lift the weight into the standing position.',
      'Sit your hips back and down, keeping your chest up and knees tracking over your toes.',
      'Descend until your hips reach at least parallel with your knees, or your comfortable depth.',
      'Drive through your whole foot to stand back up, keeping the weight balanced.',
    ],
    tips: ['Keep your weight centered over your midfoot throughout.', 'Brace your core hard before every rep like you\u2019re about to be punched.', 'Track your knees in line with your toes — don\u2019t let them cave inward.'],
    mistakes: ['Letting the knees collapse inward under load.', 'Rounding the lower back at the bottom of the squat.', 'Rising with the hips first, turning the squat into a good morning.'],
  },
  hinge: {
    instructions: [
      'Stand with the implement close to your body and feet hip-width apart.',
      'Push your hips back while keeping a soft bend in your knees and a flat back.',
      'Lower the weight along your legs until you feel a strong stretch in your hamstrings.',
      'Drive your hips forward to return to standing, squeezing your glutes at the top.',
      'Keep the bar or weight close to your body throughout the entire movement.',
    ],
    tips: ['Think "close the door with your hips" on the way up.', 'Keep your shins as vertical as possible during the descent.', 'Avoid rounding your lower back — stop the descent when you feel it start to round.'],
    mistakes: ['Squatting the weight down instead of hinging at the hips.', 'Letting the weight drift away from the body.', 'Hyperextending the lower back at lockout.'],
  },
  raise: {
    instructions: [
      'Stand tall or lean slightly forward depending on the variation, with a light bend in the elbows.',
      'Start with the implement at your sides or in front of your body.',
      'Raise the weight out to the side or front, leading with your elbows, not your hands.',
      'Stop around shoulder height, avoiding shrugging your traps up.',
      'Lower under control back to the starting position.',
    ],
    tips: ['Use a lighter weight than you think — raises are about control, not load.', 'Keep a slight forward lean to keep tension on the target head of the deltoid.', 'Avoid using momentum from your hips to swing the weight up.'],
    mistakes: ['Swinging the weight using body momentum.', 'Raising past shoulder height and shrugging the traps.', 'Using too much weight and losing the intended muscle focus.'],
  },
  plank: {
    instructions: [
      'Set up on your forearms or hands with your body in a straight line from head to heels.',
      'Brace your core hard, squeezing your glutes and pulling your ribs down.',
      'Hold the position, breathing steadily without letting your hips sag or pike.',
      'Keep your neck neutral by looking at a point on the floor slightly ahead of you.',
      'Release with control once your form starts to break down.',
    ],
    tips: ['Squeeze your glutes to help stabilize your lower back.', 'Exhale fully at points during the hold instead of holding your breath.', 'Quality over duration — a shorter, well-braced hold beats a long sagging one.'],
    mistakes: ['Letting the hips sag toward the floor.', 'Piking the hips up too high to reduce difficulty.', 'Holding your breath instead of breathing steadily.'],
  },
  crunch: {
    instructions: [
      'Lie back or sit with your core engaged and a stable base for your lower body.',
      'Curl your torso or knees inward, focusing on shortening the distance between ribs and hips.',
      'Squeeze your abs hard at the top of the movement for a full second.',
      'Lower back down under control without fully relaxing between reps.',
      'Keep the movement smooth and controlled rather than using momentum.',
    ],
    tips: ['Focus on curling your spine rather than just lifting your shoulders.', 'Exhale forcefully as you crunch to engage your abs harder.', 'Keep tension on your abs throughout — don\u2019t rest at the bottom.'],
    mistakes: ['Pulling on your neck with your hands.', 'Using momentum to swing through the rep.', 'Only performing a tiny partial range of motion.'],
  },
  carry: {
    instructions: [
      'Pick up the implements with a braced core and neutral spine.',
      'Stand tall with your shoulders back and down, gripping hard.',
      'Walk with controlled, even steps, keeping your torso upright.',
      'Keep your core braced throughout to resist leaning to either side.',
      'Set the weight down with control once your form starts to break down.',
    ],
    tips: ['Grip as hard as you can — it helps brace the whole body.', 'Keep your shoulders packed down, not shrugged to your ears.', 'Take shorter, quicker steps for better control under heavy load.'],
    mistakes: ['Leaning to one side to compensate for uneven loading.', 'Letting the shoulders round forward under load.', 'Walking too fast and losing control of the implement.'],
  },
  calf: {
    instructions: [
      'Stand with the balls of your feet on a stable surface, heels free to drop.',
      'Lower your heels under control to feel a deep stretch in your calves.',
      'Press through the balls of your feet to rise as high as possible onto your toes.',
      'Pause and squeeze hard at the very top of the movement.',
      'Lower back down slowly to the stretched position for the next rep.',
    ],
    tips: ['Pause at the top for a full second to maximize contraction.', 'Use a full range of motion — a deep stretch matters more than the weight.', 'Slow the tempo down; calves respond well to time under tension.'],
    mistakes: ['Bouncing out of the bottom stretch instead of controlling it.', 'Cutting the range of motion short at the top.', 'Rushing through reps without pausing at either end.'],
  },
  cardio: {
    instructions: [
      'Warm up for 3-5 minutes at an easy pace before increasing intensity.',
      'Settle into your target pace or interval structure, keeping your breathing controlled.',
      'Maintain steady form — relaxed shoulders, controlled arm swing, consistent stride or rhythm.',
      'Monitor your effort against your goal, whether that\u2019s steady-state or intervals.',
      'Cool down for 3-5 minutes at an easy pace to bring your heart rate down gradually.',
    ],
    tips: ['Nasal breathing at easier paces is a good gauge you\u2019re in the right zone.', 'Keep your shoulders relaxed and down, not hunched toward your ears.', 'Progress duration or intensity gradually week to week.'],
    mistakes: ['Starting too fast and burning out before the session ends.', 'Skipping the warm-up and cool-down.', 'Ignoring form breakdown as fatigue sets in.'],
  },
  fullbody: {
    instructions: [
      'Set up in a stable, athletic position with your core braced.',
      'Perform the movement pattern with control, coordinating the full body sequence.',
      'Focus on smooth transitions between each phase of the movement.',
      'Keep your core engaged throughout to protect your spine.',
      'Reset fully between reps to maintain quality technique under fatigue.',
    ],
    tips: ['Move with control before adding speed or load.', 'Keep your core braced through every phase of the movement.', 'Quality reps beat rushed reps — slow down if form slips.'],
    mistakes: ['Rushing the technique before it\u2019s been grooved with lighter load.', 'Letting the core relax mid-movement.', 'Sacrificing range of motion to move faster.'],
  },
};

function expandExercise(e, idNum){
  const t = MOVE_TEMPLATES[e.movementType] || MOVE_TEMPLATES.fullbody;
  return {
    id: 'ex' + String(idNum).padStart(3,'0'),
    name: e.name,
    category: e.category,
    primaryMuscle: e.primary,
    secondaryMuscles: e.secondary || [],
    equipment: e.equipment,
    difficulty: e.difficulty,
    movementType: e.movementType,
    instructions: t.instructions,
    tips: t.tips,
    commonMistakes: t.mistakes,
    sets: e.sets || 3,
    reps: e.reps || '8-12',
    rest: e.rest || 60,
    alternatives: e.alternatives || [],
  };
}

const RAW_EXERCISES = [
  // ---------------- CHEST ----------------
  {name:'Barbell Bench Press', category:'chest', primary:'Chest', secondary:['Triceps','Front Delts'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:4, reps:'6-10', rest:120, alternatives:['Dumbbell Bench Press','Incline Dumbbell Press','Push Up']},
  {name:'Incline Dumbbell Press', category:'chest', primary:'Upper Chest', secondary:['Triceps','Front Delts'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'press', sets:4, reps:'8-12', rest:90, alternatives:['Machine Chest Press','Cable Crossover']},
  {name:'Decline Bench Press', category:'chest', primary:'Lower Chest', secondary:['Triceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-10', rest:90, alternatives:['Dips (Chest Focus)','Close-Grip Bench Press']},
  {name:'Dumbbell Bench Press', category:'chest', primary:'Chest', secondary:['Triceps','Front Delts'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'press', sets:4, reps:'8-12', rest:90, alternatives:['Barbell Bench Press','Machine Chest Press']},
  {name:'Machine Chest Press', category:'chest', primary:'Chest', secondary:['Triceps'], equipment:'Machine', difficulty:'Beginner', movementType:'press', sets:3, reps:'10-12', rest:75, alternatives:['Dumbbell Bench Press','Push Up']},
  {name:'Push Up', category:'chest', primary:'Chest', secondary:['Triceps','Core'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'press', sets:3, reps:'12-20', rest:60, alternatives:['Incline Push Up','Dumbbell Bench Press']},
  {name:'Incline Push Up', category:'chest', primary:'Lower Chest', secondary:['Triceps'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'press', sets:3, reps:'12-20', rest:45, alternatives:['Push Up','Dumbbell Bench Press']},
  {name:'Cable Crossover', category:'chest', primary:'Chest', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'fly', sets:3, reps:'12-15', rest:60, alternatives:['Dumbbell Fly','Pec Deck Fly']},
  {name:'Dumbbell Fly', category:'chest', primary:'Chest', secondary:[], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'fly', sets:3, reps:'10-15', rest:60, alternatives:['Cable Crossover','Pec Deck Fly']},
  {name:'Pec Deck Fly', category:'chest', primary:'Chest', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'fly', sets:3, reps:'12-15', rest:60, alternatives:['Dumbbell Fly','Cable Crossover']},
  {name:'Low-to-High Cable Fly', category:'chest', primary:'Upper Chest', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'fly', sets:3, reps:'12-15', rest:60, alternatives:['Incline Dumbbell Press']},
  {name:'Dips (Chest Focus)', category:'chest', primary:'Lower Chest', secondary:['Triceps'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-15', rest:90, alternatives:['Decline Bench Press']},
  {name:'Svend Press', category:'chest', primary:'Chest', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'press', sets:3, reps:'15-20', rest:45, alternatives:['Cable Crossover']},
  {name:'Landmine Press', category:'chest', primary:'Upper Chest', secondary:['Front Delts','Triceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'10-12', rest:75, alternatives:['Incline Dumbbell Press']},

  // ---------------- BACK ----------------
  {name:'Deadlift', category:'back', primary:'Back', secondary:['Glutes','Hamstrings'], equipment:'Barbell', difficulty:'Advanced', movementType:'hinge', sets:4, reps:'4-6', rest:150, alternatives:['Sumo Deadlift','Romanian Deadlift']},
  {name:'Pull Up', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Pull-up Bar', difficulty:'Intermediate', movementType:'pulldown', sets:4, reps:'6-12', rest:90, alternatives:['Lat Pulldown','Chin Up']},
  {name:'Chin Up', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Pull-up Bar', difficulty:'Intermediate', movementType:'pulldown', sets:3, reps:'6-12', rest:90, alternatives:['Pull Up','Lat Pulldown']},
  {name:'Lat Pulldown', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Cable', difficulty:'Beginner', movementType:'pulldown', sets:4, reps:'10-12', rest:75, alternatives:['Pull Up','Chin Up']},
  {name:'Barbell Row', category:'back', primary:'Back', secondary:['Lats','Biceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'row', sets:4, reps:'8-10', rest:90, alternatives:['Dumbbell Row','Chest Supported Row']},
  {name:'Dumbbell Row', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'row', sets:3, reps:'10-12', rest:75, alternatives:['Barbell Row','Seated Cable Row']},
  {name:'Seated Cable Row', category:'back', primary:'Back', secondary:['Lats','Biceps'], equipment:'Cable', difficulty:'Beginner', movementType:'row', sets:3, reps:'10-12', rest:75, alternatives:['Dumbbell Row','Chest Supported Row']},
  {name:'Chest Supported Row', category:'back', primary:'Back', secondary:['Lats'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'row', sets:3, reps:'10-12', rest:75, alternatives:['Seated Cable Row']},
  {name:'T-Bar Row', category:'back', primary:'Back', secondary:['Lats','Biceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'row', sets:3, reps:'8-12', rest:90, alternatives:['Barbell Row']},
  {name:'Straight-Arm Pulldown', category:'back', primary:'Lats', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'pulldown', sets:3, reps:'12-15', rest:60, alternatives:['Lat Pulldown']},
  {name:'Single-Arm Lat Pulldown', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Cable', difficulty:'Intermediate', movementType:'pulldown', sets:3, reps:'10-12', rest:60, alternatives:['Lat Pulldown']},
  {name:'Face Pull', category:'back', primary:'Rear Delts', secondary:['Upper Back'], equipment:'Cable', difficulty:'Beginner', movementType:'row', sets:3, reps:'15-20', rest:45, alternatives:['Reverse Fly']},
  {name:'Superman', category:'back', primary:'Lower Back', secondary:['Glutes'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'fullbody', sets:3, reps:'12-15', rest:45, alternatives:['Back Extension']},
  {name:'Back Extension', category:'back', primary:'Lower Back', secondary:['Glutes','Hamstrings'], equipment:'Machine', difficulty:'Beginner', movementType:'hinge', sets:3, reps:'12-15', rest:60, alternatives:['Superman']},

  // ---------------- SHOULDERS ----------------
  {name:'Overhead Press', category:'shoulders', primary:'Shoulders', secondary:['Triceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:4, reps:'6-10', rest:120, alternatives:['Dumbbell Shoulder Press','Machine Shoulder Press']},
  {name:'Dumbbell Shoulder Press', category:'shoulders', primary:'Shoulders', secondary:['Triceps'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'press', sets:4, reps:'8-12', rest:90, alternatives:['Overhead Press','Machine Shoulder Press']},
  {name:'Machine Shoulder Press', category:'shoulders', primary:'Shoulders', secondary:['Triceps'], equipment:'Machine', difficulty:'Beginner', movementType:'press', sets:3, reps:'10-12', rest:75, alternatives:['Dumbbell Shoulder Press']},
  {name:'Lateral Raise', category:'shoulders', primary:'Side Delts', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:45, alternatives:['Cable Lateral Raise']},
  {name:'Cable Lateral Raise', category:'shoulders', primary:'Side Delts', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:45, alternatives:['Lateral Raise']},
  {name:'Front Raise', category:'shoulders', primary:'Front Delts', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:45, alternatives:['Cable Lateral Raise']},
  {name:'Reverse Fly', category:'shoulders', primary:'Rear Delts', secondary:['Upper Back'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:45, alternatives:['Face Pull']},
  {name:'Arnold Press', category:'shoulders', primary:'Shoulders', secondary:['Triceps'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-12', rest:90, alternatives:['Dumbbell Shoulder Press']},
  {name:'Upright Row', category:'shoulders', primary:'Side Delts', secondary:['Traps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'row', sets:3, reps:'10-12', rest:75, alternatives:['Lateral Raise']},
  {name:'Shrugs', category:'shoulders', primary:'Traps', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:60, alternatives:['Upright Row']},
  {name:'Pike Push Up', category:'shoulders', primary:'Shoulders', secondary:['Triceps'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-12', rest:75, alternatives:['Dumbbell Shoulder Press']},

  // ---------------- BICEPS ----------------
  {name:'Barbell Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Barbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'8-12', rest:60, alternatives:['Dumbbell Curl','EZ-Bar Curl']},
  {name:'Dumbbell Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Barbell Curl','Hammer Curl']},
  {name:'Hammer Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Dumbbell Curl']},
  {name:'EZ-Bar Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Barbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'8-12', rest:60, alternatives:['Barbell Curl']},
  {name:'Preacher Curl', category:'biceps', primary:'Biceps', secondary:[], equipment:'Machine', difficulty:'Intermediate', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Dumbbell Curl']},
  {name:'Cable Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Cable', difficulty:'Beginner', movementType:'curl', sets:3, reps:'12-15', rest:45, alternatives:['Barbell Curl']},
  {name:'Concentration Curl', category:'biceps', primary:'Biceps', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-12', rest:45, alternatives:['Dumbbell Curl']},
  {name:'Incline Dumbbell Curl', category:'biceps', primary:'Biceps', secondary:[], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Preacher Curl']},

  // ---------------- TRICEPS ----------------
  {name:'Close-Grip Bench Press', category:'triceps', primary:'Triceps', secondary:['Chest'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:4, reps:'6-10', rest:105, alternatives:['Dips (Triceps Focus)']},
  {name:'Tricep Pushdown', category:'triceps', primary:'Triceps', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:45, alternatives:['Overhead Tricep Extension']},
  {name:'Overhead Tricep Extension', category:'triceps', primary:'Triceps', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'extension', sets:3, reps:'10-12', rest:60, alternatives:['Tricep Pushdown']},
  {name:'Skull Crusher', category:'triceps', primary:'Triceps', secondary:[], equipment:'Barbell', difficulty:'Intermediate', movementType:'extension', sets:3, reps:'8-12', rest:75, alternatives:['Overhead Tricep Extension']},
  {name:'Dips (Triceps Focus)', category:'triceps', primary:'Triceps', secondary:['Chest'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-15', rest:90, alternatives:['Close-Grip Bench Press']},
  {name:'Diamond Push Up', category:'triceps', primary:'Triceps', secondary:['Chest'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'press', sets:3, reps:'10-15', rest:60, alternatives:['Dips (Triceps Focus)']},
  {name:'Cable Overhead Extension', category:'triceps', primary:'Triceps', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:45, alternatives:['Tricep Pushdown']},

  // ---------------- FOREARMS ----------------
  {name:'Wrist Curl', category:'forearms', primary:'Forearms', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'15-20', rest:30, alternatives:['Reverse Wrist Curl']},
  {name:'Reverse Wrist Curl', category:'forearms', primary:'Forearms', secondary:[], equipment:'Dumbbell', difficulty:'Beginner', movementType:'curl', sets:3, reps:'15-20', rest:30, alternatives:['Wrist Curl']},
  {name:'Farmer\u2019s Carry', category:'forearms', primary:'Forearms', secondary:['Core','Traps'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'carry', sets:3, reps:'30-40m', rest:75, alternatives:['Farmer\u2019s Walk']},
  {name:'Dead Hang', category:'forearms', primary:'Forearms', secondary:['Lats'], equipment:'Pull-up Bar', difficulty:'Beginner', movementType:'plank', sets:3, reps:'20-40s', rest:45, alternatives:['Farmer\u2019s Carry']},

  // ---------------- QUADS ----------------
  {name:'Barbell Back Squat', category:'quads', primary:'Quads', secondary:['Glutes','Hamstrings'], equipment:'Barbell', difficulty:'Intermediate', movementType:'squat', sets:4, reps:'6-10', rest:150, alternatives:['Goblet Squat','Leg Press','Hack Squat','Bulgarian Split Squat']},
  {name:'Front Squat', category:'quads', primary:'Quads', secondary:['Glutes','Core'], equipment:'Barbell', difficulty:'Advanced', movementType:'squat', sets:4, reps:'6-10', rest:120, alternatives:['Barbell Back Squat','Goblet Squat']},
  {name:'Goblet Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'squat', sets:3, reps:'10-15', rest:75, alternatives:['Barbell Back Squat','Bodyweight Squat']},
  {name:'Leg Press', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Machine', difficulty:'Beginner', movementType:'squat', sets:4, reps:'10-12', rest:90, alternatives:['Barbell Back Squat','Hack Squat']},
  {name:'Hack Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Machine', difficulty:'Intermediate', movementType:'squat', sets:3, reps:'10-12', rest:90, alternatives:['Leg Press']},
  {name:'Bulgarian Split Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'squat', sets:3, reps:'8-12', rest:75, alternatives:['Walking Lunge']},
  {name:'Walking Lunge', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'squat', sets:3, reps:'10-12', rest:75, alternatives:['Bulgarian Split Squat']},
  {name:'Leg Extension', category:'quads', primary:'Quads', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:60, alternatives:['Leg Press']},
  {name:'Bodyweight Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'squat', sets:3, reps:'15-25', rest:45, alternatives:['Goblet Squat']},
  {name:'Step Up', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'squat', sets:3, reps:'10-12', rest:60, alternatives:['Walking Lunge']},

  // ---------------- HAMSTRINGS ----------------
  {name:'Romanian Deadlift', category:'hamstrings', primary:'Hamstrings', secondary:['Glutes','Lower Back'], equipment:'Barbell', difficulty:'Intermediate', movementType:'hinge', sets:4, reps:'8-10', rest:105, alternatives:['Dumbbell RDL','Lying Leg Curl']},
  {name:'Dumbbell RDL', category:'hamstrings', primary:'Hamstrings', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'hinge', sets:3, reps:'10-12', rest:75, alternatives:['Romanian Deadlift']},
  {name:'Lying Leg Curl', category:'hamstrings', primary:'Hamstrings', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:60, alternatives:['Seated Leg Curl']},
  {name:'Seated Leg Curl', category:'hamstrings', primary:'Hamstrings', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:60, alternatives:['Lying Leg Curl']},
  {name:'Good Morning', category:'hamstrings', primary:'Hamstrings', secondary:['Lower Back','Glutes'], equipment:'Barbell', difficulty:'Advanced', movementType:'hinge', sets:3, reps:'8-10', rest:90, alternatives:['Romanian Deadlift']},
  {name:'Nordic Curl', category:'hamstrings', primary:'Hamstrings', secondary:[], equipment:'Bodyweight', difficulty:'Advanced', movementType:'extension', sets:3, reps:'5-8', rest:90, alternatives:['Lying Leg Curl']},
  {name:'Single-Leg RDL', category:'hamstrings', primary:'Hamstrings', secondary:['Glutes','Core'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'hinge', sets:3, reps:'8-10', rest:75, alternatives:['Dumbbell RDL']},

  // ---------------- GLUTES ----------------
  {name:'Hip Thrust', category:'glutes', primary:'Glutes', secondary:['Hamstrings'], equipment:'Barbell', difficulty:'Intermediate', movementType:'hinge', sets:4, reps:'8-12', rest:90, alternatives:['Glute Bridge']},
  {name:'Glute Bridge', category:'glutes', primary:'Glutes', secondary:['Hamstrings'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'hinge', sets:3, reps:'12-15', rest:60, alternatives:['Hip Thrust']},
  {name:'Cable Kickback', category:'glutes', primary:'Glutes', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-15', rest:45, alternatives:['Glute Bridge']},
  {name:'Sumo Deadlift', category:'glutes', primary:'Glutes', secondary:['Hamstrings','Quads'], equipment:'Barbell', difficulty:'Advanced', movementType:'hinge', sets:4, reps:'5-8', rest:150, alternatives:['Hip Thrust']},
  {name:'Curtsy Lunge', category:'glutes', primary:'Glutes', secondary:['Quads'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'squat', sets:3, reps:'10-12', rest:60, alternatives:['Bulgarian Split Squat']},
  {name:'Fire Hydrant', category:'glutes', primary:'Glutes', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'raise', sets:3, reps:'15-20', rest:30, alternatives:['Cable Kickback']},

  // ---------------- CALVES ----------------
  {name:'Standing Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'calf', sets:4, reps:'12-20', rest:45, alternatives:['Seated Calf Raise']},
  {name:'Seated Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'calf', sets:3, reps:'15-20', rest:45, alternatives:['Standing Calf Raise']},
  {name:'Bodyweight Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'calf', sets:3, reps:'20-25', rest:30, alternatives:['Standing Calf Raise']},
  {name:'Single-Leg Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'calf', sets:3, reps:'12-15', rest:30, alternatives:['Bodyweight Calf Raise']},

  // ---------------- ABS / CORE ----------------
  {name:'Plank', category:'abs', primary:'Core', secondary:['Shoulders'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'plank', sets:3, reps:'30-60s', rest:45, alternatives:['Side Plank']},
  {name:'Side Plank', category:'abs', primary:'Obliques', secondary:['Core'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'plank', sets:3, reps:'20-40s', rest:45, alternatives:['Plank']},
  {name:'Crunch', category:'abs', primary:'Upper Abs', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'crunch', sets:3, reps:'15-20', rest:30, alternatives:['Cable Crunch']},
  {name:'Cable Crunch', category:'abs', primary:'Upper Abs', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'crunch', sets:3, reps:'12-15', rest:45, alternatives:['Crunch']},
  {name:'Hanging Leg Raise', category:'abs', primary:'Lower Abs', secondary:['Hip Flexors'], equipment:'Pull-up Bar', difficulty:'Intermediate', movementType:'crunch', sets:3, reps:'8-15', rest:60, alternatives:['Lying Leg Raise']},
  {name:'Lying Leg Raise', category:'abs', primary:'Lower Abs', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'crunch', sets:3, reps:'12-15', rest:45, alternatives:['Hanging Leg Raise']},
  {name:'Russian Twist', category:'abs', primary:'Obliques', secondary:['Core'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'crunch', sets:3, reps:'20-30', rest:30, alternatives:['Side Plank']},
  {name:'Bicycle Crunch', category:'abs', primary:'Obliques', secondary:['Upper Abs'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'crunch', sets:3, reps:'20-30', rest:30, alternatives:['Russian Twist']},
  {name:'Mountain Climber', category:'abs', primary:'Core', secondary:['Cardio'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'fullbody', sets:3, reps:'30-40', rest:30, alternatives:['Plank']},
  {name:'Ab Wheel Rollout', category:'core', primary:'Core', secondary:['Lats','Shoulders'], equipment:'Bodyweight', difficulty:'Advanced', movementType:'plank', sets:3, reps:'8-12', rest:60, alternatives:['Plank']},
  {name:'Dead Bug', category:'core', primary:'Core', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'plank', sets:3, reps:'10-12', rest:45, alternatives:['Plank']},
  {name:'Pallof Press', category:'core', primary:'Core', secondary:['Obliques'], equipment:'Cable', difficulty:'Intermediate', movementType:'press', sets:3, reps:'10-12', rest:45, alternatives:['Dead Bug']},
  {name:'V-Up', category:'core', primary:'Core', secondary:['Hip Flexors'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'crunch', sets:3, reps:'12-15', rest:45, alternatives:['Lying Leg Raise']},

  // ---------------- CARDIO ----------------
  {name:'Treadmill Run', category:'cardio', primary:'Cardio', secondary:['Legs'], equipment:'Machine', difficulty:'Beginner', movementType:'cardio', sets:1, reps:'20-30 min', rest:0, alternatives:['Cycling']},
  {name:'Cycling', category:'cardio', primary:'Cardio', secondary:['Quads'], equipment:'Machine', difficulty:'Beginner', movementType:'cardio', sets:1, reps:'20-30 min', rest:0, alternatives:['Treadmill Run']},
  {name:'Jump Rope', category:'cardio', primary:'Cardio', secondary:['Calves'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'cardio', sets:5, reps:'60-90s', rest:30, alternatives:['Mountain Climber']},
  {name:'Rowing Machine', category:'cardio', primary:'Cardio', secondary:['Back','Legs'], equipment:'Machine', difficulty:'Beginner', movementType:'cardio', sets:1, reps:'15-20 min', rest:0, alternatives:['Cycling']},
  {name:'Stair Climber', category:'cardio', primary:'Cardio', secondary:['Glutes','Quads'], equipment:'Machine', difficulty:'Beginner', movementType:'cardio', sets:1, reps:'15-20 min', rest:0, alternatives:['Treadmill Run']},
  {name:'Burpees', category:'cardio', primary:'Cardio', secondary:['Full Body'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'fullbody', sets:4, reps:'10-15', rest:45, alternatives:['Mountain Climber']},
  {name:'Battle Ropes', category:'cardio', primary:'Cardio', secondary:['Shoulders','Core'], equipment:'Machine', difficulty:'Intermediate', movementType:'cardio', sets:5, reps:'30-40s', rest:30, alternatives:['Jump Rope']},
  {name:'High Knees', category:'cardio', primary:'Cardio', secondary:['Core'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'cardio', sets:4, reps:'30-40s', rest:30, alternatives:['Jump Rope']},

  // ---------------- FULL BODY ----------------
  {name:'Kettlebell Swing', category:'fullbody', primary:'Glutes', secondary:['Hamstrings','Core','Cardio'], equipment:'Kettlebell', difficulty:'Intermediate', movementType:'hinge', sets:4, reps:'15-20', rest:60, alternatives:['Hip Thrust']},
  {name:'Clean and Press', category:'fullbody', primary:'Full Body', secondary:['Shoulders','Legs'], equipment:'Barbell', difficulty:'Advanced', movementType:'fullbody', sets:4, reps:'5-6', rest:120, alternatives:['Dumbbell Thruster']},
  {name:'Dumbbell Thruster', category:'fullbody', primary:'Full Body', secondary:['Quads','Shoulders'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'fullbody', sets:4, reps:'10-12', rest:75, alternatives:['Clean and Press']},
  {name:'Turkish Get-Up', category:'fullbody', primary:'Full Body', secondary:['Core','Shoulders'], equipment:'Kettlebell', difficulty:'Advanced', movementType:'fullbody', sets:3, reps:'4-6 /side', rest:90, alternatives:['Dumbbell Thruster']},
  {name:'Man Maker', category:'fullbody', primary:'Full Body', secondary:['Chest','Back','Legs'], equipment:'Dumbbell', difficulty:'Advanced', movementType:'fullbody', sets:3, reps:'8-10', rest:90, alternatives:['Burpees']},
  {name:'Farmer\u2019s Walk', category:'fullbody', primary:'Full Body', secondary:['Forearms','Core'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'carry', sets:3, reps:'30-40m', rest:75, alternatives:['Farmer\u2019s Carry']},

  // ---------------- EXPANDED LIBRARY ----------------
  {name:'Close-Grip Bench Press', category:'chest', primary:'Chest', secondary:['Triceps'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-12', rest:90, alternatives:['Barbell Bench Press','Push Up']},
  {name:'Chest Press Machine Neutral Grip', category:'chest', primary:'Chest', secondary:['Triceps'], equipment:'Machine', difficulty:'Beginner', movementType:'press', sets:3, reps:'10-12', rest:75, alternatives:['Machine Chest Press']},
  {name:'Low Cable Fly', category:'chest', primary:'Upper Chest', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'fly', sets:3, reps:'12-15', rest:60, alternatives:['Incline Dumbbell Press']},
  {name:'High Cable Fly', category:'chest', primary:'Lower Chest', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'fly', sets:3, reps:'12-15', rest:60, alternatives:['Cable Crossover']},
  {name:'Wide Push Up', category:'chest', primary:'Chest', secondary:['Triceps'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'press', sets:3, reps:'10-20', rest:45, alternatives:['Push Up']},
  {name:'Deficit Push Up', category:'chest', primary:'Chest', secondary:['Triceps','Shoulders'], equipment:'Bodyweight', difficulty:'Advanced', movementType:'press', sets:3, reps:'8-15', rest:60, alternatives:['Push Up']},

  {name:'Chest-Supported Dumbbell Row', category:'back', primary:'Upper Back', secondary:['Lats','Biceps'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'row', sets:4, reps:'8-12', rest:90, alternatives:['Seated Cable Row']},
  {name:'Single-Arm Cable Row', category:'back', primary:'Lats', secondary:['Upper Back','Biceps'], equipment:'Cable', difficulty:'Intermediate', movementType:'row', sets:3, reps:'10-12 /side', rest:60, alternatives:['One-Arm Dumbbell Row']},
  {name:'Straight-Arm Pulldown', category:'back', primary:'Lats', secondary:['Core'], equipment:'Cable', difficulty:'Beginner', movementType:'pulldown', sets:3, reps:'12-15', rest:60, alternatives:['Lat Pulldown']},
  {name:'Assisted Pull Up', category:'back', primary:'Lats', secondary:['Biceps'], equipment:'Machine', difficulty:'Beginner', movementType:'pulldown', sets:4, reps:'6-10', rest:90, alternatives:['Lat Pulldown']},
  {name:'Rack Pull', category:'back', primary:'Upper Back', secondary:['Glutes','Hamstrings'], equipment:'Barbell', difficulty:'Advanced', movementType:'hinge', sets:3, reps:'5-8', rest:120, alternatives:['Deadlift']},
  {name:'Meadows Row', category:'back', primary:'Lats', secondary:['Upper Back','Biceps'], equipment:'Barbell', difficulty:'Advanced', movementType:'row', sets:3, reps:'8-12 /side', rest:75, alternatives:['One-Arm Dumbbell Row']},

  {name:'Arnold Press', category:'shoulders', primary:'Front Delts', secondary:['Side Delts','Triceps'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-12', rest:75, alternatives:['Dumbbell Shoulder Press']},
  {name:'Cable Lateral Raise', category:'shoulders', primary:'Side Delts', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'raise', sets:3, reps:'12-15 /side', rest:45, alternatives:['Dumbbell Lateral Raise']},
  {name:'Rear Delt Cable Fly', category:'shoulders', primary:'Rear Delts', secondary:['Upper Back'], equipment:'Cable', difficulty:'Beginner', movementType:'fly', sets:3, reps:'12-15', rest:45, alternatives:['Reverse Pec Deck']},
  {name:'Landmine Press', category:'shoulders', primary:'Front Delts', secondary:['Triceps','Core'], equipment:'Barbell', difficulty:'Intermediate', movementType:'press', sets:3, reps:'8-12 /side', rest:75, alternatives:['Arnold Press']},
  {name:'Plate Front Raise', category:'shoulders', primary:'Front Delts', secondary:[], equipment:'Plate', difficulty:'Beginner', movementType:'raise', sets:3, reps:'10-15', rest:45, alternatives:['Dumbbell Front Raise']},
  {name:'Cable Face Pull', category:'shoulders', primary:'Rear Delts', secondary:['Upper Back'], equipment:'Cable', difficulty:'Beginner', movementType:'pull', sets:3, reps:'12-15', rest:45, alternatives:['Rear Delt Cable Fly']},

  {name:'Incline Dumbbell Curl', category:'biceps', primary:'Biceps', secondary:[], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'curl', sets:3, reps:'8-12', rest:60, alternatives:['Dumbbell Curl']},
  {name:'Hammer Curl Rope', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Cable', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-15', rest:60, alternatives:['Hammer Curl']},
  {name:'Preacher Curl Machine', category:'biceps', primary:'Biceps', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Preacher Curl']},
  {name:'Zottman Curl', category:'biceps', primary:'Biceps', secondary:['Forearms'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'curl', sets:3, reps:'10-12', rest:60, alternatives:['Hammer Curl']},

  {name:'Overhead Cable Triceps Extension', category:'triceps', primary:'Triceps', secondary:[], equipment:'Cable', difficulty:'Intermediate', movementType:'extension', sets:3, reps:'10-15', rest:60, alternatives:['Overhead Dumbbell Triceps Extension']},
  {name:'Single-Arm Triceps Pushdown', category:'triceps', primary:'Triceps', secondary:[], equipment:'Cable', difficulty:'Beginner', movementType:'extension', sets:3, reps:'10-15 /side', rest:45, alternatives:['Triceps Pushdown']},
  {name:'Close-Grip Push Up', category:'triceps', primary:'Triceps', secondary:['Chest'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'press', sets:3, reps:'10-20', rest:45, alternatives:['Bench Dip']},
  {name:'JM Press', category:'triceps', primary:'Triceps', secondary:['Chest'], equipment:'Barbell', difficulty:'Advanced', movementType:'extension', sets:3, reps:'8-12', rest:75, alternatives:['Close-Grip Bench Press']},

  {name:'Front-Foot Elevated Split Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Dumbbell', difficulty:'Intermediate', movementType:'squat', sets:3, reps:'8-12 /side', rest:75, alternatives:['Bulgarian Split Squat']},
  {name:'Hack Squat', category:'quads', primary:'Quads', secondary:['Glutes'], equipment:'Machine', difficulty:'Intermediate', movementType:'squat', sets:4, reps:'8-12', rest:90, alternatives:['Leg Press']},
  {name:'Sissy Squat', category:'quads', primary:'Quads', secondary:[], equipment:'Bodyweight', difficulty:'Advanced', movementType:'squat', sets:3, reps:'10-15', rest:60, alternatives:['Bodyweight Squat']},
  {name:'Leg Extension', category:'quads', primary:'Quads', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'extension', sets:3, reps:'12-15', rest:60, alternatives:['Reverse Nordic Curl']},
  {name:'Nordic Hamstring Curl', category:'hamstrings', primary:'Hamstrings', secondary:['Glutes'], equipment:'Bodyweight', difficulty:'Advanced', movementType:'hinge', sets:3, reps:'5-8', rest:90, alternatives:['Lying Leg Curl']},
  {name:'Seated Leg Curl', category:'hamstrings', primary:'Hamstrings', secondary:['Calves'], equipment:'Machine', difficulty:'Beginner', movementType:'curl', sets:3, reps:'10-15', rest:60, alternatives:['Lying Leg Curl']},
  {name:'Cable Pull Through', category:'glutes', primary:'Glutes', secondary:['Hamstrings'], equipment:'Cable', difficulty:'Beginner', movementType:'hinge', sets:3, reps:'12-15', rest:60, alternatives:['Hip Thrust']},
  {name:'Smith Machine Hip Thrust', category:'glutes', primary:'Glutes', secondary:['Hamstrings'], equipment:'Machine', difficulty:'Intermediate', movementType:'hinge', sets:4, reps:'8-12', rest:90, alternatives:['Hip Thrust']},
  {name:'Reverse Lunge', category:'glutes', primary:'Glutes', secondary:['Quads','Hamstrings'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'squat', sets:3, reps:'10-12 /side', rest:60, alternatives:['Walking Lunge']},
  {name:'Single-Leg Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'raise', sets:3, reps:'12-20 /side', rest:45, alternatives:['Standing Calf Raise']},
  {name:'Seated Calf Raise', category:'calves', primary:'Calves', secondary:[], equipment:'Machine', difficulty:'Beginner', movementType:'raise', sets:4, reps:'12-20', rest:45, alternatives:['Standing Calf Raise']},

  {name:'Dead Bug', category:'abs', primary:'Core', secondary:[], equipment:'Bodyweight', difficulty:'Beginner', movementType:'core', sets:3, reps:'8-12 /side', rest:30, alternatives:['Bird Dog']},
  {name:'Hollow Body Hold', category:'abs', primary:'Core', secondary:[], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'core', sets:3, reps:'20-40s', rest:30, alternatives:['Plank']},
  {name:'Ab Wheel Rollout', category:'abs', primary:'Core', secondary:['Lats'], equipment:'Ab Wheel', difficulty:'Advanced', movementType:'core', sets:3, reps:'6-12', rest:60, alternatives:['Plank']},
  {name:'Cable Woodchop', category:'core', primary:'Obliques', secondary:['Core'], equipment:'Cable', difficulty:'Intermediate', movementType:'core', sets:3, reps:'10-15 /side', rest:45, alternatives:['Russian Twist']},
  {name:'Pallof Press', category:'core', primary:'Core', secondary:['Obliques'], equipment:'Cable', difficulty:'Beginner', movementType:'core', sets:3, reps:'10-15 /side', rest:45, alternatives:['Cable Woodchop']},
  {name:'Bear Crawl', category:'core', primary:'Core', secondary:['Shoulders','Legs'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'fullbody', sets:3, reps:'30-45s', rest:45, alternatives:['Mountain Climber']},

  {name:'Incline Treadmill Walk', category:'cardio', primary:'Cardio', secondary:['Glutes','Calves'], equipment:'Machine', difficulty:'Beginner', movementType:'cardio', sets:1, reps:'15-25 min', rest:0, alternatives:['Stair Climber']},
  {name:'Cycling Intervals', category:'cardio', primary:'Cardio', secondary:['Quads'], equipment:'Machine', difficulty:'Intermediate', movementType:'cardio', sets:8, reps:'30s hard / 60s easy', rest:0, alternatives:['Rowing Intervals']},
  {name:'Rowing Intervals', category:'cardio', primary:'Cardio', secondary:['Back','Legs'], equipment:'Machine', difficulty:'Intermediate', movementType:'cardio', sets:8, reps:'30s hard / 60s easy', rest:0, alternatives:['Cycling Intervals']},
  {name:'Shadow Boxing', category:'cardio', primary:'Cardio', secondary:['Shoulders','Core'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'cardio', sets:5, reps:'2 min', rest:30, alternatives:['Battle Ropes']},
  {name:'Skater Jumps', category:'cardio', primary:'Cardio', secondary:['Glutes','Quads'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'fullbody', sets:4, reps:'30-40s', rest:30, alternatives:['Jump Squat']},

  {name:'Goblet Squat', category:'fullbody', primary:'Quads', secondary:['Glutes','Core'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'squat', sets:3, reps:'10-15', rest:60, alternatives:['Bodyweight Squat']},
  {name:'Dumbbell Romanian Deadlift', category:'fullbody', primary:'Hamstrings', secondary:['Glutes','Back'], equipment:'Dumbbell', difficulty:'Beginner', movementType:'hinge', sets:3, reps:'10-12', rest:75, alternatives:['Romanian Deadlift']},
  {name:'Dumbbell Renegade Row', category:'fullbody', primary:'Back', secondary:['Core','Shoulders'], equipment:'Dumbbell', difficulty:'Advanced', movementType:'row', sets:3, reps:'6-10 /side', rest:75, alternatives:['One-Arm Dumbbell Row']},
  {name:'Bear Plank Shoulder Tap', category:'fullbody', primary:'Core', secondary:['Shoulders','Chest'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'core', sets:3, reps:'10-16 /side', rest:45, alternatives:['Plank Shoulder Tap']},
  {name:'Reverse Lunge to Knee Drive', category:'fullbody', primary:'Glutes', secondary:['Quads','Core'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'squat', sets:3, reps:'8-12 /side', rest:60, alternatives:['Reverse Lunge']},
  {name:'Squat to Calf Raise', category:'fullbody', primary:'Quads', secondary:['Calves','Glutes'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'squat', sets:3, reps:'12-20', rest:45, alternatives:['Bodyweight Squat']},
  {name:'Inchworm', category:'fullbody', primary:'Full Body', secondary:['Core','Shoulders'], equipment:'Bodyweight', difficulty:'Beginner', movementType:'fullbody', sets:3, reps:'6-10', rest:45, alternatives:['Bear Crawl']},
  {name:'Sprawl', category:'fullbody', primary:'Full Body', secondary:['Cardio','Core'], equipment:'Bodyweight', difficulty:'Intermediate', movementType:'fullbody', sets:4, reps:'8-12', rest:45, alternatives:['Burpees']},
];

const EXERCISES = RAW_EXERCISES.map(expandExercise);
const EX_BY_ID = Object.fromEntries(EXERCISES.map(e=>[e.id,e]));

// resolve human-readable alternative names -> ids where possible (best-effort)
const EX_NAME_TO_ID = Object.fromEntries(EXERCISES.map(e=>[e.name,e.id]));
EXERCISES.forEach(e=>{ e.alternativeIds = e.alternatives.map(n=>EX_NAME_TO_ID[n]).filter(Boolean); });

const CATEGORY_META = {
  chest:{label:'Chest', icon:'chest'}, back:{label:'Back', icon:'back_m'}, shoulders:{label:'Shoulders', icon:'shoulders'},
  biceps:{label:'Biceps', icon:'biceps'}, triceps:{label:'Triceps', icon:'triceps'}, forearms:{label:'Forearms', icon:'arms'},
  quads:{label:'Quads', icon:'legs'}, hamstrings:{label:'Hamstrings', icon:'legs'}, glutes:{label:'Glutes', icon:'legs'},
  calves:{label:'Calves', icon:'legs'}, abs:{label:'Abs', icon:'core'}, core:{label:'Core', icon:'core'},
  cardio:{label:'Cardio', icon:'cardio'}, fullbody:{label:'Full Body', icon:'fullbody'},
};

const EQUIPMENT_META = {
  Barbell:'barbell_eq', Dumbbell:'dumbbell_eq', Cable:'cable_eq', Machine:'machine_eq', Kettlebell:'kettlebell_eq',
  'Resistance Band':'band_eq', Bodyweight:'bodyweight_eq', Bench:'bench_eq', 'Pull-up Bar':'pullup_eq',
};

function searchExercises(query, filters){
  filters = filters || {};
  const q = (query||'').trim().toLowerCase();
  return EXERCISES.filter(e=>{
    if (filters.category && filters.category!=='all' && e.category!==filters.category) return false;
    if (filters.equipment && e.equipment!==filters.equipment) return false;
    if (filters.difficulty && e.difficulty!==filters.difficulty) return false;
    if (!q) return true;
    return e.name.toLowerCase().includes(q) ||
      e.primaryMuscle.toLowerCase().includes(q) ||
      e.equipment.toLowerCase().includes(q) ||
      e.difficulty.toLowerCase().includes(q) ||
      e.movementType.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q);
  });
}

function exercisesByMuscleGroup(group){
  // maps the muscle-finder SVG regions to category/primary matches
  const map = {
    chest:['chest'], back:['back'], shoulders:['shoulders'], biceps:['biceps'], triceps:['triceps'],
    forearms:['forearms'], abs:['abs','core'], obliques:['abs','core'], glutes:['glutes'],
    quads:['quads'], hamstrings:['hamstrings'], calves:['calves'],
  };
  const cats = map[group] || [group];
  return EXERCISES.filter(e=>cats.includes(e.category));
}
