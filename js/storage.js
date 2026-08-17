// HEX 333 — storage.js
// All app state lives in localStorage under one versioned key.
// No backend, no network calls, no auth — everything stays on-device.

const DATA_KEY = 'hex333_data';
const DATA_VERSION = 1;

function defaultData(){
  return {
    version: DATA_VERSION,
    profile: {
      name: '', goal: '', experience: '', equipment: [],
      unit: 'kg', theme: 'mono', onboarded: false,
    },
    favorites: { exercises: [], workouts: [] },
    recentItems: { exercises: [], workouts: [] },
    customWorkouts: [],
    workoutHistory: [],
    exerciseHistory: {},
    personalRecords: {},
    planner: {},
    achievements: { unlocked: [] },
    gymAssistHistory: [],
    streak: { current: 0, longest: 0, lastWorkoutDate: null },
    recentSearches: [],
    notes: { exercise: {}, workout: {}, general: [] },
  };
}

function migrate(data){
  // Forward-compatible migration point. Bump DATA_VERSION and add
  // step-wise transforms here when the schema changes.
  if (!data.version) data.version = 1;
  const base = defaultData();
  // shallow-merge missing top-level keys so old saves don't crash new code
  for (const k in base){
    if (!(k in data)) data[k] = base[k];
  }
  data.version = DATA_VERSION;
  return data;
}

const Store = {
  _data: null,

  load(){
    if (this._data) return this._data;
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (!raw){ this._data = defaultData(); this.save(); return this._data; }
      let parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('corrupt');
      parsed = migrate(parsed);
      this._data = parsed;
    } catch(e){
      console.warn('HEX333: local data unreadable, resetting.', e);
      this._data = defaultData();
    }
    this.save();
    return this._data;
  },

  save(){
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(this._data));
      return true;
    } catch(e){
      console.error('HEX333: storage write failed', e);
      return false;
    }
  },

  get(){ return this.load(); },

  set(mutatorFn){
    const d = this.load();
    mutatorFn(d);
    this.save();
    return d;
  },

  exportJSON(){
    return JSON.stringify(this.load(), null, 2);
  },

  importJSON(str){
    try {
      const parsed = JSON.parse(str);
      if (!parsed || typeof parsed !== 'object' || !('profile' in parsed)) {
        return { ok:false, error:'This file doesn\u2019t look like a HEX 333 export.' };
      }
      this._data = migrate(parsed);
      this.save();
      return { ok:true };
    } catch(e){
      return { ok:false, error:'Couldn\u2019t read that file. Make sure it\u2019s a valid HEX 333 export.' };
    }
  },

  clearAll(){
    localStorage.removeItem(DATA_KEY);
    this._data = defaultData();
    this.save();
  },

  // ---- convenience helpers used across modules ----
  addRecent(kind, id){ // kind: 'exercises' | 'workouts'
    this.set(d=>{
      const list = d.recentItems[kind];
      const i = list.indexOf(id);
      if (i>-1) list.splice(i,1);
      list.unshift(id);
      d.recentItems[kind] = list.slice(0,12);
    });
  },

  toggleFavorite(kind, id){ // kind: 'exercises' | 'workouts'
    let isFav = false;
    this.set(d=>{
      const list = d.favorites[kind];
      const i = list.indexOf(id);
      if (i>-1){ list.splice(i,1); isFav=false; } else { list.push(id); isFav=true; }
    });
    return isFav;
  },

  isFavorite(kind, id){
    return this.load().favorites[kind].includes(id);
  },
};
