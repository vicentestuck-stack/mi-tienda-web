// Genera los carruseles de Instagram (1080x1350) "Top 5 más vendidos" de Anto Perfumes.
// Uso: node publicaciones/top5/generar.js
// Para usar el logo real: guardá el archivo como publicaciones/top5/logo.png y volvé a correr.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = __dirname;
const logoPath = path.join(OUT, 'logo.png');
const logoImg = fs.existsSync(logoPath)
  ? `<img class="logo-img" src="data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}">`
  : null;

const carruseles = {
  disenador: {
    titulo: 'Diseñador',
    kicker: 'Top 5 más vendidos',
    sub: 'Los perfumes de diseñador que más se están llevando',
    tema: { bg1: '#0d0d0d', bg2: '#1f1a14', oro: '#d6b26e', texto: '#f4efe6', muted: '#a89c88' },
    perfumes: [
      { marca: 'Dior', nombre: 'Sauvage', tipo: 'Eau de Parfum · Masculino', notas: ['Bergamota', 'Pimienta', 'Ambroxan'], frase: 'Fresco, especiado y con estela. El más vendido del mundo.', color: '#2b4a7a' },
      { marca: 'Chanel', nombre: 'Bleu de Chanel', tipo: 'Eau de Parfum · Masculino', notas: ['Cítricos', 'Incienso', 'Sándalo'], frase: 'Elegancia amaderada que va con todo, día y noche.', color: '#1b2a44' },
      { marca: 'Jean Paul Gaultier', nombre: 'Le Male Elixir', tipo: 'Parfum · Masculino', notas: ['Lavanda', 'Miel', 'Haba tonka'], frase: 'Dulce, intenso y adictivo. Proyección de sobra.', color: '#b8892f' },
      { marca: 'Carolina Herrera', nombre: 'Good Girl', tipo: 'Eau de Parfum · Femenino', notas: ['Jazmín', 'Tonka', 'Cacao'], frase: 'Sensual y misteriosa. Un clásico que nunca falla.', color: '#1a1a3a' },
      { marca: 'Yves Saint Laurent', nombre: 'Libre', tipo: 'Eau de Parfum · Femenino', notas: ['Lavanda', 'Azahar', 'Vainilla'], frase: 'Floral moderno, libre y luminoso.', color: '#c9a24a' },
    ],
  },
  arabes: {
    titulo: 'Árabes',
    kicker: 'Top 5 más vendidos',
    sub: 'Los perfumes árabes que la rompen: duran y proyectan',
    tema: { bg1: '#2a0c12', bg2: '#4a1420', oro: '#e0bd73', texto: '#fbf3e4', muted: '#cfb08f' },
    perfumes: [
      { marca: 'Lattafa', nombre: 'Khamrah', tipo: 'Eau de Parfum · Unisex', notas: ['Canela', 'Dátiles', 'Vainilla'], frase: 'Gourmand especiado, cálido y envolvente. Furor total.', color: '#7a2a16' },
      { marca: 'Lattafa', nombre: 'Asad', tipo: 'Eau de Parfum · Masculino', notas: ['Pimienta negra', 'Tabaco', 'Vainilla'], frase: 'Potente y especiado. Rendimiento de primera.', color: '#1c1c1c' },
      { marca: 'Armaf', nombre: 'Club de Nuit Intense Man', tipo: 'Eau de Toilette · Masculino', notas: ['Limón', 'Ananá', 'Abedul'], frase: 'Ahumado y frutal. Un ícono árabe de larga duración.', color: '#121212' },
      { marca: 'Lattafa', nombre: 'Yara', tipo: 'Eau de Parfum · Femenino', notas: ['Orquídea', 'Frutas tropicales', 'Vainilla'], frase: 'Dulce, cremoso y súper femenino. El más pedido.', color: '#e7a6b8' },
      { marca: 'Afnan', nombre: '9PM', tipo: 'Eau de Parfum · Masculino', notas: ['Manzana', 'Lavanda', 'Vainilla'], frase: 'Dulce y nocturno. Ideal para salir.', color: '#151515' },
    ],
  },
};

