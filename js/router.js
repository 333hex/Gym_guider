// HEX 333 — hash router. Using #/route keeps this safe on GitHub Pages
// subpaths (no server rewrite rules needed, refresh never 404s).

const Router = {
  routes: {},
  current: null,
  params: {},

  on(path, handler){ this.routes[path] = handler; return this; },

  parse(hash){
    hash = (hash || '#/home').replace(/^#/, '');
    if (!hash.startsWith('/')) hash = '/' + hash;
    const [pathPart, queryPart] = hash.split('?');
    const segments = pathPart.split('/').filter(Boolean);
    const base = '/' + (segments[0] || 'home');
    const params = {};
    if (segments[1]) params.id = decodeURIComponent(segments[1]);
    if (queryPart){
      queryPart.split('&').forEach(kv=>{
        const [k,v] = kv.split('=');
        if (k) params[k] = decodeURIComponent(v||'');
      });
    }
    return { base, params };
  },

  navigate(hash){
    if (window.location.hash === hash) { this.resolve(); }
    else window.location.hash = hash;
  },

  back(){ window.history.back(); },

  resolve(){
    const { base, params } = this.parse(window.location.hash);
    this.params = params;
    const handler = this.routes[base] || this.routes['/home'];
    this.current = base;
    window.scrollTo(0,0);
    if (typeof showChrome === 'function') showChrome(); // every routed screen has bottom nav + FAB
    handler(params);
    highlightNav(base);
  },

  start(){
    window.addEventListener('hashchange', ()=>this.resolve());
    this.resolve();
  },
};

function highlightNav(base){
  document.querySelectorAll('.navitem').forEach(el=>{
    el.classList.toggle('is-active', el.dataset.route === base);
  });
}

function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('is-active'));
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('is-active');
    el.scrollTop = 0;
  }
}
