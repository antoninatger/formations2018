// Plus rien de propre à cette intervention : la liste qu'on coche en salle est devenue un
// widget du moteur (famille « liste-a-cocher », 7 septembre), monté depuis le balisage de
// la diapo et remis à zéro avec « Revoir depuis le début ».
const Deck = createDeckEngine({
  storagePrefix: 'fnrhetoric',
  extraEditCandidateSelectors: ['.two-imgs > .imgcard', '.persona-grid > .persona', '.img-grid > .imgcard', '.links-row > .gamelink', '.tech-grid > .techcard'],
});

window.Deck = Deck;
Deck.init();

// Numéro de la diapo, en bas à gauche (18 octobre), le même que dans « Arnaques en ligne ».
// Antonin : « rajoute des numérotations sur toutes les slides de toutes les formations ».
// Le numéro suit l'ordre des diapos dans cette formation (une diapo de série prend donc
// sa place ici, pas celle qu'elle a ailleurs) ; il est recalculé à chaque changement de diapo.
// L'ancien petit compteur #slidenum, s'il existe, est masqué pour ne pas afficher deux numéros.
(function () {
  var ancien = document.getElementById('slidenum');
  if (ancien) ancien.style.display = 'none';
  var badge = document.createElement('div');
  badge.id = 'num-diapo';
  badge.style.cssText = 'position:fixed;left:14px;bottom:12px;z-index:30;padding:4px 12px;border-radius:10px;' +
    'background:rgba(11,18,32,.75);border:1px solid rgba(255,255,255,.15);color:#eef2fb;' +
    "font:800 20px 'Nunito',sans-serif;pointer-events:none";
  document.body.appendChild(badge);
  var deck = document.getElementById('deck');
  function maj() {
    var diapos = Array.prototype.slice.call(deck.querySelectorAll('section.slide'));
    var i = diapos.indexOf(deck.querySelector('section.slide.active'));
    badge.textContent = i < 0 ? '' : (i + 1) + ' / ' + diapos.length;
  }
  new MutationObserver(maj).observe(deck, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  maj();
})();

// Textes et photos plus grands (27 novembre), repris de la formation universitaire, dont la partie
// rhétorique est en série avec celle-ci : Antonin veut les mêmes changements des deux côtés.
// Antonin : « tous les textes, quand c'est possible, doivent être plus grands » ; « de manière
// générale, photo plus grande, texte plus grand ».
// À l'affichage de chaque diapo, tout son contenu (textes, photos, schémas) est agrandi d'un même
// facteur, autour de son centre, jusqu'à remplir la zone sûre de l'écran (la bande 16:9 du milieu,
// que la projection ne coupe jamais) : rien ne se chevauche qui ne se chevauchait pas, rien ne
// sort de la page. Plafond : une fois et demie. Une diapo déjà pleine ne bouge pas.
// Affichage seulement : rien n'est écrit dans les diapos (une feuille de style du document,
// recalculée à chaque diapo), les diapos de série restent identiques dans les autres formations,
// et le mode édition montre la diapo telle qu'elle est enregistrée.
// Laissées telles quelles : les diapos dont le contenu grandit pendant la séance (réponses
// tapées, nuages de mots), celles qui ont leur propre mise en page (alphabet, sophismes, quiz
// « complot ou théorie du complot »).
(function () {
  var deck = document.getElementById('deck');
  if (!deck) return;
  var feuille = document.createElement('style');
  feuille.id = 'ed-agrandir';
  document.head.appendChild(feuille);
  var ZONE = { g: 155, d: 1770, h: 40, b: 880 };
  var PLAFOND = 1.5;
  var EXCLUES = '.wreponse, .wpoll[data-telephone="textes"], .wpoll[data-telephone="mots"], .ed-props-soph, iframe, [class*="duel"]';

  function horsContenu(el) {
    var c = typeof el.className === 'string' ? el.className : '';
    return /(^|\s)(ed-|widget-ctl|slide-comment|speaker-notes)/.test(c) || el.tagName === 'SCRIPT' || el.tagName === 'STYLE';
  }
  function boite(slide) {
    var sr = slide.getBoundingClientRect();
    var k = sr.width / slide.offsetWidth || 1;
    var b = null;
    function ajouter(el) {
      if (horsContenu(el) || el.hidden) return;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
      var r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) {
        var x1 = (r.left - sr.left) / k, y1 = (r.top - sr.top) / k, x2 = (r.right - sr.left) / k, y2 = (r.bottom - sr.top) / k;
        b = b ? { x1: Math.min(b.x1, x1), y1: Math.min(b.y1, y1), x2: Math.max(b.x2, x2), y2: Math.max(b.y2, y2) } : { x1: x1, y1: y1, x2: x2, y2: y2 };
      }
      if (cs.overflow === 'visible') Array.prototype.forEach.call(el.children, ajouter);
    }
    Array.prototype.forEach.call(slide.children, ajouter);
    return b;
  }
  // La diapo qui s'en va garde son agrandissement le temps de son fondu (29 novembre).
  var courante = '', sortante = '', idCourant = null, minuteur = null;
  function ecrire() { feuille.textContent = sortante + (sortante && courante ? '\n' : '') + courante; }
  // La règle ne dépend pas de .active : quand on change de diapo, celle d'avant la garde 0,9 s.
  function garder() {
    if (!courante) return;
    sortante = courante; courante = '';
    clearTimeout(minuteur); minuteur = setTimeout(function () { sortante = ''; ecrire(); }, 900);
  }
  function poser(r, id) {
    if (id !== idCourant) { garder(); idCourant = id; }
    courante = r; ecrire();
  }
  function calculer(slide) {
    poser('', slide && slide.id);
    if (!slide || !slide.id || slide.classList.contains('editing') || slide.classList.contains('quiz-complot')) return;
    if (slide.id === 's-alpha' || slide.querySelector(EXCLUES)) return;
    void slide.offsetWidth;
    var b = boite(slide);
    if (!b) return;
    var w = b.x2 - b.x1, h = b.y2 - b.y1;
    var zw = ZONE.d - ZONE.g, zh = ZONE.b - ZONE.h;
    var f = Math.min(PLAFOND, zw / w, zh / h);
    if (!(f > 1.04)) return;
    f = Math.floor(f * 100) / 100;
    var C = { x: slide.offsetWidth / 2, y: slide.offsetHeight / 2 };
    var c = { x: (b.x1 + b.x2) / 2, y: (b.y1 + b.y2) / 2 };
    function borne(v, mi, ma) { return Math.max(mi, Math.min(ma, v)); }
    var cx = borne(C.x + f * (c.x - C.x), ZONE.g + f * w / 2, ZONE.d - f * w / 2);
    var cy = borne(C.y + f * (c.y - C.y), ZONE.h + f * h / 2, ZONE.b - f * h / 2);
    var tx = Math.round(cx - C.x - f * (c.x - C.x)), ty = Math.round(cy - C.y - f * (c.y - C.y));
    poser('#deck #' + CSS.escape(slide.id) + ':not(.editing){scale:' + f + ';translate:' + tx + 'px ' + ty + 'px;transform-origin:50% 50%}', slide.id);
  }
  function active() { return deck.querySelector('section.slide.active'); }
  var prevu = false;
  function bientot() {
    if (prevu) return;
    prevu = true;
    // Après « les photos à la taille de l'écran », qui place les photos au même moment.
    requestAnimationFrame(function () { requestAnimationFrame(function () { prevu = false; calculer(active()); }); });
  }
  var derniere = null, enEdition = false;
  new MutationObserver(function () {
    var s = active();
    var ed = !!(s && s.classList.contains('editing'));
    if (s !== derniere || ed !== enEdition) { derniere = s; enEdition = ed; bientot(); }
  }).observe(deck, { subtree: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(bientot).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  deck.addEventListener('load', function (e) { if (e.target.tagName === 'IMG' && e.target.closest('section.slide.active')) bientot(); }, true);
  window.addEventListener('resize', bientot);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(bientot);
  bientot();
  window.Agrandir = { calculer: calculer, bientot: bientot, effacer: function () { var s = active(); if (s && s.id !== idCourant) { garder(); idCourant = s.id; } courante = ''; ecrire(); } };
})();

// Le jeu des 4 manières de débattre (27 novembre). Un clic sur l'étiquette d'un personnage fait défiler
// les rôles, un clic sur la flèche fait défiler les sens ; « Valider avec la classe » corrige.
// Rien n'est enregistré : c'est l'état de la séance. Les bonnes réponses sont dans data-bon.
(function () {
  var ROLES = ['', 'Orateur', 'Interlocuteur', 'Auditoire', 'Auditoire = Interlocuteur', 'Orateur et interlocuteur'];
  var SENS = [['', '?'], ['convainc', '→'], ['s’influencent', '⇄'], ['convaincre le public', '↓'], ['joute verbale', '⚔']];
  function poserFleche(b, v) {
    var k = 0; SENS.forEach(function (x, i) { if (x[0] === v) k = i; });
    b.setAttribute('data-val', SENS[k][0]);
    b.querySelector('b').textContent = SENS[k][1];
    b.querySelector('small').textContent = SENS[k][0] || 'sens';
  }
  function poserRole(b, v) { b.setAttribute('data-val', v); b.textContent = v || '?'; }
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.jeu-debat button, .jd-valider');
    if (!b || b.closest('.slide.editing')) return;
    e.stopPropagation(); e.preventDefault();
    var slide = b.closest('section.slide'), jeu = slide.querySelector('.jeu-debat');
    if (b.classList.contains('jd-valider')) {
      if (jeu.hasAttribute('data-valide')) {          // second clic : on recommence
        jeu.removeAttribute('data-valide');
        jeu.querySelectorAll('.jd-role').forEach(function (r) { poserRole(r, ''); r.parentNode.classList.remove('jd-ok', 'jd-ko'); });
        jeu.querySelectorAll('.jd-fleche').forEach(function (f) { poserFleche(f, ''); f.parentNode.classList.remove('jd-ok', 'jd-ko'); });
        b.textContent = 'Valider avec la classe'; return;
      }
      jeu.setAttribute('data-valide', '');
      jeu.querySelectorAll('.jd-role, .jd-fleche').forEach(function (x) {
        var ok = x.getAttribute('data-val') === x.getAttribute('data-bon');
        x.parentNode.classList.toggle('jd-ok', ok); x.parentNode.classList.toggle('jd-ko', !ok);
        x.parentNode.querySelector('.jd-verdict').textContent = ok ? '✓' : '✗';
        if (!ok) { if (x.classList.contains('jd-fleche')) poserFleche(x, x.getAttribute('data-bon')); else poserRole(x, x.getAttribute('data-bon')); }
      });
      b.textContent = 'Recommencer'; return;
    }
    if (jeu.hasAttribute('data-valide')) return;
    if (b.classList.contains('jd-fleche')) {
      var k = 0; SENS.forEach(function (x, i) { if (x[0] === b.getAttribute('data-val')) k = i; });
      poserFleche(b, SENS[(k + 1) % SENS.length][0]);
    } else {
      var i = ROLES.indexOf(b.getAttribute('data-val'));
      poserRole(b, ROLES[(i + 1) % ROLES.length]);
    }
  }, true);
})();

