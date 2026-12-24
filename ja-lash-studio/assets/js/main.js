/* =========================================================
   CONFIGURAÇÃO
   ========================================================= */
const CONFIG = {
  whatsapp: "5562992811218",   // +55 62 99281-1218
  instagram: "jalashstudio",
};

document.documentElement.classList.remove("no-js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- WhatsApp e Instagram ---------- */
const DEFAULT_MSG = "Olá, Jhenniffer! Vim pelo site e quero agendar meu horário ✨";
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg || DEFAULT_MSG)}`;
function wireWhatsApp(el) {
  el.href = waLink(el.dataset.wa);
  el.target = "_blank";
  el.rel = "noopener";
}
document.querySelectorAll("[data-wa]").forEach(wireWhatsApp);
document.querySelectorAll("[data-insta]").forEach((el) => {
  el.href = `https://www.instagram.com/${CONFIG.instagram}/`;
  el.target = "_blank";
  el.rel = "noopener";
});

/* ---------- Nav ---------- */
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav__toggle");
const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const setMenu = (open) => {
  nav.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.style.overflow = open ? "hidden" : "";
};
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
document.querySelectorAll(".mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* ---------- Revelar ao rolar ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }),
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---------- Efeitos 3D ---------- */
if (!reduceMotion && canHover) {
  // Cena do topo: gira suavemente acompanhando o mouse
  const scene = document.querySelector("[data-tilt]");
  const hero = document.querySelector(".hero");
  if (scene && hero) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      scene.classList.add("is-tilting");
      scene.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 14}deg)`;
    });
    hero.addEventListener("mouseleave", () => {
      scene.style.transform = "";
      setTimeout(() => scene.classList.remove("is-tilting"), 800);
    });
  }

  // Cards de serviço: inclinação + brilho
  document.querySelectorAll("[data-card]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 10}deg) translateY(-6px)`;
      card.style.setProperty("--gx", `${x * 100}%`);
      card.style.setProperty("--gy", `${y * 100}%`);
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
  });

  // Inclinação suave (foto do "Quem sou eu" e simulador)
  document.querySelectorAll("[data-tilt-soft]").forEach((wrap) => {
    const target = wrap.querySelector(".about__frame") || wrap;
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      target.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    wrap.addEventListener("mouseleave", () => (target.style.transform = ""));
  });
}

/* =========================================================
   SIMULADOR DE EFEITOS (ilustração em SVG)
   ========================================================= */
const NS = "http://www.w3.org/2000/svg";
const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const q = (p0, c, p2, t) => ({
  x: (1 - t) ** 2 * p0.x + 2 * t * (1 - t) * c.x + t ** 2 * p2.x,
  y: (1 - t) ** 2 * p0.y + 2 * t * (1 - t) * c.y + t ** 2 * p2.y,
});
const qd = (p0, c, p2, t) => ({
  x: 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p2.x - c.x),
  y: 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p2.y - c.y),
});
const rot = (v, a) => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });
const norm = (v) => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };

function addPath(group, d, { color, width, opacity = 1, len = 40, delay = 0 }) {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("stroke", color);
  p.setAttribute("stroke-width", width);
  if (opacity < 1) p.setAttribute("opacity", opacity);
  p.style.setProperty("--len", Math.ceil(len));
  p.style.setProperty("--dl", `${delay}s`);
  group.appendChild(p);
}

const LASH_STYLES = {
  antes:   { n: 24, len: (t) => 10 + 8 * Math.sin(Math.PI * t) + 3 * t, lean: (t) => (t - 0.45) * 1.1, strands: 1, spread: 0, color: "#2a1813", width: 1.7 },
  egipcio: { n: 62, len: (t) => 22 + 13 * Math.sin(Math.PI * t) + 4 * t, lean: (t) => (t - 0.45) * 1.2, strands: 3, spread: 0.1, color: "#160c0a", width: 1.15 },
  fox:     { n: 56, len: (t) => 10 + 32 * t ** 1.8 + 4 * Math.sin(Math.PI * t), lean: (t) => (t - 0.32) * 1.9, strands: 2, spread: 0.07, color: "#160c0a", width: 1.25 },
  marrom:  { n: 56, len: (t) => 20 + 10 * Math.sin(Math.PI * t) + 3 * t, lean: (t) => (t - 0.45) * 1.2, strands: 2, spread: 0.08, color: "#7a4c35", width: 1.2 },
};