function logo(t, size = 'md') {
  if (logoImg) return `<div class="logo ${size}">${logoImg}</div>`;
  return `<div class="logo ${size}"><div class="logo-a">ANTO</div><div class="logo-p">PERFUMES</div></div>`;
}

function botella(color, oro, grande = false) {
  // Frasco genérico ilustrado (no reproduce el diseño de ninguna marca)
  const w = grande ? 360 : 300;
  return `
  <svg width="${w}" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="vidrio" x1="0" x2="1">
        <stop offset="0" stop-color="${color}" stop-opacity="0.95"/>
        <stop offset="0.45" stop-color="${color}" stop-opacity="0.75"/>
        <stop offset="1" stop-color="${color}" stop-opacity="1"/>
      </linearGradient>
      <linearGradient id="tapa" x1="0" x2="1">
        <stop offset="0" stop-color="${oro}"/><stop offset="0.5" stop-color="#fff3d1"/><stop offset="1" stop-color="${oro}"/>
      </linearGradient>
    </defs>
    <ellipse cx="100" cy="292" rx="78" ry="7" fill="#000" opacity="0.35"/>
    <rect x="72" y="18" width="56" height="58" rx="6" fill="url(#tapa)"/>
    <rect x="84" y="76" width="32" height="18" fill="${oro}" opacity="0.85"/>
    <rect x="28" y="92" width="144" height="196" rx="22" fill="url(#vidrio)" stroke="${oro}" stroke-opacity="0.55" stroke-width="2"/>
    <rect x="40" y="104" width="18" height="170" rx="9" fill="#fff" opacity="0.18"/>
    <rect x="62" y="168" width="76" height="46" rx="4" fill="none" stroke="${oro}" stroke-width="1.5" opacity="0.9"/>
  </svg>`;
}

const css = (t) => `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Montserrat:wght@400;600;700&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-variant-numeric:lining-nums;width:1080px;height:1350px;overflow:hidden;font-family:'Montserrat',sans-serif;color:${t.texto};
    background:radial-gradient(ellipse at 50% 35%, ${t.bg2} 0%, ${t.bg1} 70%);position:relative}
  .marco{position:absolute;inset:36px;border:1.5px solid ${t.oro}66;pointer-events:none}
  .marco::after{content:'';position:absolute;inset:10px;border:1px solid ${t.oro}33}
  .logo{text-align:center;color:${t.oro};line-height:1}
  .logo-a{font-family:'Cormorant Garamond',serif;font-weight:700;letter-spacing:.18em}
  .logo-p{font-weight:600;letter-spacing:.55em;margin-top:6px}
  .logo.sm .logo-a{font-size:40px}.logo.sm .logo-p{font-size:12px}
  .logo.md .logo-a{font-size:64px}.logo.md .logo-p{font-size:17px}
  .logo.lg .logo-a{font-size:110px}.logo.lg .logo-p{font-size:26px}
  .logo-img{max-height:90px;max-width:320px}
  .logo.lg .logo-img{max-height:220px;max-width:600px}
  .top{position:absolute;top:80px;left:0;right:0;display:flex;justify-content:center}
  .pie{position:absolute;bottom:72px;left:0;right:0;text-align:center;font-size:20px;letter-spacing:.3em;color:${t.muted};text-transform:uppercase}
  .orn{color:${t.oro};font-size:26px;letter-spacing:.6em}
  .linea{width:120px;height:2px;background:${t.oro};margin:28px auto}
  /* portada */
  .portada{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 110px}
  .kicker{font-size:30px;letter-spacing:.35em;text-transform:uppercase;color:${t.muted};margin-top:60px}
  .grande{font-family:'Cormorant Garamond',serif;font-size:180px;font-weight:700;line-height:.95;color:${t.texto};margin-top:18px}
  .grande em{color:${t.oro};font-style:italic;font-weight:500}
  .sub{font-size:30px;line-height:1.45;color:${t.muted};max-width:760px}
  .desliza{margin-top:70px;font-size:22px;letter-spacing:.3em;color:${t.oro};text-transform:uppercase}
  /* producto */
  .num{position:absolute;top:150px;left:90px;font-family:'Cormorant Garamond',serif;font-size:300px;font-weight:700;color:${t.oro};opacity:.16;line-height:1}
  .botella{position:absolute;top:200px;left:0;right:0;display:flex;justify-content:center}
  .info{position:absolute;bottom:140px;left:90px;right:90px;text-align:center}
  .badge{display:inline-block;border:1.5px solid ${t.oro};color:${t.oro};padding:10px 26px;font-size:20px;letter-spacing:.3em;text-transform:uppercase;font-weight:600}
  .marca{margin-top:28px;font-size:26px;letter-spacing:.4em;text-transform:uppercase;color:${t.muted}}
  .nombre{font-family:'Cormorant Garamond',serif;font-size:92px;font-weight:700;line-height:1.02;margin-top:6px}
  .tipo{font-size:22px;color:${t.oro};letter-spacing:.12em;margin-top:10px}
  .frase{font-size:27px;line-height:1.45;color:${t.texto};opacity:.9;margin-top:22px}
  .notas{display:flex;gap:14px;justify-content:center;margin-top:26px}
  .nota{background:${t.oro}22;border:1px solid ${t.oro}55;padding:10px 22px;border-radius:40px;font-size:21px;color:${t.texto}}
  .nombre.largo{font-size:72px}
  /* cierre */
  .cta-btn{margin-top:50px;display:inline-block;background:${t.oro};color:${t.bg1};font-weight:700;font-size:30px;letter-spacing:.15em;padding:26px 54px;text-transform:uppercase}
  .lista{margin-top:20px;font-size:26px;line-height:1.9;color:${t.texto}}
  .lista b{color:${t.oro};font-weight:700;margin-right:16px}
`;

