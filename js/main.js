/* =========================================================
   Achetée. Oubliée. Jetée. – animations & interactions
   GSAP 3 + ScrollTrigger
   ========================================================= */
gsap.registerPlugin(ScrollTrigger);

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
const vh = () => window.innerHeight;
const vw = () => window.innerWidth;

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

// Éléments positionnés en absolu et centrés : on laisse GSAP gérer le xPercent
gsap.set(".s3__perso, .s9__item", { xPercent: -50 });
gsap.set(".nb-tick", { xPercent: -50, yPercent: -58 });

/* ---------------------------------------------------------
   Outil : popup « tomate + bulle » (zoom + rebond discret)
   --------------------------------------------------------- */
function popTl(tomato, bubble, reduce, soft = false) {
  const tl = gsap.timeline();
  if (reduce) {
    tl.fromTo([tomato, bubble], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    return tl;
  }
  tl.fromTo(tomato,
      { autoAlpha: 0, scale: soft ? 0.6 : 0.2, rotation: soft ? 0 : -10, transformOrigin: "50% 85%" },
      { autoAlpha: 1, scale: 1, rotation: 0, duration: soft ? 1.1 : 0.7, ease: soft ? "back.out(1.4)" : "back.out(2.4)" })
    .fromTo(bubble,
      { autoAlpha: 0, scale: 0.5, y: 12, transformOrigin: "50% 100%" },
      { autoAlpha: 1, scale: 1, y: 0, duration: soft ? 0.7 : 0.5, ease: "back.out(2)" }, soft ? "-=0.6" : "-=0.35");
  return tl;
}

/* =========================================================
   SECTION 2 – QUIZ (fonctionnel, indépendant du scroll)
   ========================================================= */
const quiz = {
  root: $(".quiz"),
  win: $(".quiz__window"),
  track: $(".quiz__track"),
  cards: $$(".q-card"),
  marker: $(".quiz__marker"),
  rail: $(".quiz__rail"),
  next: $(".quiz__next"),
  prev: $(".quiz__prev"),
  stepLbl: $(".quiz__step"),
  lockMsg: $(".quiz__lock"),
  answers: [null, null, null],
  current: 0,
  done: false,
  lockST: null
};

const PROFILES = {
  pro: {
    name: "Pro de l'anti-gaspi",
    quizText: "« Ton frigo est bien rangé et rien ne se perd. Tu peux montrer l'exemple. »",
    bubble: "Bravo, tu es un pro de l'anti-gaspi !",
    text: "Ton frigo est bien rangé, rien ne se perd. Tu peux montrer l'exemple.",
    tomato: "img/t_saute.webp", perso: "img/perso_lunettes.webp",
    px: "53.5%", pb: "96%"          // 1re marche (centre)
  },
  occasionnel: {
    name: "Gaspilleur occasionnel",
    quizText: "« Tu fais attention, mais quelques aliments passent encore à la trappe. »",
    bubble: "Pas mal, tu es un gaspilleur occasionnel !",
    text: "Tu fais attention, mais quelques aliments passent encore à la trappe.",
    tomato: "img/t_doute.webp", perso: "img/perso_marche.webp",
    px: "21%", pb: "62%"            // 2e marche (gauche)
  },
  malgre: {
    name: "Gaspilleur malgré toi",
    quizText: "« Ton frigo déborde et ta poubelle aussi. Bonne nouvelle : c'est facile à changer. »",
    bubble: "Oups, tu es un gaspilleur malgré toi !",
    text: "Ton frigo déborde et ta poubelle aussi. Bonne nouvelle : c'est facile à changer.",
    tomato: "img/t_surpris.webp", perso: "img/perso_surpris.webp",
    px: "85%", pb: "40%"            // 3e marche (droite)
  }
};

function quizMeasure() {
  quiz.cards.forEach(c => (c.style.minHeight = "0"));
  const h = Math.max(...quiz.cards.map(c => c.offsetHeight));
  quiz.cards.forEach(c => (c.style.minHeight = ""));
  quiz.win.style.setProperty("--qh", h + 70 + "px");
  gsap.set(quiz.track, { y: -quiz.cards[quiz.current].offsetTop });
  placeMarker(false);
}

function placeMarker(animate = true) {
  const max = quiz.rail.offsetHeight - quiz.marker.offsetHeight;
  const y = (Math.min(quiz.current, 2) / 2) * Math.max(0, max);
  gsap.to(quiz.marker, { y, duration: animate && !reduceMQ.matches ? 0.8 : 0, ease: "back.out(1.6)" });
}

function quizGoTo(i, focus = true) {
  quiz.current = i;
  quiz.cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
  gsap.to(quiz.track, {
    y: -quiz.cards[i].offsetTop,
    duration: reduceMQ.matches ? 0 : 0.85,
    ease: "power3.inOut"
  });
  placeMarker();
  quiz.stepLbl.textContent = i < 3 ? `Question ${i + 1}` : "Résultat";
  quiz.stepLbl.parentNode.lastChild.textContent = i < 3 ? " / 3" : "";
  quiz.prev.disabled = i === 0 || i === 3;
  quiz.next.disabled = i < 3 && quiz.answers[i] === null;
  quiz.next.textContent = i === 2 ? "Voir mon profil →" : "Question suivante →";
  const focusTarget = quiz.cards[i].querySelector(".opt[aria-pressed='true']") || quiz.cards[i].querySelector(".opt");
  if (focus) setTimeout(() => focusTarget && focusTarget.focus({ preventScroll: true }), reduceMQ.matches ? 0 : 500);
}

quiz.cards.slice(0, 3).forEach((card, q) => {
  $$(".opt", card).forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".opt", card).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      quiz.answers[q] = Number(btn.dataset.points);
      quiz.next.disabled = false;
      if (!reduceMQ.matches) gsap.fromTo(btn, { scale: 0.97 }, { scale: 1, duration: 0.4, ease: "back.out(3)" });
    });
  });
});