/* Cílios ao longo de uma curva. dir = -1 (para cima, olho aberto) ou 1 (para baixo, olho fechado) */
function drawLashes(group, curve, style, { dirSign = -1, scale = 1, animate = true, seed = 7 } = {}) {
  const r = rand(seed);
  const [p0, c, p2] = curve;
  const total = style.n;
  for (let i = 0; i < total; i++) {
    const t = 0.04 + (i / (total - 1)) * 0.94 + (r() - 0.5) * 0.008;
    const s = q(p0, c, p2, t);
    const tan = norm(qd(p0, c, p2, t));
    const normal = dirSign < 0 ? { x: tan.y, y: -tan.x } : { x: -tan.y, y: tan.x };
    const L = style.len(t) * scale * (0.9 + r() * 0.2);
    const lean = style.lean(t) * (dirSign < 0 ? 1 : -1);
    for (let k = 0; k < style.strands; k++) {
      const off = style.strands > 1 ? (k / (style.strands - 1) - 0.5) * 2 * style.spread : 0;
      const dir = rot(normal, lean + off + (r() - 0.5) * 0.06);
      const curl = rot(dir, (t < 0.5 ? -0.28 : 0.28) * (dirSign < 0 ? 1 : -1));
      const cp = { x: s.x + curl.x * L * 0.55, y: s.y + curl.y * L * 0.55 };
      const e = { x: s.x + dir.x * L, y: s.y + dir.y * L };
      addPath(group, `M${s.x.toFixed(1)},${s.y.toFixed(1)} Q${cp.x.toFixed(1)},${cp.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}`, {
        color: style.color, width: style.width * (scale < 1 ? 0.9 : 1), len: L * 1.15,
        delay: animate ? i * 0.006 : 0,
      });
    }
  }
}

/* Sobrancelha: natural (fios desalinhados) ou laminada (fios penteados para cima) */
function drawBrow(group, spine, { laminated = false, scale = 1, animate = true, seed = 11 } = {}) {
  const r = rand(seed);
  const [p0, c, p2] = spine;
  const thickAt = (t) => ((laminated ? 30 : 26) * (1 - t) ** 0.8 + 5) * scale;

  // base suave (preenchimento) para a sobrancelha ler como forma
  if (scale >= 1) {
    const top = [], bottom = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, s0 = q(p0, c, p2, t), tan = norm(qd(p0, c, p2, t));
      const down = { x: -tan.y, y: tan.x }, h = thickAt(t) / 2;
      top.push(`${(s0.x - down.x * h).toFixed(1)},${(s0.y - down.y * h).toFixed(1)}`);
      bottom.unshift(`${(s0.x + down.x * h).toFixed(1)},${(s0.y + down.y * h).toFixed(1)}`);
    }
    const base = document.createElementNS(NS, "path");
    base.setAttribute("d", `M${top.join(" L")} L${bottom.join(" L")} Z`);
    base.style.fill = laminated ? "rgba(70,40,28,.26)" : "rgba(80,48,34,.2)";
    base.style.animation = "none";
    group.appendChild(base);
  }

  const n = laminated ? 220 : 170;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 0.98 + r() * 0.02;
    const s0 = q(p0, c, p2, t);
    const tan = norm(qd(p0, c, p2, t));
    const down = { x: -tan.y, y: tan.x };
    const thick = thickAt(t);
    const v = r() - 0.5;
    const s = { x: s0.x + down.x * v * thick, y: s0.y + down.y * v * thick };
    const tanAng = Math.atan2(tan.y, tan.x);
    let ang;
    if (laminated) {
      // fios penteados para cima, abrindo em direção à cauda
      const k = Math.min(1, t ** 1.4 * 1.15);
      ang = -Math.PI / 2 * (1 - k) + (tanAng - 0.45) * k + (r() - 0.5) * 0.1;
    } else {
      // fios naturais: seguem o desenho da sobrancelha, um pouco desalinhados
      const k = Math.min(1, t ** 0.7 * 1.2);
      ang = -1.0 * (1 - k) + (tanAng + 0.12) * k + (r() - 0.5) * 0.55;
    }
    const L = (laminated ? 12 + (1 - t) * 7 : 9 + (1 - t) * 4 + r() * 3) * scale;
    const e = { x: s.x + Math.cos(ang) * L, y: s.y + Math.sin(ang) * L };
    const cp = { x: s.x + Math.cos(ang + 0.15) * L * 0.5, y: s.y + Math.sin(ang + 0.15) * L * 0.5 };
    addPath(group, `M${s.x.toFixed(1)},${s.y.toFixed(1)} Q${cp.x.toFixed(1)},${cp.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}`, {
      color: laminated ? "#3e2419" : "#4d2e22", width: (laminated ? 1.35 : 1.25) * (scale < 1 ? 0.8 : 1),
      opacity: laminated ? 0.95 : 0.8, len: L * 1.15, delay: animate ? i * 0.003 : 0,
    });
  }
}