function pagina(t, cuerpo) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css(t)}</style></head><body><div class="marco"></div>${cuerpo}</body></html>`;
}

function slides(c) {
  const t = c.tema;
  const out = [];
  out.push(pagina(t, `
    <div class="portada">
      ${logo(t, 'md')}
      <div class="kicker">${c.kicker}</div>
      <div class="grande">Perfumes<br><em>${c.titulo}</em></div>
      <div class="linea"></div>
      <div class="sub">${c.sub}</div>
      <div class="desliza">Deslizá →</div>
    </div>`));
  c.perfumes.forEach((p, i) => {
    out.push(pagina(t, `
      <div class="top">${logo(t, 'sm')}</div>
      <div class="num">0${i + 1}</div>
      <div class="botella">${botella(p.color, t.oro, p.nombre.length <= 16)}</div>
      <div class="info">
        <div class="badge">Top ${i + 1}</div>
        <div class="marca">${p.marca}</div>
        <div class="nombre${p.nombre.length > 16 ? ' largo' : ''}">${p.nombre}</div>
        <div class="tipo">${p.tipo}</div>
        <div class="notas">${p.notas.map((n) => `<span class="nota">${n}</span>`).join('')}</div>
        <div class="frase">${p.frase}</div>
      </div>
      <div class="pie">${i + 1} / 5</div>`));
  });
  out.push(pagina(t, `
    <div class="portada">
      ${logo(t, 'lg')}
      <div class="linea"></div>
      <div class="lista">${c.perfumes.map((p, i) => `<div><b>${i + 1}</b>${p.nombre}</div>`).join('')}</div>
      <div class="cta-btn">Pedí el tuyo por DM</div>
      <div class="desliza" style="margin-top:40px">Originales · Decants · Envíos</div>
    </div>`));
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [clave, c] of Object.entries(carruseles)) {
    const dir = path.join(OUT, clave);
    fs.mkdirSync(dir, { recursive: true });
    const s = slides(c);
    for (let i = 0; i < s.length; i++) {
      await page.setContent(s[i], { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(dir, `${String(i + 1).padStart(2, '0')}.png`) });
    }
    console.log(clave, s.length, 'slides');
  }
  await browser.close();
})();
