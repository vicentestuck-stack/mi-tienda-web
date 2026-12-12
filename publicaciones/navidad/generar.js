// Carruseles navideños "No sé qué regalarte / YO:" de Anto Perfumes (1080x1350).
// Uso: node publicaciones/navidad/generar.js
// Personalizar (opcional, se usan solos si existen):
//   publicaciones/logo.png                 -> logo real de Anto Perfumes
//   publicaciones/navidad/presentador.png  -> foto del presentador con fondo transparente
//   publicaciones/navidad/fotos/<id>.png   -> foto real del perfume con fondo transparente (ej: sauvage.png)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const img64 = (p) => (fs.existsSync(p) ? `data:image/png;base64,${fs.readFileSync(p).toString('base64')}` : null);
const LOGO = img64(path.join(DIR, '..', 'logo.png'));
const PRESENTADOR = img64(path.join(DIR, 'presentador.png'));

const carruseles = {
  disenador: [
    { id: 'sauvage', marca: 'DIOR', nombre: 'SAUVAGE', color: '#2b4a7a', tapa: '#1a1a1a' },
    { id: 'bleu-de-chanel', marca: 'CHANEL', nombre: 'BLEU DE CHANEL', color: '#16233b', tapa: '#0d0d0d' },
    { id: 'le-male-elixir', marca: 'JEAN PAUL GAULTIER', nombre: 'LE MALE ELIXIR', color: '#c08a2a', tapa: '#d9b25c' },
    { id: 'good-girl', marca: 'CAROLINA HERRERA', nombre: 'GOOD GIRL', color: '#1b1b3d', tapa: '#c9a86a' },
    { id: 'libre', marca: 'YVES SAINT LAURENT', nombre: 'LIBRE', color: '#d8b46a', tapa: '#111' },
  ],
  arabes: [
    { id: 'khamrah', marca: 'LATTAFA', nombre: 'KHAMRAH', color: '#8a3417', tapa: '#c9a14a' },
    { id: 'asad', marca: 'LATTAFA', nombre: 'ASAD', color: '#1d1d1d', tapa: '#c9a14a' },
    { id: 'club-de-nuit-intense', marca: 'ARMAF', nombre: 'CLUB DE NUIT INTENSE', color: '#141414', tapa: '#222' },
    { id: 'yara', marca: 'LATTAFA', nombre: 'YARA', color: '#eab0c0', tapa: '#d9b25c' },
    { id: '9pm', marca: 'AFNAN', nombre: '9PM', color: '#161616', tapa: '#b8892f' },
  ],
};

// ---------- piezas SVG ----------
const ramaPino = (flip = false) => {
  let agujas = '';
  // rama principal con agujas a los dos lados
  for (let i = 0; i < 46; i++) {
    const t = i / 46;
    const x = 10 + t * 380, y = 20 + t * 150;
    const L = 46 - t * 18;
    agujas += `<line x1="${x}" y1="${y}" x2="${x + L * 0.45}" y2="${y - L}" />`;
    agujas += `<line x1="${x}" y1="${y}" x2="${x + L * 0.75}" y2="${y + L * 0.8}" />`;
  }
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    const x = 120 + t * 160, y = 70 + t * 230;
    agujas += `<line x1="${x}" y1="${y}" x2="${x + 34}" y2="${y - 10}" />`;
    agujas += `<line x1="${x}" y1="${y}" x2="${x - 30}" y2="${y + 18}" />`;
  }
  return `<svg class="pino" width="420" height="340" viewBox="0 0 420 340" style="${flip ? 'transform:scale(-1,1)' : ''}">
    <g stroke-linecap="round">
      <path d="M10 20 Q200 80 390 170" stroke="#5a3b22" stroke-width="7" fill="none"/>
      <path d="M120 70 Q190 180 280 300" stroke="#5a3b22" stroke-width="5" fill="none"/>
      <g stroke="#1f5a32" stroke-width="5">${agujas}</g>
      <g stroke="#2f7a46" stroke-width="2.5" transform="translate(3,-3)">${agujas}</g>
    </g></svg>`;
};