// Le jeu des acteurs (29 novembre). Antonin : « Les 3 boutons, auditeur, orateur et public. Et soit tu
// cliques dessus pour les activer… tu cliques sur un, tu gardes appuyé, tu vas vers un autre, pour mettre
// la direction d'influence. Et il faut valider à chaque fois. »
//  - .jeu-acteurs[data-mode=theorie] : un clic active / désactive un acteur ; appuyer sur un acteur et
//    glisser jusqu'à un autre trace une flèche d'influence (un clic sur une flèche l'efface) ;
//  - .jeu-acteurs[data-mode=exemple] : un clic sur un personnage fait défiler les rôles ; même glisser ;
//  - .ja-valider corrige (data-bon-actif, data-bon-role, data-bon-fleches), puis « Recommencer ».
// Et, sur les diapos d'exemples : .choix-rhet (un bouton fait défiler les 4 manières, Valider corrige),
// .ex-bascule (un clic sur le texte passe à la situation suivante) ; .carre-rhet (1er clic : le carré se
// retourne, 2e clic : le texte apparaît). Rien n'est enregistré : tout l'état est en data-ed-* ou ed-*.
(function () {
  var st = document.createElement('style');
  st.textContent = [
    '.slide .jeu-acteurs{position:absolute;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.slide .jeu-acteurs .ja-noeud{position:absolute;transform:translate(-50%,-50%);z-index:2;cursor:pointer;font:inherit;color:var(--tx);',
    '  background:var(--panel);border:3px solid var(--c,var(--acc));border-radius:22px;box-shadow:0 12px 30px rgba(0,0,0,.35);transition:opacity .2s,background .2s,box-shadow .2s}',
    '.slide .jeu-acteurs .ja-o{--c:#f5b942}.slide .jeu-acteurs .ja-i{--c:#4fc3f7}.slide .jeu-acteurs .ja-p{--c:#b388ff}',
    '.slide .jeu-acteurs[data-mode=theorie] .ja-noeud{padding:18px 34px;font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:34px;line-height:1.1;white-space:nowrap;',
    '  border-style:dashed;opacity:.5}',
    '.slide .jeu-acteurs[data-mode=theorie] .ja-noeud[data-ed-actif]{border-style:solid;opacity:1;background:color-mix(in srgb,var(--c) 28%,var(--panel));box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 30%,transparent),0 12px 30px rgba(0,0,0,.35)}',
    '.slide .jeu-acteurs .ja-pers{--c:var(--acc);display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 26px 18px;min-width:220px}',
    '.slide .jeu-acteurs .ja-emoji{font-size:64px;line-height:1}',
    '.slide .jeu-acteurs .ja-nom{font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:30px;line-height:1.1}',
    '.slide .jeu-acteurs .ja-role{display:inline-block;min-width:150px;padding:6px 16px;border-radius:999px;background:var(--panel2);border:2px solid var(--bord);font-weight:800;font-size:24px}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-role] .ja-role>span{display:none}',
    '.slide .jeu-acteurs .ja-role[data-ed-role]::after{content:attr(data-ed-role)}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-role] .ja-role{border-color:var(--acc);color:var(--acc)}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict=ok]{border-color:var(--ok)!important}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict=ko]{border-color:var(--ko)!important}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict]::after{position:absolute;top:-18px;right:-18px;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    '  font-size:24px;font-weight:900;color:#fff;opacity:1}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict=ok]::after{content:"✓";background:var(--ok)}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict=ko]::after{content:"✗";background:var(--ko)}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict]{opacity:1}',
    '.slide .jeu-acteurs .ja-noeud[data-ed-verdict=ko] .ja-role{border-color:var(--ko);color:var(--ko)}',
    '.slide .jeu-acteurs .ed-ja-svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;z-index:1;pointer-events:none}',
    '.slide .jeu-acteurs .ed-ja-svg .ed-ja-hit{pointer-events:stroke;cursor:pointer}',
    '.slide .ja-bas .ja-valider,.slide .choix-rhet button{font:inherit;font-family:"Baloo 2","Nunito",sans-serif;font-weight:700;font-size:28px;cursor:pointer;',
    '  padding:12px 40px;border-radius:999px;border:0;background:var(--acc);color:#0b1220;box-shadow:0 10px 26px rgba(0,0,0,.35)}',
    '.slide .ja-bas .ja-valider[data-ed-fait]>span{display:none}',
    '.slide .ja-bas .ja-valider[data-ed-fait=ok]::after{content:"✓   Recommencer"}',
    '.slide .ja-bas .ja-valider[data-ed-fait=ko]::after{content:"✗   Recommencer"}',
    '.slide .ja-bas .ja-valider[data-ed-fait=ok]{background:var(--ok);color:#fff}',
    '.slide .ja-bas .ja-valider[data-ed-fait=ko]{background:var(--ko);color:#fff}',
    '.slide .choix-rhet{display:flex;justify-content:center;align-items:center;gap:22px}',
    '.slide .choix-rhet .cr-choix{min-width:300px;background:var(--panel);color:var(--tx);border:3px solid var(--acc)}',
    '.slide .choix-rhet .cr-choix[data-ed-val]>span,.slide .choix-rhet .cr-valider[data-ed-fait]>span{display:none}',
    '.slide .choix-rhet .cr-choix[data-ed-val]::after{content:attr(data-ed-val)}',
    '.slide .choix-rhet .cr-choix[data-ed-verdict=ok]{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 25%,var(--panel))}',
    '.slide .choix-rhet .cr-choix[data-ed-verdict=ok]::after{content:"✓  " attr(data-ed-val)}',
    '.slide .choix-rhet .cr-choix[data-ed-verdict=ko]{border-color:var(--ko)}',
    '.slide .choix-rhet .cr-choix[data-ed-verdict=ko]::after{content:"✗  " attr(data-ed-val) "   →   " attr(data-ed-bon)}',
    '.slide .choix-rhet .cr-valider[data-ed-fait]::after{content:"Recommencer"}',
    '.slide .ex-photo{display:flex;justify-content:center}',
    '.slide .ex-photo img{height:100%;width:auto;max-width:100%;object-fit:contain;border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,.35)}',
    '.slide.ex-rhet:not(.editing) .ex-texte{font-size:34px;line-height:1.35}',
    '.slide.ex-rhet:not(.editing) .ex-texte.ex-fort{font-weight:700;font-size:38px}',
    '.slide.ex-rhet:not(.editing) .ex-question{font-size:34px;font-weight:700;color:var(--acc)}',
    '.slide .ex-bascule p{text-align:center;margin:0 auto;max-width:none!important}',
    '.slide.ex-rhet:not(.editing) .ex-bascule{left:12%!important;width:76%!important;max-width:none!important}',
    '.slide .ex-bascule{cursor:pointer}',
    '.slide.ex-rhet:not(.editing):not([data-ed-bascule]) .ex-apres{display:none!important}',
    '.slide.ex-rhet:not(.editing)[data-ed-bascule] .ex-avant{display:none!important}',
    '.slide .carres-rhet{display:flex;justify-content:center;align-items:flex-start;gap:44px;perspective:1600px}',
    '.slide .carre-rhet{position:relative;display:grid;width:360px;min-height:360px;padding:0;border:0;background:none;font:inherit;color:var(--tx);cursor:pointer;',
    '  transform-style:preserve-3d;transition:transform .6s cubic-bezier(.3,.7,.3,1)}',
    '.slide .carre-rhet.cr-ethos{--c:#f5b942}.slide .carre-rhet.cr-pathos{--c:#ff6b8b}.slide .carre-rhet.cr-logos{--c:#4fc3f7}',
    '.slide .carre-rhet>span{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:24px;box-shadow:0 16px 40px rgba(0,0,0,.4)}',
    '.slide .carre-rhet .crr-dos{background:linear-gradient(135deg,color-mix(in srgb,var(--c) 85%,#000),color-mix(in srgb,var(--c) 45%,#000));',
    '  display:flex;align-items:center;justify-content:center}',
    '.slide .carre-rhet .crr-dos::after{content:"?";font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:150px;color:rgba(255,255,255,.35)}',
    '.slide .carre-rhet .crr-face{transform:rotateY(180deg);background:var(--panel);border:3px solid var(--c);display:flex;flex-direction:column;align-items:center;justify-content:center;',
    '  gap:16px;padding:26px 24px;text-align:center}',
    '.slide .carre-rhet .crr-nom{font-family:"Baloo 2","Nunito",sans-serif;font-weight:800;font-size:58px;line-height:1;color:var(--c)}',
    '.slide .carre-rhet .crr-texte{display:flex;flex-direction:column;gap:12px;opacity:0;max-height:0;overflow:hidden;transition:opacity .4s}',
    '.slide .carre-rhet[data-ed-etape="2"] .crr-texte{opacity:1;max-height:none;overflow:visible}',
    '.slide .carre-rhet .crr-def{font-weight:800;font-size:24px;line-height:1.25}',
    '.slide .carre-rhet .crr-expl{font-weight:600;font-size:20px;line-height:1.4;color:var(--mu-diapo)}',
    '.slide .carre-rhet[data-ed-etape]{transform:rotateY(180deg)}',
    '.slide.editing .carre-rhet{transform:none}.slide.editing .carre-rhet>span{position:static;transform:none;backface-visibility:visible}',
    '.slide.editing .carre-rhet .crr-texte{opacity:1;max-height:none}'
  ].join('\n');
  document.head.appendChild(st);

  var SVGNS = 'http://www.w3.org/2000/svg', uid = 0;
  var ROLES = ['?', 'Orateur', 'Interlocuteur', 'Audience'];
  var TYPES = ['Monologue', 'Délibération', 'Compétition', 'Conflit'];
  var VERT = '#3ecf8e', ROUGE = '#ff5c6c', BLANC = 'rgba(255,255,255,.85)', JAUNE = '#ffd23f';
  // un éclair (A~B) n'a pas de sens : A~B et B~A sont la même réponse
  function norme(k) { if (k.indexOf('~') < 0) return k; var p = k.split('~').sort(); return p[0] + '~' + p[1]; }

  function fleches(w) { if (!w._ja) w._ja = { f: [] }; return w._ja.f; }
  function noeud(w, id) { return w.querySelector('.ja-noeud[data-id="' + id + '"]'); }
  // attr() ne lit que l'élément lui-même : le rôle est posé sur le bouton (pour corriger) et sur son étiquette (pour l'afficher)
  function poserRole(n, r) {
    var e = n.querySelector('.ja-role');
    if (r) { n.setAttribute('data-ed-role', r); e.setAttribute('data-ed-role', r); } else { n.removeAttribute('data-ed-role'); e.removeAttribute('data-ed-role'); }
  }
  function valide(w) { var b = w.closest('section.slide').querySelector('.ja-valider'); return b && b.hasAttribute('data-ed-fait'); }

  function svgDe(w) {
    var s = w.querySelector(':scope > .ed-ja-svg');
    if (!s) {
      s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('class', 'ed-ja-svg');
      var k = ++uid, defs = document.createElementNS(SVGNS, 'defs');
      [['b', BLANC], ['v', VERT], ['r', ROUGE]].forEach(function (c) {
        var m = document.createElementNS(SVGNS, 'marker');
        m.setAttribute('id', 'ed-ja-m' + k + c[0]); m.setAttribute('viewBox', '0 0 10 10'); m.setAttribute('refX', '8'); m.setAttribute('refY', '5');
        m.setAttribute('markerWidth', '4'); m.setAttribute('markerHeight', '4'); m.setAttribute('orient', 'auto-start-reverse');
        var p = document.createElementNS(SVGNS, 'path'); p.setAttribute('d', 'M0,0 L10,5 L0,10 z'); p.setAttribute('fill', c[1]);
        m.appendChild(p); defs.appendChild(m);
      });
      s.appendChild(defs); s._k = k; w.insertBefore(s, w.firstChild);
    }
    s.setAttribute('viewBox', '0 0 ' + w.offsetWidth + ' ' + w.offsetHeight);
    return s;
  }
  function centre(n) { return { x: n.offsetLeft, y: n.offsetTop, hw: n.offsetWidth / 2 + 10, hh: n.offsetHeight / 2 + 10 }; }
  function bord(c, dx, dy) { var t = Math.min(dx ? c.hw / Math.abs(dx) : 1e9, dy ? c.hh / Math.abs(dy) : 1e9); return { x: c.x + dx * t, y: c.y + dy * t }; }
  function trait(s, a, b, dec, coul, tirets, cle) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, ox = -uy * dec, oy = ux * dec;
    var p = a.hw ? bord(a, ux, uy) : a, q = b.hw ? bord(b, -ux, -uy) : b;
    var l = document.createElementNS(SVGNS, 'line');
    l.setAttribute('x1', p.x + ox); l.setAttribute('y1', p.y + oy); l.setAttribute('x2', q.x + ox); l.setAttribute('y2', q.y + oy);
    l.setAttribute('stroke', coul); l.setAttribute('stroke-width', '9'); l.setAttribute('stroke-linecap', 'round');
    if (tirets) l.setAttribute('stroke-dasharray', '4 18');
    l.setAttribute('marker-end', 'url(#ed-ja-m' + s._k + (coul === VERT ? 'v' : coul === ROUGE ? 'r' : 'b') + ')');
    s.appendChild(l);
    if (cle) {
      var h = l.cloneNode(); h.removeAttribute('marker-end'); h.removeAttribute('stroke-dasharray');
      h.setAttribute('stroke', 'transparent'); h.setAttribute('stroke-width', '36'); h.setAttribute('class', 'ed-ja-hit'); h.setAttribute('data-f', cle);
      s.appendChild(h);
    }
  }
  function eclair(s, a, b, coul, cle) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    var p = bord(a, ux, uy), q = bord(b, -ux, -uy), n = 7, pts = [];
    for (var i = 0; i <= n; i++) {
      var k = i / n, o = (i === 0 || i === n) ? 0 : (i % 2 ? 22 : -22);
      pts.push((p.x + (q.x - p.x) * k - uy * o) + ',' + (p.y + (q.y - p.y) * k + ux * o));
    }
    var l = document.createElementNS(SVGNS, 'polyline');
    l.setAttribute('points', pts.join(' ')); l.setAttribute('fill', 'none'); l.setAttribute('stroke', coul);
    l.setAttribute('stroke-width', '9'); l.setAttribute('stroke-linejoin', 'round'); l.setAttribute('stroke-linecap', 'round');
    s.appendChild(l);
    if (cle) {
      var h = document.createElementNS(SVGNS, 'line');
      h.setAttribute('x1', p.x); h.setAttribute('y1', p.y); h.setAttribute('x2', q.x); h.setAttribute('y2', q.y);
      h.setAttribute('stroke', 'transparent'); h.setAttribute('stroke-width', '60'); h.setAttribute('class', 'ed-ja-hit'); h.setAttribute('data-f', cle);
      s.appendChild(h);
    }
  }
  function dessiner(w, temp) {
    var s = svgDe(w); [].slice.call(s.querySelectorAll('line, polyline')).forEach(function (l) { l.remove(); });
    var f = fleches(w).map(norme), corr = w._ja.corr && w._ja.corr.map(norme);
    var tout = f.slice(); if (corr) corr.forEach(function (x) { if (tout.indexOf(x) < 0) tout.push(x); });
    tout.forEach(function (k) {
      var ab = k.split(/[>~]/), A = noeud(w, ab[0]), B = noeud(w, ab[1]); if (!A || !B) return;
      var dbl = tout.indexOf(ab[1] + '>' + ab[0]) >= 0, coul = BLANC, tir = false;
      if (corr) { var bon = corr.indexOf(k) >= 0, mis = f.indexOf(k) >= 0; coul = bon ? VERT : ROUGE; tir = bon && !mis; }
      if (k.indexOf('~') > 0) { eclair(s, centre(A), centre(B), corr ? coul : JAUNE, corr ? null : k); return; }
      trait(s, centre(A), centre(B), dbl ? 16 : 0, coul, tir, corr ? null : k);
    });
    if (temp) trait(s, centre(temp.n), { x: temp.x, y: temp.y }, 0, BLANC, true, null);
  }
  function local(w, e) { var r = w.getBoundingClientRect(), k = r.width / w.offsetWidth || 1; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; }

  function basculerFleche(w, a, b) {
    var f = fleches(w), k = a + '>' + b, i = f.indexOf(k);
    if (i >= 0) f.splice(i, 1); else f.push(k);
    if (w.getAttribute('data-mode') === 'theorie' && i < 0) { noeud(w, a).setAttribute('data-ed-actif', ''); noeud(w, b).setAttribute('data-ed-actif', ''); }
    dessiner(w);
  }
  function clicNoeud(w, n) {
    var id = n.getAttribute('data-id');
    if (w.getAttribute('data-mode') === 'theorie') {
      if (n.hasAttribute('data-ed-actif')) {
        n.removeAttribute('data-ed-actif');
        w._ja.f = fleches(w).filter(function (k) { return k.split(/[>~]/).indexOf(id) < 0; });
      } else n.setAttribute('data-ed-actif', '');
    } else {
      var r = ROLES[(ROLES.indexOf(n.getAttribute('data-ed-role') || '?') + 1) % ROLES.length];
      poserRole(n, r === '?' ? '' : r);
    }
    dessiner(w);
  }
  function valider(slide, b) {
    var w = slide.querySelector('.jeu-acteurs'); if (!w) return;
    fleches(w);
    if (b.hasAttribute('data-ed-fait')) {                       // « Recommencer »
      b.removeAttribute('data-ed-fait'); w._ja = { f: [] };
      w.querySelectorAll('.ja-noeud').forEach(function (n) { ['data-ed-actif', 'data-ed-verdict'].forEach(function (a) { n.removeAttribute(a); }); if (n.querySelector('.ja-role')) poserRole(n, ''); });
      dessiner(w); return;
    }
    var tout = true, theo = w.getAttribute('data-mode') === 'theorie';
    w.querySelectorAll('.ja-noeud').forEach(function (n) {
      var ok;
      if (theo) {
        var bon = n.getAttribute('data-bon-actif') === '1'; ok = bon === n.hasAttribute('data-ed-actif');
        if (bon) n.setAttribute('data-ed-actif', ''); else n.removeAttribute('data-ed-actif');
      } else {
        var alt = n.getAttribute('data-bon-role').split('|'), r = n.getAttribute('data-ed-role') || '';
        ok = alt.indexOf(r) >= 0; if (!ok) poserRole(n, alt.join(' / '));
      }
      n.setAttribute('data-ed-verdict', ok ? 'ok' : 'ko'); if (!ok) tout = false;
    });
    var corr = (w.getAttribute('data-bon-fleches') || '').split(',').filter(Boolean).map(norme), f = fleches(w).map(norme);
    if (corr.length !== f.length || corr.some(function (k) { return f.indexOf(k) < 0; })) tout = false;
    w._ja.corr = corr; dessiner(w);
    b.setAttribute('data-ed-fait', tout ? 'ok' : 'ko');
  }
  function choixRhet(slide, c, b) {
    var ch = c.querySelector('.cr-choix'), v = c.querySelector('.cr-valider');
    if (b === ch) {
      if (v.hasAttribute('data-ed-fait')) return;
      ch.setAttribute('data-ed-val', TYPES[(TYPES.indexOf(ch.getAttribute('data-ed-val')) + 1) % TYPES.length]); return;
    }
    if (v.hasAttribute('data-ed-fait')) { razChoix(c); return; }
    if (!ch.hasAttribute('data-ed-val')) return;
    var bon = (slide.hasAttribute('data-ed-bascule') && c.getAttribute('data-bon-2')) || c.getAttribute('data-bon');
    ch.setAttribute('data-ed-bon', bon); ch.setAttribute('data-ed-verdict', ch.getAttribute('data-ed-val') === bon ? 'ok' : 'ko');
    v.setAttribute('data-ed-fait', '');
  }
  function razChoix(c) {
    var ch = c.querySelector('.cr-choix'), v = c.querySelector('.cr-valider');
    ['data-ed-val', 'data-ed-bon', 'data-ed-verdict'].forEach(function (a) { ch.removeAttribute(a); }); v.removeAttribute('data-ed-fait');
  }

  var SEL = '.jeu-acteurs, .ja-bas, .choix-rhet, .ex-bascule, .carre-rhet';
  var glisse = null, apresGlisse = false;
  window.addEventListener('pointerdown', function (e) {
    var z = e.target.closest && e.target.closest(SEL); if (!z || z.closest('.slide.editing')) return;
    e.stopPropagation();
    var n = e.target.closest('.jeu-acteurs .ja-noeud');
    if (n && !valide(n.closest('.jeu-acteurs'))) { glisse = { n: n, w: n.closest('.jeu-acteurs'), x0: e.clientX, y0: e.clientY, bouge: false }; e.preventDefault(); }
  }, true);
  window.addEventListener('pointermove', function (e) {
    if (!glisse) return;
    if (!glisse.bouge && Math.hypot(e.clientX - glisse.x0, e.clientY - glisse.y0) < 8) return;
    glisse.bouge = true; var p = local(glisse.w, e); dessiner(glisse.w, { n: glisse.n, x: p.x, y: p.y });
  }, true);
  window.addEventListener('pointerup', function (e) {
    if (!glisse) return; var g = glisse; glisse = null;
    if (!g.bouge) return;
    apresGlisse = true; setTimeout(function () { apresGlisse = false; }, 400);
    var el = document.elementFromPoint(e.clientX, e.clientY), m = el && el.closest('.ja-noeud');
    if (m && m !== g.n && m.closest('.jeu-acteurs') === g.w) basculerFleche(g.w, g.n.getAttribute('data-id'), m.getAttribute('data-id'));
    else dessiner(g.w);
  }, true);
  window.addEventListener('pointercancel', function () { if (glisse) { var w = glisse.w; glisse = null; dessiner(w); } }, true);

  window.addEventListener('click', function (e) {
    var z = e.target.closest && e.target.closest(SEL); if (!z || z.closest('.slide.editing')) return;
    e.stopPropagation(); e.preventDefault();
    var slide = z.closest('section.slide');
    if (apresGlisse) { apresGlisse = false; return; }
    var b = e.target.closest('.ja-valider'); if (b) { valider(slide, b); return; }
    var w = e.target.closest('.jeu-acteurs');
    if (w) {
      if (valide(w)) return;
      var hit = e.target.closest('.ed-ja-hit');
      // 1er clic sur une flèche : elle devient un éclair ; clic sur un éclair : il s'efface
      if (hit) {
        var f = fleches(w), cle = hit.getAttribute('data-f'), i = -1;
        f.forEach(function (x, n) { if (norme(x) === cle) i = n; });
        if (i >= 0) { if (cle.indexOf('~') > 0) f.splice(i, 1); else { var ab = cle.split('>'); f.splice(i, 1); if (f.map(norme).indexOf(norme(ab[0] + '~' + ab[1])) < 0) f.push(ab[0] + '~' + ab[1]); } }
        dessiner(w); return;
      }
      var n = e.target.closest('.ja-noeud'); if (n) clicNoeud(w, n); return;
    }
    var c = e.target.closest('.choix-rhet'), cb = e.target.closest('.choix-rhet button');
    if (c && cb) { choixRhet(slide, c, cb); return; }
    if (e.target.closest('.ex-bascule')) {
      if (slide.hasAttribute('data-ed-bascule')) slide.removeAttribute('data-ed-bascule'); else slide.setAttribute('data-ed-bascule', '');
      slide.querySelectorAll('.choix-rhet').forEach(razChoix); return;
    }
    var q = e.target.closest('.carre-rhet');
    if (q) { var k = +(q.getAttribute('data-ed-etape') || 0); if (k < 2) q.setAttribute('data-ed-etape', String(k + 1)); }
  }, true);
})();


