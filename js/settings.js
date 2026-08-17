// HEX 333 — settings helpers: theme, units, data export/import/clear

const THEMES = [
  {key:'mono', label:'HEX OBSIDIAN', swatch:'#f5f7f2'},
  {key:'lime', label:'HEX LIME', swatch:'#d7ff3e'},
  {key:'red', label:'HEX RED', swatch:'#ff3b54'},
  {key:'orange', label:'HEX ORANGE', swatch:'#ff8a2b'},
];

function applyTheme(themeKey){
  document.documentElement.setAttribute('data-theme', themeKey);
  Store.set(d=>{ d.profile.theme = themeKey; });
}

function kgToLb(kg){ return Math.round(kg*2.20462*10)/10; }
function lbToKg(lb){ return Math.round(lb/2.20462*10)/10; }

function greetingForNow(){
  const h = new Date().getHours();
  if (h < 12) return 'GOOD MORNING';
  if (h < 17) return 'GOOD AFTERNOON';
  return 'GOOD EVENING';
}

function downloadJSON(filename, content){
  const blob = new Blob([content], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
}

function exportAllData(){
  const stamp = new Date().toISOString().slice(0,10);
  downloadJSON(`hex333-export-${stamp}.json`, Store.exportJSON());
}

function importAllData(file, cb){
  const reader = new FileReader();
  reader.onload = ()=>{
    const res = Store.importJSON(reader.result);
    cb(res);
  };
  reader.onerror = ()=> cb({ok:false, error:'Could not read that file.'});
  reader.readAsText(file);
}