/* ---------- Olho grande ---------- */
const EYE = {
  p0: { x: 96, y: 196 }, c: { x: 215, y: 108 }, p2: { x: 330, y: 186 }, lowC: { x: 215, y: 262 },
  brow: [{ x: 92, y: 96 }, { x: 236, y: 26 }, { x: 346, y: 84 }],
};
const eyeSvg = document.querySelector(".eye");
if (eyeSvg) {
  const { p0, c, p2, lowC } = EYE;
  const shape = `M${p0.x},${p0.y} Q${c.x},${c.y} ${p2.x},${p2.y} Q${lowC.x},${lowC.y} ${p0.x},${p0.y} Z`;
  eyeSvg.querySelector("#eyeShapeClip").setAttribute("d", shape);
  eyeSvg.querySelector(".eye__white").setAttribute("d", shape);
  eyeSvg.querySelector(".eye__line").setAttribute("d", `M${p0.x},${p0.y} Q${c.x},${c.y} ${p2.x},${p2.y}`);
  eyeSvg.querySelector(".eye__lower").setAttribute("d", `M${p0.x + 6},${p0.y + 2} Q${lowC.x},${lowC.y} ${p2.x - 4},${p2.y + 3}`);
  eyeSvg.querySelector(".eye__crease").setAttribute("d", `M${p0.x + 16},${p0.y - 22} Q${c.x},${c.y - 34} ${p2.x - 6},${p2.y - 26}`);
}

const SIM = {
  antes:   { name: "Sem extensão", desc: "Seus cílios naturais, como referência para comparar os efeitos.", v: [0.2, 1, 0.2], msg: "Olá, Jhenniffer! Quero uma avaliação para escolher meu efeito ✨", cta: "Quero uma avaliação" },
  egipcio: { name: "Volume Egípcio", desc: "Olhar cheio e marcante, com fios tecnológicos que preenchem toda a linha dos cílios.", v: [0.95, 0.45, 0.65], msg: "Olá, Jhenniffer! Testei o simulador e quero o Volume Egípcio ✨", cta: "Quero esse efeito" },
  fox:     { name: "Efeito Fox", desc: "Fios mais longos no canto externo que alongam e levantam o olhar, o famoso olhar de raposa.", v: [0.7, 0.55, 0.95], msg: "Olá, Jhenniffer! Testei o simulador e quero o Efeito Fox 🦊", cta: "Quero esse efeito" },
  marrom:  { name: "Volume Marrom", desc: "Fios marrons para um resultado suave e iluminado, perfeito para o dia a dia.", v: [0.7, 0.85, 0.6], msg: "Olá, Jhenniffer! Testei o simulador e quero o Volume Marrom 🤎", cta: "Quero esse efeito" },
  brow:    { name: "Brow Lamination", desc: "Fios da sobrancelha alinhados para cima, com aparência de mais volume e efeito natural.", v: [0.8, 0.85, 0.5], msg: "Olá, Jhenniffer! Testei o simulador e quero a Brow Lamination ✨", cta: "Quero esse efeito" },
};
const META_LABELS = { brow: ["Volume", "Naturalidade", "Definição"], default: ["Volume", "Naturalidade", "Alongamento"] };

