// HEX 333 — icon glyph library (stroke-based, 24x24 viewBox inner markup)
// Wrapped by .hicon / .gicon containers in CSS for the glossy 3D bevel look.
const ICONS = {
  home: '<path d="M4 11.5 12 4l8 7.5" /><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"/>',
  workouts: '<path d="M4 8v8"/><path d="M2 10v4"/><path d="M8 6v12"/><path d="M16 6v12"/><path d="M20 10v4"/><path d="M22 8v8"/><path d="M8 12h8"/>',
  exercises: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  progress: '<path d="M4 20V10"/><path d="M11 20V4"/><path d="M18 20v-7"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-7 8-7s8 3 8 7"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/><circle cx="12" cy="12" r="2.4"/>',
  bot: '<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4"/><circle cx="12" cy="3" r="1" fill="currentColor"/><path d="M9 12h.01M15 12h.01"/><path d="M9 16h6"/><path d="M2 13h2M20 13h2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  flame: '<path d="M12 3s5 4.5 5 9.5a5 5 0 0 1-10 0c0-1.5.7-2.6 1.4-3.6.4 1 1.2 1.6 1.9 1.2-.4-2 .2-4 1.7-5.5 0 .8.3 1.5.9 1.9.2-1.2-.1-2.4.1-3.5Z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 5H5a3 3 0 0 0 3 4"/><path d="M16 5h3a3 3 0 0 1-3 4"/><path d="M12 13v3"/><path d="M9 20h6"/><path d="M10 17h4v3h-4z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  star: '<path d="M12 3.5 14.6 9l6 .9-4.3 4.2 1 6-5.3-2.8L6.7 20l1-6L3.4 9.9l6-.9Z"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M4 12.5 9.5 18 20 6"/>',
  share: '<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.3 7.3 0 0 0-2-1.2L14 3h-4l-.5 2.6a7.3 7.3 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9l5 3-5 3Z" fill="currentColor" stroke="none"/>',
  google: '<path d="M21 12.2c0-.7-.1-1.4-.2-2H12v4h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3A9 9 0 0 0 21 12.2Z"/><path d="M12 21c2.4 0 4.5-.8 6-2.2l-3-2.3c-.8.6-1.9.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.4A9 9 0 0 0 12 21Z"/><path d="M7 13.7a5.4 5.4 0 0 1 0-3.4V8H4a9 9 0 0 0 0 8l3-2.3Z"/><path d="M12 6.8c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 4 8l3 2.3c.7-2.1 2.7-3.5 5-3.5Z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
  send: '<path d="M4 12 20 4 13 20l-2-7-7-1Z"/>',
  play: '<path d="M7 4.5v15l13-7.5Z"/>',
  pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>',
  skipfwd: '<path d="M5 5v14l9-7Z"/><path d="M17 5v14"/>',
  skipback: '<path d="M19 5v14l-9-7Z"/><path d="M7 5v14"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17"/><path d="M8 3v4M16 3v4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chest: '<path d="M4 9c2-2 6-3 8-3s6 1 8 3v6c-2 3-5 5-8 5s-6-2-8-5Z"/><path d="M12 6v14"/>',
  back_m: '<path d="M6 4h12l2 6-3 2 1 8H8l1-8-3-2Z"/><path d="M12 4v16"/>',
  shoulders: '<circle cx="6" cy="8" r="3"/><circle cx="18" cy="8" r="3"/><path d="M6 11c0 5 2.5 8 6 8s6-3 6-8"/>',
  biceps: '<path d="M6 16c0-6 2-11 6-11 3 0 3 3 1.5 5-2 2.5-1 4 1 4 2.5 0 4 2 3 5"/><path d="M6 16c0 2 1 3 3 3"/>',
  triceps: '<path d="M9 4c-3 2-4 6-4 10 0 3 2 5 4 5s4-2 4-5"/><path d="M9 4c3 0 5 2 5 5"/>',
  arms: '<path d="M4 6c4 0 4 5 8 5s4-5 8-5"/><path d="M4 18c4 0 4-5 8-5s4 5 8 5"/>',
  legs: '<path d="M9 3h6l1 9-2 9h-2l-1-8-1 8H8l-2-9Z"/>',
  core: '<rect x="6" y="4" width="12" height="16" rx="4"/><path d="M6 9h12M6 14h12"/>',
  cardio: '<path d="M3 12h4l2-6 4 12 2-9 2 3h4"/>',
  fullbody: '<circle cx="12" cy="4.5" r="2.2"/><path d="M12 7v7"/><path d="M8 10l4-1 4 1"/><path d="M9 21l3-7 3 7"/><path d="M8 13l-2 5M16 13l2 5"/>',
  barbell_eq: '<path d="M2 10v4M5 8v8M8 11h8M5 11h1v2H5zM18 11h1v2h-1z"/><path d="M19 8v8"/><path d="M22 10v4"/>',
  dumbbell_eq: '<path d="M4 9v6M7 7v10M17 7v10M20 9v6"/><path d="M7 12h10"/>',
  cable_eq: '<path d="M12 3v6"/><circle cx="12" cy="11" r="2.5"/><path d="M12 13.5V21"/><path d="M9 21h6"/>',
  machine_eq: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h5"/>',
  kettlebell_eq: '<circle cx="12" cy="14" r="6.5"/><path d="M9 8a3 3 0 0 1 6 0v2H9Z"/>',
  band_eq: '<path d="M4 12c4-6 12-6 16 0" /><path d="M4 12c4 6 12 6 16 0"/>',
  bodyweight_eq: '<circle cx="12" cy="5" r="2.3"/><path d="M12 7.3v6"/><path d="M7 10l5-1.3 5 1.3"/><path d="M8 21l4-8 4 8"/>',
  bench_eq: '<rect x="3" y="10" width="18" height="4" rx="1.5"/><path d="M6 14v4M18 14v4"/>',
  pullup_eq: '<path d="M3 6h18"/><path d="M8 6v3a2 2 0 0 0 4 0V6"/><path d="M12 6v3a2 2 0 0 0 4 0V6"/><path d="M12 12v9"/>',
  hex_logo: '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9Z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6Z"/>',
  note: '<path d="M6 3h9l5 5v13H6Z"/><path d="M15 3v5h5"/><path d="M9 12h6M9 16h6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r="0.6" fill="currentColor"/>',
  apple: '<path d="M12 8c1-2 3-3 4-2-1 2-1 4 1 5-1 3-3 6-5 6-1 0-1.5-.5-2.5-.5S8 17 7 17c-2 0-4-4-4-7 0-3 2-5 4-5 1 0 1.5.5 2.5.5S11 5 12 5"/>',
  protein: '<rect x="7" y="9" width="10" height="11" rx="2"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  water: '<path d="M12 3c3 4 6 8 6 11.5A6 6 0 0 1 6 14.5C6 11 9 7 12 3Z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 0-2 2Z"/><path d="M20 5a2 2 0 0 0-2-2h-5v18h5a2 2 0 0 1 2 2Z"/>',
};