// Diapos 280 et suivantes (1er décembre). Antonin : « à partir de 280 possibilité de voter en
// ligne téléphone ou ordi ». En mode 📱 Téléphones ou 💻 PC, ces diapos posent leur question au
// public ; les résultats s'affichent dans le cadre du vote éclair. Rien n'est ajouté sur les diapos.
//  - les exemples « .choix-rhet » (le tapis, l'avocat) : les 4 manières ; après la bascule du
//    texte (data-ed-bascule), c'est une nouvelle question, remise à zéro ;
//  - « Endogroupe ou exogroupe ? » : une question par message (le 2e dès qu'il apparaît) ;
//  - « Et celui-ci ? » (la reine Margot) : valide ou pas.
(function () {
  var TYPES = ['Monologue', 'Délibération', 'Compétition', 'Conflit'];
  function montre(slide, n) {
    var el = slide.querySelector('.step[data-order="' + n + '"]');
    return !!(el && el.classList.contains('shown'));
  }
  window.VOTE_QUESTIONS = (window.VOTE_QUESTIONS || []).concat([
    function (slide) {
      if (!slide.querySelector('.choix-rhet')) return null;
      var apres = slide.hasAttribute('data-ed-bascule');
      return { cle: 'maniere' + (apres ? '-2' : ''), type: 'choix',
        titre: 'Monologue, délibération, compétition ou conflit ?', options: TYPES };
    },
    function (slide) {
      if (slide.id !== 'masni-c4-endo-exo') return null;
      var n = montre(slide, 2) ? 2 : 1;
      return { cle: 'endo-exo-' + n, type: 'choix', titre: 'Message ' + n + ' : endogroupe ou exogroupe ?',
        options: ['Endogroupe', 'Exogroupe'] };
    },
    function (slide) {
      if (slide.id !== 'masni-c4-syllogisme-faux') return null;
      return { cle: 'syllogisme', type: 'choix', titre: 'Ce raisonnement est-il valide ?', options: ['Valide', 'Pas valide'] };
    }
  ]);
  // La bascule ne change qu'un attribut data-ed-* : on prévient le vote qu'il doit relire la question.
  // (Sur window : le jeu des acteurs y arrête la propagation du clic.)
  window.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.ex-bascule')) return;
    setTimeout(function () {
      var d = document.getElementById('deck');
      if (d) d.dispatchEvent(new Event('input'));
    }, 30);
  }, true);
})();