const bola = (id, size = 120) => `
  <svg width="${size}" height="${size * 1.25}" viewBox="0 0 100 125">
    <defs><radialGradient id="b${id}" cx="0.35" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#ff6b6b"/><stop offset="0.45" stop-color="#c4161c"/><stop offset="1" stop-color="#5e0508"/>
    </radialGradient></defs>
    <rect x="40" y="12" width="20" height="14" rx="3" fill="#b8892f"/>
    <circle cx="50" cy="10" r="6" fill="none" stroke="#b8892f" stroke-width="2"/>
    <circle cx="50" cy="73" r="48" fill="url(#b${id})"/>
    <ellipse cx="34" cy="55" rx="12" ry="8" fill="#fff" opacity="0.35" transform="rotate(-30 34 55)"/>
  </svg>`;

const regalo = () => `
  <svg width="260" height="250" viewBox="0 0 260 250">
    <rect x="20" y="95" width="220" height="155" fill="#f3efe8"/>
    <rect x="10" y="70" width="240" height="40" fill="#fbf8f2"/>
    <rect x="10" y="108" width="240" height="6" fill="#000" opacity="0.08"/>
    <rect x="112" y="70" width="36" height="180" fill="#c4161c"/>
    <path d="M130 72 C80 10 30 40 70 70 Z" fill="#c4161c"/>
    <path d="M130 72 C180 10 230 40 190 70 Z" fill="#a50f15"/>
    <path d="M130 72 L95 140 L110 140 L130 90 Z" fill="#a50f15"/>
    <path d="M130 72 L165 140 L150 140 L130 90 Z" fill="#c4161c"/>
    <circle cx="130" cy="72" r="14" fill="#8e0c11"/>
  </svg>`;

// Presentador ilustrado (figura genérica de traje)
const presentador = () => {
  if (PRESENTADOR) return `<img src="${PRESENTADOR}" style="height:820px">`;
  const piel = '#b97a52', pielSombra = '#9a6040', traje = '#141414', trajeLuz = '#2a2a2a';
  const mano = (x, y, rot) => `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <g stroke="${piel}" stroke-width="11" stroke-linecap="round">
        <line x1="0" y1="0" x2="44" y2="-24"/><line x1="4" y1="2" x2="56" y2="-6"/>
        <line x1="4" y1="6" x2="54" y2="12"/><line x1="0" y1="10" x2="44" y2="28"/>
        <line x1="-6" y1="-6" x2="14" y2="-38"/>
      </g>
      <ellipse cx="6" cy="2" rx="22" ry="20" fill="${piel}"/>
    </g>`;
  return `
  <svg width="500" height="804" viewBox="0 0 560 900">
    <ellipse cx="190" cy="868" rx="200" ry="16" fill="#000" opacity="0.12"/>
    <!-- pierna trasera -->
    <path d="M165 470 L95 640 L55 820" stroke="${traje}" stroke-width="66" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M18 828 Q20 800 58 806 L100 812 Q112 840 80 850 L30 852 Q14 848 18 828 Z" fill="#0a0a0a"/>
    <!-- pierna delantera -->
    <path d="M225 470 L320 615 L300 815" stroke="${traje}" stroke-width="66" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M272 818 Q280 796 314 800 L372 812 Q392 832 370 848 L290 850 Q266 842 272 818 Z" fill="#0a0a0a"/>
    <!-- brazo trasero (abajo) -->
    <path d="M200 270 L290 350 L380 395" stroke="${trajeLuz}" stroke-width="46" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    ${mano(400, 400, 10)}
    <!-- torso -->
    <path d="M95 230 Q150 200 215 225 L238 470 Q190 495 135 480 Z" fill="${traje}"/>
    <path d="M150 222 L176 330 L160 470" stroke="${trajeLuz}" stroke-width="4" fill="none"/>
    <path d="M130 225 L170 320 L150 235 Z" fill="${trajeLuz}"/>
    <path d="M196 226 L178 320 L205 240 Z" fill="${trajeLuz}"/>
    <path d="M150 222 L163 255 L178 222 Z" fill="#0a0a0a"/>
    <!-- cuello y cabeza -->
    <rect x="146" y="180" width="34" height="46" rx="10" fill="${pielSombra}"/>
    <ellipse cx="160" cy="138" rx="48" ry="56" fill="${piel}"/>
    <path d="M114 128 Q112 78 160 76 Q210 78 208 126 Q196 98 160 98 Q126 98 114 128 Z" fill="#1a1110"/>
    <ellipse cx="112" cy="142" rx="8" ry="13" fill="${pielSombra}"/>
    <path d="M140 132 l14 -2" stroke="#1a1110" stroke-width="5" stroke-linecap="round"/>
    <path d="M172 130 l16 2" stroke="#1a1110" stroke-width="5" stroke-linecap="round"/>
    <circle cx="148" cy="144" r="4.5" fill="#1a1110"/><circle cx="180" cy="144" r="4.5" fill="#1a1110"/>
    <path d="M150 174 Q168 182 186 168" stroke="#5a2c1c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M128 160 Q160 205 196 160 Q190 194 160 196 Q132 194 128 160 Z" fill="#1a1110" opacity="0.55"/>
    <!-- brazo delantero (arriba) -->
    <path d="M195 240 L300 222 L395 170" stroke="${traje}" stroke-width="48" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    ${mano(415, 158, -28)}
  </svg>`;
};

