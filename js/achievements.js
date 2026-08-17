// HEX 333 — achievements: definitions + local unlock checks

const ACHIEVEMENTS = [
  { id:'first_workout', name:'First Workout', icon:'flame', check:d=> d.workoutHistory.length>=1 },
  { id:'w5', name:'5 Workouts', icon:'flame', check:d=> d.workoutHistory.length>=5 },
  { id:'w10', name:'10 Workouts', icon:'flame', check:d=> d.workoutHistory.length>=10 },
  { id:'w25', name:'25 Workouts', icon:'flame', check:d=> d.workoutHistory.length>=25 },
  { id:'w50', name:'50 Workouts', icon:'trophy', check:d=> d.workoutHistory.length>=50 },
  { id:'w100', name:'100 Workouts', icon:'trophy', check:d=> d.workoutHistory.length>=100 },
  { id:'streak7', name:'7-Day Streak', icon:'flame', check:d=> d.streak.longest>=7 },
  { id:'streak30', name:'30-Day Streak', icon:'flame', check:d=> d.streak.longest>=30 },
  { id:'pr10', name:'10 PRs', icon:'trophy', check:d=> Object.keys(d.personalRecords).length>=10 },
  { id:'pr50', name:'50 PRs', icon:'trophy', check:d=> Object.keys(d.personalRecords).length>=50 },
  { id:'freq4', name:'4x / Week', icon:'target', check:d=> workoutsInLastNDays(d,7)>=4 },
  { id:'morning10', name:'10 Morning Workouts', icon:'bolt', check:d=> countByTimeOfDay(d,'morning')>=10 },
  { id:'evening10', name:'10 Evening Workouts', icon:'bolt', check:d=> countByTimeOfDay(d,'evening')>=10 },
];

function workoutsInLastNDays(d, n){
  const cutoff = Date.now() - n*24*60*60*1000;
  return d.workoutHistory.filter(h=> new Date(h.date).getTime() >= cutoff).length;
}
function countByTimeOfDay(d, part){
  return d.workoutHistory.filter(h=>{
    const hr = new Date(h.date).getHours();
    if (part==='morning') return hr>=5 && hr<12;
    if (part==='evening') return hr>=17 && hr<23;
    return false;
  }).length;
}

// Returns newly-unlocked achievement objects (and persists them)
function checkAchievements(){
  const d = Store.get();
  const newly = [];
  ACHIEVEMENTS.forEach(a=>{
    if (!d.achievements.unlocked.includes(a.id) && a.check(d)){
      newly.push(a);
    }
  });
  if (newly.length){
    Store.set(dd=>{ newly.forEach(a=> dd.achievements.unlocked.push(a.id)); });
  }
  return newly;
}
