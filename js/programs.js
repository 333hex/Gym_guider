// HEX 333 — goal-based programs & training splits (local, static data)

const PROGRAMS = [
  {id:'pg01', name:'Muscle Building', goal:'muscle', weeks:4, level:'Intermediate', tag:'MUSCLE BUILDING', focus:['chest','back','legs','shoulders','arms']},
  {id:'pg02', name:'Strength Builder', goal:'strength', weeks:6, level:'Intermediate', tag:'STRENGTH BUILDER', focus:['back','legs','chest']},
  {id:'pg03', name:'Fat Loss Sprint', goal:'fatloss', weeks:4, level:'Beginner', tag:'FAT LOSS SPRINT', focus:['cardio','core','legs']},
  {id:'pg04', name:'Beginner Foundations', goal:'fitness', weeks:4, level:'Beginner', tag:'FOUNDATIONS', focus:['chest','back','legs','core']},
  {id:'pg05', name:'Endurance Builder', goal:'endurance', weeks:5, level:'Intermediate', tag:'ENDURANCE', focus:['cardio','legs','core']},
];

const GOAL_META = {
  muscle:{label:'Muscle Gain', icon:'biceps'}, fatloss:{label:'Fat Loss', icon:'flame'},
  strength:{label:'Strength', icon:'barbell_eq'}, fitness:{label:'Fitness', icon:'fullbody'},
  endurance:{label:'Endurance', icon:'cardio'},
};

const SPLITS = [
  {id:'sp3', name:'3-Day Split', days:['Push','Pull','Legs']},
  {id:'sp4', name:'4-Day Split', days:['Chest + Triceps','Back + Biceps','Shoulders','Legs']},
  {id:'sp5', name:'5-Day Split', days:['Chest','Back','Shoulders','Arms','Legs']},
  {id:'sp6', name:'6-Day PPL', days:['Push','Pull','Legs','Push','Pull','Legs','Rest']},
];

const EQUIPMENT_LIST = ['Barbell','Dumbbell','Cable','Machine','Kettlebell','Resistance Band','Bodyweight','Bench','Pull-up Bar'];
