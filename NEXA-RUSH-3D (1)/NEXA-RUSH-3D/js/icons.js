// hand-made glossy badge icons: [two badge colours, white SVG drawing on a 24x24 grid]
const ICONS={
 '▶':['#5fd36a','#14803a','<path fill="#fff" d="M8 5l12 7-12 7z"/>'],
 '◀':['#6aa8ff','#1b4fc4','<path fill="#fff" d="M16 5L4 12l12 7z"/>'],
 '💰':['#ffe27a','#d98a00','<circle cx="12" cy="12" r="8"/><path d="M9 16V8l6 8V8"/>'],
 '🏆':['#ffc857','#c2660a','<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 13v5M8 20h8"/>'],
 '∞':['#b98bff','#5b2bbf','<path d="M12 12c-5-7-9-5-9 0s4 7 9 0 9-5 9 0-4 7-9 0z"/>'],
 '🏁':['#7b8494','#1c2230','<path d="M5 21V4h14v10H5"/><path fill="#fff" d="M5 4h5v5H5zM14 4h5v5h-5zM10 9h4v5h-4z"/>'],
 '🛣':['#57d3c8','#0d7770','<path d="M4 21L9 3M20 21L15 3M12 5v3M12 11v3M12 17v3"/>'],
 '🗺':['#8fd46a','#3b7d1f','<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'],
 '⏱':['#ff8f8f','#c22f3d','<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 2h6"/>'],
 '🚗':['#6ab8ff','#1657b0','<path d="M3 17v-5l3-5h11l4 6v4H3zM3 12h17"/><circle cx="7" cy="17" r="2" fill="#fff"/><circle cx="17" cy="17" r="2" fill="#fff"/>'],
 '🎨':['#ff9ad1','#b5247a','<path d="M12 3c6 8 7 10 7 12a7 7 0 01-14 0c0-2 1-4 7-12z"/>'],
 '🎓':['#8ea2ff','#3443b8','<path d="M2 9l10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v6"/>'],
 '⚙':['#b9c2d0','#4a5568','<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'],
 '♥':['#ff7a8a','#c4122f','<path fill="#fff" d="M12 20L4 12a5 5 0 018-6 5 5 0 018 6z"/>'],
 '✓':['#5fd36a','#14803a','<path d="M5 13l5 5 9-11"/>']
};
const ICON_RE=new RegExp(Object.keys(ICONS).join('|'),'gu');
function icons(text){
  return text.replace(/\uFE0F/g,'').replace(ICON_RE,k=>{const [a,b,d]=ICONS[k];
    return `<span class="ic" style="background:linear-gradient(160deg,${a},${b})"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`});
}