// Suite des votes 280+ (1er décembre). Antonin a dit oui aux trois propositions :
//  - exercices Ethos / Logos / Pathos (rh-exo-*) : trois cases à remplir ; chaque argument
//    s'affiche sous sa case ;
//  - « Les adolescents qui écoutent du rock… » : réponse libre, affichée en bas de la diapo ;
//  - « Cinq affirmations, deux camps » : un vote par affirmation (la dernière apparue) ;
//    « Un même évènement, deux complots » : un vote sur les deux versions.
// Les réponses vont dans des zones « ed- », jamais enregistrées ; un clic sur une réponse l'efface.
(function () {
  var st = document.createElement('style');
  st.textContent =
    '.slide .ed-v35{display:flex;flex-wrap:wrap;gap:6px 8px;align-content:flex-start;overflow:hidden}' +
    '.slide .riddle-box:has(.ed-v35){height:auto!important;max-height:none!important;overflow:visible!important}' +
    '.slide .riddle-box .ed-v35{margin-top:10px;max-height:190px}' +
    '.slide>.ed-v35{position:absolute;left:8%;top:80%;width:84%;height:17%;justify-content:center;z-index:3}' +
    '.slide .ed-v35 span{background:rgba(255,255,255,.94);color:#14161c;border-radius:12px;padding:5px 12px;' +
    "font:600 18px/1.3 'Nunito',sans-serif;cursor:pointer;animation:edV35 .35s ease}" +
    '@keyframes edV35{from{opacity:0;transform:translateY(8px)}}' +
    '.slide.editing .ed-v35{display:none}';
  document.head.appendChild(st);
  function zone(parent) {
    var z = parent.querySelector(':scope > .ed-v35');
    if (!z) {
      z = document.createElement('div');
      z.className = 'ed-v35';
      z.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = e.target.closest('span');
        if (s && window.VotePublic && window.VotePublic.masquer) { window.VotePublic.masquer(s.textContent); s.remove(); }
      });
      parent.appendChild(z);
    }
    return z;
  }
  function remplir(z, mots) {
    z.textContent = '';
    mots.slice().reverse().forEach(function (x) {
      var s = document.createElement('span'); s.textContent = x.mot; z.appendChild(s);
    });
  }
  function dernierMontre(slide) {
    var n = 0;
    slide.querySelectorAll('.step.shown[data-order]').forEach(function (el) { n = Math.max(n, +el.getAttribute('data-order') || 0); });
    return n;
  }
  function texte(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  window.VOTE_QUESTIONS = (window.VOTE_QUESTIONS || []).concat([
    function (slide) {
      if (!/^rh-exo-/.test(slide.id)) return null;
      var boites = Array.prototype.slice.call(slide.querySelectorAll('.riddle-box'));
      if (!boites.length) return null;
      var champs = boites.map(function (b) { return texte(b.querySelector('.q .t-fr') || b.querySelector('.q')); });
      return { cle: 'arguments', titre: 'Vos arguments', champs: champs,
        afficher: function (m) {
          var mots = (m && m.mots) || [];
          boites.forEach(function (b, i) {
            remplir(zone(b), mots.filter(function (x) { return (x.champ || 0) === i; }));
          });
        } };
    },
    function (slide) {
      if (slide.id !== 'masni-c4-rock-metal') return null;
      return { cle: 'cloche', type: 'textes', titre: 'Qu’est-ce qui cloche dans ce raisonnement ?',
        afficher: function (m) { remplir(zone(slide), (m && m.mots) || []); } };
    },
    function (slide) {
      if (slide.id !== 'masni-c5-affirmations-us') return null;
      var n = Math.max(1, dernierMontre(slide));
      var aff = texte(slide.querySelector('.step[data-order="' + n + '"] .t-fr'));
      return { cle: 'camp-' + n, type: 'choix', titre: aff + ' Quel camp y croit le plus ?', options: ['Démocrates', 'Républicains'] };
    },
    function (slide) {
      if (slide.id !== 'masni-c5-attentat-trump') return null;
      return { cle: 'attentat', type: 'choix', titre: 'Et vous, vous en pensez quoi ?',
        options: ['Un coup des Républicains', 'Un coup des Démocrates', 'Ni l’un ni l’autre'] };
    }
  ]);
})();