function renderEye(style) {
  if (!eyeSvg) return;
  const lashes = eyeSvg.querySelector(".eye__lashes");
  const brow = eyeSvg.querySelector(".eye__brow");
  lashes.replaceChildren();
  brow.replaceChildren();
  const lashStyle = LASH_STYLES[style] || LASH_STYLES.antes;
  drawLashes(lashes, [EYE.p0, EYE.c, EYE.p2], lashStyle, { animate: !reduceMotion });
  drawBrow(brow, EYE.brow, { laminated: style === "brow", animate: !reduceMotion && style === "brow" });
}

const simTabs = document.querySelectorAll(".sim__tabs button");
const simInfo = document.querySelector(".sim__info");
function selectStyle(style) {
  const data = SIM[style];
  simTabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.style === style)));
  simInfo.querySelector(".sim__name").textContent = data.name;
  simInfo.querySelector(".sim__desc").textContent = data.desc;
  const labels = META_LABELS[style] || META_LABELS.default;
  simInfo.querySelectorAll(".sim__meta div").forEach((row, i) => {
    row.querySelector("dt").textContent = labels[i];
    row.querySelector(".meter").style.setProperty("--v", data.v[i]);
  });
  const cta = simInfo.querySelector(".sim__cta");
  cta.dataset.wa = data.msg;
  cta.querySelector("span").textContent = data.cta;
  wireWhatsApp(cta);
  renderEye(style);
}
simTabs.forEach((b) => b.addEventListener("click", () => selectStyle(b.dataset.style)));

// desenha quando o simulador aparece na tela
if (eyeSvg) {
  let drawn = false;
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting && !drawn) { drawn = true; selectStyle("egipcio"); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(eyeSvg);
}

/* ---------- Ícones dos cards (olho fechado) ---------- */
document.querySelectorAll("[data-mini]").forEach((svg) => {
  const kind = svg.dataset.mini;
  const g = document.createElementNS(NS, "g");
  svg.appendChild(g);
  const lid = [{ x: 6, y: 12 }, { x: 32, y: 30 }, { x: 58, y: 10 }];
  const line = document.createElementNS(NS, "path");
  line.setAttribute("fill", "none");
  line.setAttribute("stroke-linecap", "round");

  if (kind === "brow" || kind === "design") {
    const spine = [{ x: 6, y: 26 }, { x: 40, y: 4 }, { x: 60, y: 20 }];
    drawBrow(g, spine, { laminated: kind === "brow", scale: 0.42, animate: false, seed: kind === "brow" ? 3 : 5 });
    if (kind === "design") {
      [[8, 8, 8, 38], [40, 0, 40, 38], [59, 8, 59, 38]].forEach(([x1, y1, x2, y2]) => {
        const l = document.createElementNS(NS, "line");
        Object.entries({ x1, y1, x2, y2, stroke: "#B76E68", "stroke-width": 1, "stroke-dasharray": "2 2.5" }).forEach(([k, v]) => l.setAttribute(k, v));
        svg.appendChild(l);
      });
    }
    return;
  }
  line.setAttribute("d", `M${lid[0].x},${lid[0].y} Q${lid[1].x},${lid[1].y} ${lid[2].x},${lid[2].y}`);
  line.setAttribute("stroke", "#3a1f1a");
  line.setAttribute("stroke-width", "1.8");
  svg.appendChild(line);
  const base = LASH_STYLES[kind];
  const mini = { ...base, n: Math.round(base.n * 0.36), strands: Math.min(base.strands, 2) };
  drawLashes(g, lid, mini, { dirSign: 1, scale: 0.42, animate: false, seed: 9 });
});

/* ---------- Carrossel ---------- */
const carousel = document.querySelector(".carousel");
document.querySelectorAll(".carousel-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    const step = carousel.querySelector(".quote").getBoundingClientRect().width + 21;
    carousel.scrollBy({ left: step * Number(btn.dataset.dir), behavior: "smooth" });
  })
);

/* ---------- Balão do botão flutuante ---------- */
const fab = document.querySelector(".wa-fab");
const showBubble = (ms = 5000) => {
  fab.classList.add("show-bubble");
  clearTimeout(showBubble.t);
  showBubble.t = setTimeout(() => fab.classList.remove("show-bubble"), ms);
};
const smallScreen = window.matchMedia("(max-width: 620px)").matches;
setTimeout(() => showBubble(smallScreen ? 3500 : 5000), 2500);
if (!smallScreen) setInterval(() => showBubble(4000), 30000);

document.getElementById("year").textContent = new Date().getFullYear();