const botella = (p) => {
  const foto = img64(path.join(DIR, 'fotos', `${p.id}.png`));
  if (foto) return `<img src="${foto}" style="max-height:700px;max-width:380px">`;
  const largo = p.nombre.length > 12;
  return `
  <svg width="320" height="569" viewBox="0 0 360 640">
    <defs>
      <linearGradient id="vid" x1="0" x2="1">
        <stop offset="0" stop-color="${p.color}"/><stop offset="0.18" stop-color="${p.color}" stop-opacity="0.8"/>
        <stop offset="0.6" stop-color="${p.color}"/><stop offset="1" stop-color="#000" stop-opacity="0.9"/>
      </linearGradient>
      <linearGradient id="tp" x1="0" x2="1">
        <stop offset="0" stop-color="${p.tapa}"/><stop offset="0.35" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="${p.tapa}"/>
      </linearGradient>
    </defs>
    <ellipse cx="180" cy="628" rx="160" ry="10" fill="#000" opacity="0.18"/>
    <rect x="105" y="20" width="150" height="120" rx="10" fill="${p.tapa}"/>
    <rect x="105" y="20" width="150" height="120" rx="10" fill="url(#tp)" opacity="0.7"/>
    <rect x="128" y="140" width="104" height="40" fill="${p.tapa}" opacity="0.9"/>
    <path d="M40 230 Q40 180 100 178 L260 178 Q320 180 320 230 L320 590 Q320 625 285 625 L75 625 Q40 625 40 590 Z" fill="url(#vid)"/>
    <rect x="58" y="200" width="22" height="400" rx="11" fill="#fff" opacity="0.16"/>
    <rect x="80" y="300" width="200" height="250" fill="none" stroke="#e8e2d4" stroke-width="3"/>
    <text x="180" y="${largo ? 395 : 410}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="${largo ? 22 : 30}" fill="#f3efe8">
      ${largo ? p.nombre.split(' ').reduce((acc, w, i, a) => { const mid = Math.ceil(a.length / 2); return i === mid ? acc + `</tspan><tspan x="180" dy="30">${w}` : acc + (i ? ' ' : '') + w; }, '<tspan x="180">') + '</tspan>' : p.nombre}
    </text>
    <text x="180" y="500" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="15" fill="#e8e2d4" letter-spacing="1">${p.marca}</text>
    <text x="180" y="530" text-anchor="middle" font-family="Montserrat" font-size="13" fill="#e8e2d4" opacity="0.8">EAU DE PARFUM</text>
  </svg>`;
};