quiz.prev.addEventListener("click", () => quiz.current > 0 && quizGoTo(quiz.current - 1));
quiz.next.addEventListener("click", () => {
  if (quiz.current < 2) return quizGoTo(quiz.current + 1);
  if (quiz.current === 2) finishQuiz();
});

function finishQuiz() {
  const score = quiz.answers.reduce((a, b) => a + b, 0);
  const key = score >= 5 ? "pro" : score >= 3 ? "occasionnel" : "malgre";
  const p = PROFILES[key];
  // Section 3 personnalisée
  $(".s3__tomato").src = p.tomato;
  $(".s3__perso").src = p.perso;
  $(".s3__bubble").textContent = p.bubble;
  $(".s3__text").textContent = p.text;
  $(".s3__perso").style.setProperty("--px", p.px);
  $(".s3__perso").style.setProperty("--pb", p.pb);

  quiz.done = true;
  quiz.root.classList.add("is-done");
  quiz.lockMsg.textContent = "";
  // on passe directement à la section du résultat
  const go = () => {
    ScrollTrigger.refresh();
    const st = ScrollTrigger.getAll().find(t => t.trigger && t.trigger.id === "resultat");
    const y = st ? st.start : $("#resultat").getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y + 2, behavior: reduceMQ.matches ? "auto" : "smooth" });
  };
  const img = $(".s3__perso");
  (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(go);
}

