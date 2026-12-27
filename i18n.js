// Langue de l'interface : le code est écrit en français, on traduit ce qui s'affiche.
const choix = (() => { try { return localStorage.getItem("mots-langue"); } catch { return null; } })()
  || (navigator.language || "en").slice(0,2);
const LANGUE = choix === "fr" || TRADUCTIONS[choix] ? choix : "en";
document.documentElement.lang = LANGUE;
const exacts = new Map(), motifs = [];
if (LANGUE !== "fr"){
  for (const [fr, v] of Object.entries(TRADUCTIONS[LANGUE])){
    if (!fr.includes("{}")) { exacts.set(fr, v); continue; }
    const re = new RegExp("^" + fr.split("{}").map(x => x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("(.*?)") + "$", "s");
    motifs.push({re, v, poids: fr.replace(/\{\}/g,"").length});
  }
  motifs.sort((a,b) => b.poids - a.poids);
}
function traduire(t){
  if (exacts.has(t)) return exacts.get(t);
  for (const m of motifs){
    const g = t.match(m.re);
    if (g){ let i = 1; return m.v.replace(/\{\}/g, () => traduire(g[i++])); }
  }
  return t;
}
if (LANGUE !== "fr"){
  const rendus = new WeakMap();
  const texte = n => {
    if (rendus.get(n) === n.data || n.parentElement?.closest("[data-brut],script,style")) return;
    const t = traduire(n.data);
    rendus.set(n, t);
    if (t !== n.data) n.data = t;
  };
  const passer = racine => {
    if (racine.nodeType === 3) return texte(racine);
    if (racine.nodeType !== 1) return;
    for (const a of ["placeholder","aria-label"])
      for (const e of [racine, ...racine.querySelectorAll(`[${a}]`)]){
        const v = e.getAttribute(a);
        if (v && traduire(v) !== v) e.setAttribute(a, traduire(v));
      }
    const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    while (marcheur.nextNode()) texte(marcheur.currentNode);
  };
  new MutationObserver(l => l.forEach(m => m.type === "characterData" ? texte(m.target) : m.addedNodes.forEach(passer)))
    .observe(document.body, {subtree:true, childList:true, characterData:true});
  passer(document.body);
}