const logoBadge = () => `
  <div class="badge">${LOGO ? `<img src="${LOGO}">` : `<div class="la">ANTO</div><div class="lp">PERFUMES</div>`}</div>`;

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Cormorant+Garamond:wght@700&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Montserrat',sans-serif;background:#f2f1ef}
  .marmol{position:absolute;inset:0}
  .piso{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(#e9e8e6,#f7f7f6);border-top:1px solid #d9d7d3}
  .titulo{position:absolute;top:170px;left:0;right:0;text-align:center;color:#0b0b0b}
  .t1{font-weight:900;font-size:62px;letter-spacing:-1px}
  .t2{font-weight:900;font-size:180px;line-height:1;margin-top:4px}
  .badge{position:absolute;left:480px;top:640px;width:140px;height:140px;border-radius:50%;border:2px solid #c9a24a;
    display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffffffaa}
  .badge .la{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:38px;letter-spacing:.12em;color:#8a7a5c}
  .badge .lp{font-size:10px;font-weight:600;letter-spacing:.35em;color:#c9a24a;margin-top:2px}
  .badge img{max-width:110px;max-height:110px}
  .pres{position:absolute;left:60px;bottom:150px}
  .prod{position:absolute;right:100px;bottom:190px;display:flex;align-items:flex-end}
  .pino-tl{position:absolute;top:-60px;left:-90px;transform:scale(.8);transform-origin:0 0}
  .pino-br{position:absolute;bottom:-150px;right:-150px;transform:rotate(180deg) scale(.8)}
  .b1{position:absolute;top:250px;left:14px}.b2{position:absolute;top:70px;right:22px}.b3{position:absolute;bottom:-10px;right:20px}
  .hilo{position:absolute;width:2px;background:#8a7a5c}
  .regalo{position:absolute;left:-30px;bottom:-10px;transform:scale(.8);transform-origin:0 100%}
  /* portada */
  .portada{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .p-k{font-weight:700;font-size:30px;letter-spacing:.35em;color:#c4161c}
  .p-t{font-weight:900;font-size:120px;line-height:.95;color:#0b0b0b;margin-top:22px}
  .p-s{font-size:34px;color:#333;margin-top:30px;font-weight:600}
  .p-logo{margin-top:60px;position:static}
  .p-d{margin-top:50px;font-size:24px;letter-spacing:.3em;color:#8a7a5c;font-weight:700}
`;

// Mármol: vetas finas generadas con semilla fija
function vetas() {
  let seed = 11; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let out = '';
  for (let v = 0; v < 14; v++) {
    let x = -100 + r() * 1300, y = -100 + r() * 300;
    let d = `M${x.toFixed(0)} ${y.toFixed(0)}`;
    const ang = 1.05 + r() * 0.35;
    for (let k = 0; k < 40; k++) {
      x += Math.cos(ang) * -38 + (r() - 0.5) * 40; y += Math.sin(ang) * 42 + (r() - 0.5) * 20;
      d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
    }
    const w = (0.6 + r() * 2.2).toFixed(1), o = (0.25 + r() * 0.4).toFixed(2);
    out += `<path d="${d}" stroke="#8d8d92" stroke-width="${w}" opacity="${o}" fill="none" filter="url(#bl)"/>`;
  }
  return out;
}
const marmol = `
  <svg class="marmol" width="1080" height="1350">
    <filter id="bl"><feGaussianBlur stdDeviation="0.8"/></filter>
    <filter id="nube"><feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="4" seed="3"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.85 0 0 0 0 0.85 0 0 0 0 0.86 0 0 0 0.6 -0.1"/></filter>
    <rect width="1080" height="1350" fill="#f5f4f2"/>
    <rect width="1080" height="1350" filter="url(#nube)" opacity="0.5"/>
    ${vetas()}
  </svg>`;

const decoracion = `
  <div class="pino-tl">${ramaPino()}</div>
  <div class="hilo" style="left:63px;top:0;height:262px"></div><div class="b1">${bola(1, 100)}</div>
  <div class="hilo" style="right:67px;top:0;height:82px"></div><div class="b2">${bola(2, 92)}</div>
  <div class="pino-br">${ramaPino()}</div>
  <div class="b3">${bola(3, 100)}</div>
  <div class="regalo">${regalo()}</div>`;

const pagina = (cuerpo) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${marmol}<div class="piso"></div>${cuerpo}${decoracion}</body></html>`;

const slideMeme = (p) => pagina(`
  <div class="titulo"><div class="t1">"NO SÉ QUÉ REGALARTE"</div><div class="t2">YO:</div></div>
  ${logoBadge()}
  <div class="pres">${presentador()}</div>
  <div class="prod">${botella(p)}</div>`);

const portada = (titulo) => pagina(`
  <div class="portada">
    <div class="p-k">REGALOS DE NAVIDAD</div>
    <div class="p-t">TOP 5<br>${titulo}</div>
    <div class="p-s">Para cuando no sabés qué regalar 🎁</div>
    <div class="p-logo">${logoBadge().replace('class="badge"', 'class="badge" style="position:static;width:190px;height:190px;transform:scale(1.15)"')}</div>
    <div class="p-d">DESLIZÁ →</div>
  </div>`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const titulos = { disenador: 'DISEÑADOR', arabes: 'ÁRABES' };
  for (const [clave, lista] of Object.entries(carruseles)) {
    const out = path.join(DIR, clave);
    fs.mkdirSync(out, { recursive: true });
    const slides = [portada(titulos[clave]), ...lista.map(slideMeme)];
    for (let i = 0; i < slides.length; i++) {
      await page.setContent(slides[i], { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.png`) });
    }
    console.log(clave, slides.length);
  }
  await browser.close();
})();
