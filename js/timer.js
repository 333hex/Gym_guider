// HEX 333 — timers: rest countdown + live workout duration

const RestTimer = {
  total: 90, remaining: 90, tickId: null, paused: false, onDone: null, onTick: null,

  start(seconds, onTick, onDone){
    this.total = seconds; this.remaining = seconds; this.paused = false;
    this.onTick = onTick; this.onDone = onDone;
    this._clear();
    this.tickId = setInterval(()=>{
      if (this.paused) return;
      this.remaining -= 1;
      if (this.onTick) this.onTick(this.remaining, this.total);
      if (this.remaining <= 0){
        this._clear();
        if (navigator.vibrate) navigator.vibrate([200,80,200]);
        if (this.onDone) this.onDone();
      }
    }, 1000);
  },
  addSeconds(s){ this.remaining += s; this.total += s; if (this.onTick) this.onTick(this.remaining, this.total); },
  togglePause(){ this.paused = !this.paused; return this.paused; },
  skip(){ this._clear(); if (this.onDone) this.onDone(); },
  stop(){ this._clear(); },
  _clear(){ if (this.tickId) clearInterval(this.tickId); this.tickId = null; },
};

const WorkoutTimer = {
  startedAt: null, tickId: null, pausedAccum: 0, pauseStart: null,

  start(onTick){
    this.startedAt = Date.now(); this.pausedAccum = 0; this.pauseStart = null;
    this._clear();
    this.tickId = setInterval(()=>{
      if (this.pauseStart) return;
      const elapsed = Date.now() - this.startedAt - this.pausedAccum;
      if (onTick) onTick(elapsed);
    }, 1000);
  },
  pause(){ this.pauseStart = Date.now(); },
  resume(){ if (this.pauseStart){ this.pausedAccum += Date.now() - this.pauseStart; this.pauseStart = null; } },
  elapsedMs(){ return Date.now() - this.startedAt - this.pausedAccum - (this.pauseStart ? (Date.now()-this.pauseStart) : 0); },
  stop(){ const ms = this.elapsedMs(); this._clear(); return ms; },
  _clear(){ if (this.tickId) clearInterval(this.tickId); this.tickId = null; },
};

function fmtClock(totalSeconds){
  totalSeconds = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(totalSeconds/60); const s = totalSeconds%60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function fmtDuration(ms){
  const mins = Math.floor(ms/60000);
  if (mins < 60) return `${mins} MIN`;
  const h = Math.floor(mins/60), m = mins%60;
  return `${h}H ${m}M`;
}
