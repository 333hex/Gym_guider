// HEX 333 — workout player: runs the active session in memory,
// persists the finished result via progress.js once complete.

const Player = {
  session: null,

  buildFromWorkout(workout){
    const unit = Store.get().profile.unit || 'kg';
    const exercises = workout.exerciseIds.map(id=>{
      const ex = EX_BY_ID[id];
      const lastSets = lastLoggedSetsFor(id);
      return {
        exerciseId: id, name: ex.name, plannedSets: ex.sets, repsTarget: ex.reps,
        restSeconds: ex.rest || 60,
        currentWeight: lastSets.length ? lastSets[lastSets.length-1].weight : defaultStartWeight(ex, unit),
        currentReps: parseInt((ex.reps+'').split('-')[0],10) || 10,
        loggedSets: [], lastSessionSets: lastSets,
      };
    });
    this.session = {
      workoutId: workout.id, workoutName: workout.name, exercises,
      exIndex: 0, startedAt: Date.now(), pausedMs: 0, finished:false,
    };
    return this.session;
  },

  buildFromGenerated(gen){
    const unit = Store.get().profile.unit || 'kg';
    const exercises = gen.exercises.map(ex=>{
      const lastSets = lastLoggedSetsFor(ex.id);
      return {
        exerciseId: ex.id, name: ex.name, plannedSets: ex.sets, repsTarget: ex.reps,
        restSeconds: ex.rest || 60,
        currentWeight: lastSets.length ? lastSets[lastSets.length-1].weight : defaultStartWeight(ex, unit),
        currentReps: parseInt((ex.reps+'').split('-')[0],10) || 10,
        loggedSets: [], lastSessionSets: lastSets,
      };
    });
    this.session = {
      workoutId: 'assist-generated', workoutName: gen.name, exercises,
      exIndex: 0, startedAt: Date.now(), pausedMs: 0, finished:false,
    };
    return this.session;
  },

  current(){ return this.session ? this.session.exercises[this.session.exIndex] : null; },

  logCurrentSet(){
    const ex = this.current();
    ex.loggedSets.push({ weight: ex.currentWeight, reps: ex.currentReps });
  },

  hasMoreSetsInExercise(){
    const ex = this.current();
    return ex.loggedSets.length < ex.plannedSets;
  },

  isLastExercise(){ return this.session.exIndex >= this.session.exercises.length-1; },

  nextExercise(){
    if (!this.isLastExercise()) this.session.exIndex += 1;
    return this.current();
  },
  prevExercise(){
    if (this.session.exIndex>0) this.session.exIndex -= 1;
    return this.current();
  },
  skipToExercise(i){ this.session.exIndex = Math.max(0, Math.min(this.session.exercises.length-1, i)); },

  finish(){
    const durationMs = WorkoutTimer.stop ? WorkoutTimer.stop() : (Date.now()-this.session.startedAt);
    const result = recordWorkoutCompletion({
      workoutId: this.session.workoutId, workoutName: this.session.workoutName,
      exercises: this.session.exercises.map(e=>({exerciseId:e.exerciseId, name:e.name, sets:e.loggedSets})),
      durationMs,
    });
    this.session.finished = true;
    this.session.summary = {
      durationMs,
      exerciseCount: this.session.exercises.length,
      setsCount: this.session.exercises.reduce((s,e)=>s+e.loggedSets.length,0),
      volume: Math.round(this.session.exercises.reduce((s,e)=> s + e.loggedSets.reduce((ss,st)=>ss+(st.weight||0)*(st.reps||0),0), 0)),
      newPRs: result.newPRs, unlocked: result.unlocked, streak: result.streak,
    };
    return this.session.summary;
  },
};

function defaultStartWeight(ex, unit){
  const base = { Barbell:40, Dumbbell:12, Cable:25, Machine:30, Kettlebell:16, 'Resistance Band':0, Bodyweight:0, Bench:0, 'Pull-up Bar':0 };
  let kg = base[ex.equipment] ?? 10;
  return unit==='lb' ? Math.round(kg*2.20462) : kg;
}

function lastLoggedSetsFor(exerciseId){
  const hist = Store.get().exerciseHistory[exerciseId];
  if (!hist || !hist.length) return [];
  return hist[hist.length-1].sets || [];
}