function svgIcon(name, cls){
  const inner = ICONS[name] || ICONS.bolt;
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="${cls||''}" aria-hidden="true">${inner}</svg>`;
}
function botAvatarSVG(opts){
  opts = opts || {};
  const cls = opts.cls || '';
  const isSpeaking = opts.speaking ? 'is-speaking' : '';
  return `
    <div class="hex-bot-avatar ${cls} ${isSpeaking}">
      <svg class="hex-bot-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="neonPinkGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ff56a2"/>
            <stop offset="50%" stop-color="#ff1a80"/>
            <stop offset="100%" stop-color="#ff89b4"/>
          </linearGradient>
          <radialGradient id="faceGlossGrad" cx="42%" cy="33%" r="58%">
            <stop offset="0%" stop-color="#fff8fa"/>
            <stop offset="50%" stop-color="#ffccd9"/>
            <stop offset="90%" stop-color="#ff7ca8"/>
            <stop offset="100%" stop-color="#d43971"/>
          </radialGradient>
          <radialGradient id="eyeSocketGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#3d031b"/>
            <stop offset="100%" stop-color="#140007"/>
          </radialGradient>
          <filter id="heartGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.0" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        <!-- Outer Neon Glowing Ring -->
        <circle cx="18" cy="18" r="16.5" stroke="url(#neonPinkGrad)" stroke-width="1.8" class="bot-neon-ring" style="filter:drop-shadow(0 0 3.5px #ff1a80);"/>

        <!-- Sparkles/Stars inside the Ring -->
        <g class="bot-stars" opacity="0.85">
          <path d="M7 11.5L7.5 12L7 12.5L6.5 12z" fill="#fff"/>
          <path d="M29 11.5L29.5 12L29 12.5L28.5 12z" fill="#fff"/>
          <path d="M12 5.5L12.3 5.8L12 6.1L11.7 5.8z" fill="#fff"/>
          <path d="M24 5.5L24.3 5.8L24 6.1L23.7 5.8z" fill="#fff"/>
          <path d="M18 31.5L18.3 31.8L18 32.1L17.7 31.8z" fill="#fff"/>
        </g>

        <!-- Headphones Arc/Band -->
        <path d="M9 18.5C9 13.5 13 9.5 18 9.5C23 9.5 27 13.5 27 18.5" stroke="#ffe5ed" stroke-width="1.5" stroke-linecap="round"/>

        <!-- Headphones Earcups -->
        <g class="bot-earcups">
          <!-- Left cup -->
          <rect x="2.5" y="14" width="3" height="9" rx="1.5" fill="#1f020c" stroke="#ff4b98" stroke-width="0.8" class="bot-cup-l"/>
          <rect x="5" y="12.2" width="2.3" height="12.6" rx="1.2" fill="#ffe5ed" stroke="#ff89b4" stroke-width="0.6"/>
          <!-- Right cup -->
          <rect x="30.5" y="14" width="3" height="9" rx="1.5" fill="#1f020c" stroke="#ff4b98" stroke-width="0.8" class="bot-cup-r"/>
          <rect x="28.7" y="12.2" width="2.3" height="12.6" rx="1.2" fill="#ffe5ed" stroke="#ff89b4" stroke-width="0.6"/>
        </g>

        <!-- Robot Head Neck/Base -->
        <rect x="14" y="27" width="8" height="4" rx="1.5" fill="#1f020c" stroke="#ff4b98" stroke-width="1"/>
        <rect x="15" y="29.2" width="6" height="2.5" rx="1" fill="#ffe5ed" opacity="0.9"/>

        <!-- Robot Head Dome -->
        <circle cx="18" cy="18" r="11" fill="url(#faceGlossGrad)" stroke="#ffa3c4" stroke-width="0.8" class="bot-dome"/>

        <!-- Gloss Highlight Reflection (top arc) -->
        <path d="M10.8 13.2C12.3 10.7 15 9.7 18 9.7C21 9.7 23.7 10.7 25.2 13.2C23.2 11.2 20.8 10.7 18 10.7C15.2 10.7 12.8 11.2 10.8 13.2Z" fill="#ffffff" opacity="0.6"/>

        <!-- Eye Sockets -->
        <circle cx="13.2" cy="18.5" r="3.6" fill="url(#eyeSocketGrad)" stroke="#ff89b4" stroke-width="0.5"/>
        <circle cx="22.8" cy="18.5" r="3.6" fill="url(#eyeSocketGrad)" stroke="#ff89b4" stroke-width="0.5"/>

        <!-- Glowing Heart Pupils -->
        <g class="bot-eyes-hearts" filter="url(#heartGlow)">
          <!-- Left Heart Eye -->
          <path d="M13.2 19.8l-.5-.45C11 17.7 9.8 16.6 9.8 15.3c0-1.1.8-1.9 1.9-1.9.6 0 1.2.3 1.5.8.3-.5.9-.8 1.5-.8 1.1 0 1.9.8 1.9 1.9 0 1.3-1.2 2.4-2.9 4.05l-.5.45z" fill="#ff2e93" class="bot-heart-eye bot-eye-left"/>
          <!-- Right Heart Eye -->
          <path d="M22.8 19.8l-.5-.45C20.6 17.7 19.4 16.6 19.4 15.3c0-1.1.8-1.9 1.9-1.9.6 0 1.2.3 1.5.8.3-.5.9-.8 1.5-.8 1.1 0 1.9.8 1.9 1.9 0 1.3-1.2 2.4-2.9 4.05l-.5.45z" fill="#ff2e93" class="bot-heart-eye bot-eye-right"/>
        </g>

        <!-- Cute Heart Nose Button -->
        <path d="M18 22.5l-.25-.22C17.1 21.6 16.5 21.1 16.5 20.5c0-.5.4-.9.9-.9.3 0 .6.1.8.4.2-.3.5-.4.8-.4.5 0 .9.4.9.9 0 .6-.6 1.1-1.25 1.78l-.25.22z" fill="#50001e" opacity="0.85" class="bot-nose"/>

        <!-- Simple Sweet Smile -->
        <path d="M15.5 24.6C16.2 25.3 17.8 25.6 18 25.6C18.2 25.6 19.8 25.3 20.5 24.6" stroke="#50001e" stroke-width="0.8" stroke-linecap="round" class="bot-smile"/>
      </svg>
    </div>
  `;
}

function hicon(name, opts){
  opts = opts || {};
  const size = opts.size ? ` ${opts.size}` : '';
  const accent = opts.accent ? ' accent' : '';
  return `<div class="hicon${size}${accent}"><div class="hicon-shape"></div>${svgIcon(name)}</div>`;
}