/* Blocage du scroll tant que le quiz n'est pas terminé */
let lockHintAt = 0;
function lockHint() {
  const now = Date.now();
  if (now - lockHintAt < 1200) return;
  lockHintAt = now;
  quiz.lockMsg.textContent = "Termine le quiz pour continuer ↓";
  if (!reduceMQ.matches) gsap.fromTo(".quiz__main", { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, .3)" });
}
const lockY = () => (quiz.lockST ? quiz.lockST.start : Infinity);
window.addEventListener("scroll", () => {
  if (quiz.done) return;
  if (window.scrollY > lockY() + 2) { window.scrollTo(0, lockY()); lockHint(); }
}, { passive: true });
window.addEventListener("wheel", e => {
  if (!quiz.done && e.deltaY > 0 && window.scrollY >= lockY() - 2) { e.preventDefault(); lockHint(); }
}, { passive: false });
let touchY = 0;
window.addEventListener("touchstart", e => (touchY = e.touches[0].clientY), { passive: true });
window.addEventListener("touchmove", e => {
  const goingDown = touchY - e.touches[0].clientY > 0;
  if (!quiz.done && goingDown && window.scrollY >= lockY() - 2 && !e.target.closest("input[type=range]")) {
    e.preventDefault(); lockHint();
  }
}, { passive: false });

/* =========================================================
   SECTION 7 – CURSEUR & 100 FENÊTRES
   ========================================================= */
const WIN_X = [146, 195, 244, 296, 350, 401, 457, 511, 561, 617].map(v => (v / 792) * 100);
const WIN_Y = [80, 117, 160, 204, 253, 302, 349, 399, 445, 495].map(v => (v / 771) * 100);
const winBox = $(".bldg__wins");
const wins = [];
WIN_Y.forEach(y => WIN_X.forEach(x => {           // ligne par ligne, de gauche à droite
  const w = document.createElement("span");
  w.className = "win";
  w.style.left = x - 2.05 + "%";
  w.style.top = y - 1.85 + "%";
  winBox.appendChild(w);
  wins.push(w);
}));

// Ordre d'allumage aléatoire (mais toujours le même) : les fenêtres s'allument un peu partout
const order = wins.map((_, i) => i);
(function shuffle() {
  let seed = 43;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
})();

const range = $("#range43");
const valEl = $(".ui7__val");
let lit = 0;
function setWindows(v) {
  if (v > lit) for (let i = lit; i < v; i++) wins[order[i]].classList.add("is-on");
  else for (let i = lit - 1; i >= v; i--) wins[order[i]].classList.remove("is-on");
  lit = v;
  valEl.textContent = v;
  range.style.setProperty("--p", (v / Number(range.max)) * 100 + "%");
  range.setAttribute("aria-valuetext", v + " %");
}
range.addEventListener("input", () => setWindows(Number(range.value)));
setWindows(Number(range.value));

/* =========================================================
   SECTION 10 – ÉTIQUETTES DDM / DLC (retournement 3D)
   ========================================================= */
$$(".flip").forEach(btn => {
  const inner = $(".flip__inner", btn);
  const front = $(".flip__front", btn);
  const back = $(".flip__back", btn);
  const baseLabel = btn.getAttribute("aria-label");
  let flipped = false;
  btn.addEventListener("click", () => {
    flipped = !flipped;
    btn.setAttribute("aria-pressed", String(flipped));
    btn.setAttribute("aria-label", flipped ? `${back.textContent}. Cliquer pour revenir à l'étiquette.` : baseLabel);
    const d = reduceMQ.matches ? 0 : 0.8;
    gsap.to(inner, { rotationY: flipped ? 180 : 0, duration: d, ease: "power2.inOut", overwrite: "auto" });
    if (d) gsap.fromTo(inner, { scale: 1 }, { scale: 1.08, duration: d / 2, yoyo: true, repeat: 1, ease: "sine.inOut" });
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  });
});

/* =========================================================
   SECTION 11 – LISTE DE COURSES & CADDIE
   ========================================================= */
const added = {};
$$(".food").forEach(btn => {
  btn.addEventListener("click", () => {
    const item = btn.dataset.item;
    if (added[item]) return;                      // un seul ajout possible
    added[item] = true;
    btn.disabled = true;

    const img = $("img", btn);
    const slot = $(`.cart__slot[data-slot="${item}"]`);
    const li = $(`.nb-item[data-item="${item}"]`);
    const done = () => {
      gsap.set(slot, { autoAlpha: 1 });
      if (!reduceMQ.matches) {
        gsap.fromTo(slot, { y: -22, scaleY: 0.82, transformOrigin: "50% 100%" },
          { y: 0, scaleY: 1, duration: 0.7, ease: "bounce.out" });
        gsap.fromTo(".cart__img", { rotation: -3, transformOrigin: "30% 90%" },
          { rotation: 0, duration: 0.7, ease: "elastic.out(1, .35)" });
      }
      checkItem(li);
    };

    if (reduceMQ.matches) { gsap.set(btn, { autoAlpha: 0 }); done(); return; }

    const a = img.getBoundingClientRect();
    const b = slot.getBoundingClientRect();
    const flyer = img.cloneNode();
    flyer.className = "flyer";
    Object.assign(flyer.style, {
      position: "absolute",
      left: a.left + window.scrollX + "px",
      top: a.top + window.scrollY + "px",
      width: a.width + "px"
    });
    document.body.appendChild(flyer);
    gsap.set(btn, { autoAlpha: 0 });

    const dx = b.left - a.left;
    const dy = b.top - a.top;
    const s = b.width / a.width;
    const peak = Math.min(0, dy) - Math.max(120, vh() * 0.16);
    gsap.timeline({ onComplete: () => { flyer.remove(); done(); } })
      .set(flyer, { transformOrigin: "0 0" })
      .to(flyer, { y: -18, scaleY: 0.9, duration: 0.12, ease: "power1.out" })               // petit saut d'élan
      .to(flyer, { x: dx, scale: s, rotation: 360, duration: 0.9, ease: "power1.inOut" })
      .to(flyer, { y: peak, duration: 0.45, ease: "power2.out" }, "<")
      .to(flyer, { y: dy, duration: 0.45, ease: "power2.in" }, ">");
  });
});

function checkItem(li) {
  const tick = $(`.nb-tick[data-tick="${li.dataset.item}"]`);
  $(".nb-item__state", li).textContent = "cochée";
  li.classList.add("is-checked");
  if (reduceMQ.matches) gsap.set(tick, { autoAlpha: 1 });
  else gsap.fromTo(tick, { autoAlpha: 0, scale: 0, rotation: -25 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(3)" });
}

/* =========================================================
   SECTION 5 / 6 – Génération des sacs et des 250 tomates
   ========================================================= */
const pile = $(".pile");
const bags = [];
(function buildPile() {
  // Pyramide pleine : une rangée de sacs devant + une rangée de sacs derrière qui bouche les trous
  const rows = [9, 8, 7, 6, 5, 4, 3, 2, 1];
  const bw = 15, stepX = 9.6, stepY = 10.4;
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 9301 + 49297) % 233280; return a + (seed / 233280) * (b - a); };
  const add = (left, bottom, z) => {
    const im = document.createElement("img");
    im.src = "img/sac_seul.webp"; im.alt = ""; im.className = "bag";
    im.style.left = left + "%"; im.style.bottom = bottom + "%"; im.style.zIndex = z;
    im.dataset.rot = rnd(-9, 9).toFixed(1);
    pile.appendChild(im); bags.push(im);
  };
  rows.forEach((n, r) => {
    const total = (n - 1) * stepX + bw;
    const x0 = (100 - total) / 2;
    // sacs de remplissage (derrière, décalés d'un demi-sac, un peu plus haut)
    for (let i = 0; i < n - 1; i++) add(x0 + (i + 0.5) * stepX + rnd(-0.8, 0.8), r * stepY + 4 + rnd(-1, 1), 10 - r);
    // sacs de devant
    for (let i = 0; i < n; i++) add(x0 + i * stepX + rnd(-1, 1), r * stepY + rnd(-0.8, 0.8), 40 - r);
  });
  bags.forEach(b => gsap.set(b, { rotation: Number(b.dataset.rot) }));
})();

const tgrid = $(".tgrid");
const frag = document.createDocumentFragment();
for (let i = 0; i < 250; i++) { const d = document.createElement("span"); d.className = "tm"; frag.appendChild(d); }
tgrid.appendChild(frag);
const tms = $$(".tm", tgrid);

/* =========================================================
   ANIMATIONS AU SCROLL (responsive + mouvement réduit)
   ========================================================= */
const mm = gsap.matchMedia();

mm.add({
  isMobile: "(max-width: 768px)",
  isDesktop: "(min-width: 769px)",
  reduce: "(prefers-reduced-motion: reduce)"
}, ctx => {
  const { isMobile, reduce } = ctx.conditions;
  const E = (e) => (reduce ? "steps(1)" : e);    // mouvement réduit : coupes nettes au lieu des mouvements

  /* ---------- SECTION 1 : ouverture du frigo ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s1", start: "top top", end: "+=200%", scrub: reduce ? true : 0.8, pin: true, anticipatePin: 1 }
  })
    .to([".s1__hint", ".s1__arrow"], { autoAlpha: 0, duration: 0.2 }, 0)
    .fromTo(".fridge__body", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, ease: "none" }, 0.04)
    // la porte s'entrouvre, un filet de lumière
    .fromTo(".fridge__door", { rotationY: 0 }, { rotationY: 16, duration: 0.35, ease: E("power2.out") }, 0.05)
    .fromTo(".fridge__glow", { opacity: 0 }, { opacity: 0.7, duration: 0.3, ease: E("none") }, 0.1)
    // la porte fermée pivote jusqu'à être de profil…
    .to(".fridge__door", { rotationY: 90, duration: 0.6, ease: E("power2.in") }, 0.45)
    .to(".fridge__glow", { opacity: 1, duration: 0.5, ease: E("none") }, 0.6)
    // …et la porte ouverte prend le relais en 3D (même charnière) avec un petit rebond
    .fromTo(".fridge__door-open", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, ease: "none", immediateRender: true }, 1.05)
    .fromTo(".fridge__door-open", { rotationY: -90 }, { rotationY: 0, duration: 0.7, ease: E("back.out(1.5)") }, 1.05)
        // la tomate parle
    .fromTo(".fridge__bubble", { autoAlpha: 0, scale: reduce ? 1 : 0.5, transformOrigin: "100% 60%" },
      { autoAlpha: 1, scale: 1, duration: 0.45, ease: E("back.out(2)") }, 1.75)
    .to({}, { duration: 0.3 });

  /* ---------- SECTION 2 : point de blocage du quiz ---------- */
  quiz.lockST = ScrollTrigger.create({ trigger: "#quiz", start: "bottom bottom" });

  /* ---------- SECTION 3 : podium → personnage → tomate (au scroll) ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s3", start: "top top", end: "+=160%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  })
    .from(".s3__podium", { y: () => vh() * 0.7, autoAlpha: 0, duration: 1, ease: E("power3.out") })
    .from(".s3__perso", { y: () => vh() * 0.9, autoAlpha: 0, duration: 1, ease: E("back.out(1.2)") }, "+=0.2")
    .add(popTl(".s3__tomato", ".s3__bubble", reduce), "+=0.2")
    .from(".s3__text", { autoAlpha: 0, y: 14, duration: 0.5, ease: E("power2.out") }, "<0.3")
    .to({}, { duration: 0.4 });

  /* ---------- SECTION 4 : le savais-tu (au scroll) ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s4", start: "top top", end: "+=100%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  })
    .add(popTl(".s4__tomato", ".s4__bubble", reduce))
    .from(".s4__title", { autoAlpha: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.85, transformOrigin: "0% 50%", duration: 0.7, ease: E("back.out(1.8)") }, "+=0.2")
    .to({}, { duration: 0.3 });

  /* ---------- SECTION 5 : montagne de sacs → titre → tomate ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s5", start: "top top", end: "+=480%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  })
    .from(bags, {                                                  // les sacs tombent du ciel
      y: () => -vh() * 1.3, rotation: (i) => Number(bags[i].dataset.rot) + (i % 2 ? 30 : -30),
      duration: 1.3, ease: E("bounce.out"), stagger: 0.14
    })
    .from(".s5__title", { y: () => -vh(), duration: 1, ease: E("back.out(1.8)") }, "+=0.2")
    .add(popTl(".s5__tomato", ".s5__pop .bubble", reduce), "+=0.2")
    .to({}, { duration: 0.4 });

  /* ---------- SECTION 6 : tomate → 250 éléments → ticket ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s6", start: "top top", end: "+=240%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  })
    .add(popTl(".s6__tomato", ".s6__pop .bubble", reduce))
    .from(tms, { scale: 0, autoAlpha: 0, duration: 0.3, ease: E("back.out(3)"), stagger: 0.022 }, "+=0.2")
    .from(".s6__ticket", { x: () => vw() * 0.45, rotation: 28, autoAlpha: 0, duration: 1, ease: E("power3.out") }, "+=0.2")
    .to({}, { duration: 0.4 });

  /* ---------- SECTIONS 7 → 8 : dézoom puis défilement horizontal ---------- */
  const world = $(".world");
  const cam = () => {
    const W = vw(), H = vh();
    const step = $(".step--conso"), b = $(".bldg");
    const bw = b.offsetWidth, bh = b.offsetHeight;
    const bx = step.offsetLeft - bw / 2;              // .step est centré par translateX(-50%)
    const by = step.offsetTop;
    let s0, X0, Y0, x1;
    if (isMobile) {
      s0 = Math.min((H * 0.42) / bh, (W * 0.8) / bw);
      X0 = (W - s0 * bw) / 2; Y0 = H * 0.5;
      x1 = W / 2 - step.offsetLeft;                   // immeuble centré
    } else {
      s0 = Math.min((H * 0.8) / bh, (W * 0.44) / bw);
      X0 = W * 0.5; Y0 = (H - s0 * bh) / 2 + H * 0.02;
      x1 = W * 0.07 - bx;                             // immeuble sur la gauche
    }
    return { c0: { x: X0 - s0 * bx, y: Y0 - s0 * by, s: s0 }, c1: { x: x1, y: 0 }, c2: { x: 0 } };
  };
  const others = [".world__band", ".step--prod", ".step--transfo", ".step--distri", ".step__pct"];

  gsap.timeline({
    scrollTrigger: {
      trigger: ".s78", start: "top top", end: () => "+=" + vh() * (isMobile ? 4.4 : 3.8),
      scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true
    }
  })
    .to({}, { duration: 0.8 })                                                    // temps pour jouer avec le curseur
    .fromTo(world,
      { x: () => cam().c0.x, y: () => cam().c0.y, scale: () => cam().c0.s },
      { x: () => cam().c1.x, y: () => cam().c1.y, scale: 1, duration: 1.4, ease: E("power2.inOut"), immediateRender: true }, 0.8)
    .to(".ui7", { autoAlpha: 0, y: -30, duration: 0.45, ease: E("power1.in") }, 0.8)
    .fromTo(".stage", { backgroundColor: "#f5ece3" }, { backgroundColor: "#f8b7b3", duration: 1, ease: E("none") }, 1.0)
    .fromTo(others, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: E("none"), immediateRender: true }, 1.3)
    .fromTo(".ui8", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: E("power2.out") }, 1.8)
    .to(world, { x: () => cam().c2.x, duration: 3.2, ease: reduce ? "steps(3)" : "none" }, 2.4)
    .to({}, { duration: 0.4 });

  /* ---------- SECTION 9 : un cran de scroll = un élément qui tombe ---------- */
  const s9 = gsap.timeline({
    scrollTrigger: {
      trigger: ".s9", start: "top top", end: "+=240%", scrub: reduce ? true : 0.5, pin: true, anticipatePin: 1,
      snap: reduce ? false : { snapTo: "labelsDirectional", duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: "power1.inOut" }
    }
  }).addLabel("depart");
  [".s9__tom", ".s9__bldg", ".s9__car"].forEach((sel, i) => {
    s9.from(sel, { y: () => -vh() * 1.1, duration: 0.7, ease: E("power2.in") })
      .to(sel, { y: -16, scaleY: 1.04, duration: 0.14, ease: E("power1.out"), transformOrigin: "50% 100%" })
      .to(sel, { y: 0, scaleY: 1, duration: 0.2, ease: E("power1.in") })
      .addLabel("pose" + i)
      .to({}, { duration: 0.25 });
  });
  s9.from([".s9__text", ".s9__pop"], { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.15, ease: E("power2.out") })
    .addLabel("texte")
    .to({}, { duration: 0.2 });

  /* ---------- SECTIONS 10 et 11 (conseils 01 et 02) : bloquées le temps de jouer ---------- */
  [".s10", ".s11"].forEach(sel => {
    const el = $(sel);
    ScrollTrigger.create({
      trigger: el, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      start: () => (el.offsetHeight > vh() ? "bottom bottom" : "top top"),
      end: "+=100%"
    });
  });

  /* ---------- SECTION 12 : apparition progressive des textes ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s12", start: "top top", end: "+=130%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  })
    .from(".s12 .rv", { autoAlpha: 0, y: reduce ? 0 : (i) => (i === 0 ? 40 : 28), duration: 0.8, stagger: 0.5, ease: E("power2.out") })
    .to({}, { duration: 0.3 });

  /* ---------- SECTION 13 : popup de la tomate ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s13", start: "top top", end: "+=100%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  }).add(popTl(".s13__tomato", ".s13__bubble", reduce)).to({}, { duration: 0.3 });

  /* ---------- SECTION 14 : popup final (plus doux) ---------- */
  gsap.timeline({
    scrollTrigger: { trigger: ".s14", start: "top top", end: "+=100%", scrub: reduce ? true : 0.6, pin: true, anticipatePin: 1 }
  }).add(popTl(".s14__plate", ".s14__bubble", reduce, true)).to({}, { duration: 0.3 });

  return () => { quiz.lockST = null; };
});

/* Bouton « remonter tout en haut » */
$(".totop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMQ.matches ? "auto" : "smooth" });
  setTimeout(() => $(".s1__logo").focus({ preventScroll: true }), reduceMQ.matches ? 0 : 1200);
});

/* ---------------------------------------------------------
   Mesures et rafraîchissements
   --------------------------------------------------------- */
quizMeasure();
quizGoTo(0, false);
window.addEventListener("resize", () => quizMeasure());
if (document.fonts) document.fonts.ready.then(() => { quizMeasure(); ScrollTrigger.refresh(); });
window.addEventListener("load", () => { quizMeasure(); ScrollTrigger.refresh(); });
