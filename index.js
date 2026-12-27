const MOTS_FR = `abeille abricot aigle aiguille ancre anneau arbre argent armoire avion balai balcon baleine banane barque bateau bibliothèque bijou bouclier bougie boussole bouteille branche brouillard bureau cabane cadeau cahier caillou camion canard carotte carte cascade casque cerise chaise chameau champignon chanson chapeau château chaussure chemin cheval chèvre citron clé cloche coffre colline colombe comète coquillage corde couronne couteau crayon crocodile cuillère dauphin désert diamant dragon drapeau échelle éclair école écureuil éléphant épée escargot étoile éventail falaise fantôme fenêtre ferme feuille flamme flèche fleur fontaine forêt fourchette fourmi fraise fromage fusée gant gâteau girafe glace grenouille guitare hibou horloge île jardin jouet journal jumelles kangourou lac lampe lanterne lapin lettre lion livre loup lune lunettes maison marteau masque médaille melon miel miroir montagne montre moulin mouton musée navire neige nid nuage océan oiseau olive ombre orage orange oreiller ours palais panier papillon parapluie peigne perle phare piano pierre pinceau pirate plage plume poisson pomme pont porte poupée prairie puits pyramide radeau raisin renard rideau rivière robot rocher roue ruche sable sac savon serpent sifflet singe soleil sorcière souris statue stylo table tambour tapis tasse tigre tiroir toit tomate tortue tour train trésor trompette tunnel vague valise vélo vent verre violon volcan voyage`.split(" ");
const MOTS = LISTES[LANGUE] || MOTS_FR;
const $langue = document.getElementById("langue");
const BETA = true;      // true : version bêta (utilisateur seul, vrais jours)
const CLE = BETA ? "mots-beta-v1" : "mots-test-v1";
const aujourdhui = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const ROLES = {user:"Utilisateur", admin:"Administrateur", sadmin:"Super administrateur", createur:"Créateur"};
const chiffres = n => Array.from({length:n}, (_,i) => Math.floor(Math.random() * (i ? 10 : 9)) + (i ? 0 : 1)).join("");
const nouvelUtilisateur = id => ({id, code:chiffres(15), codeInsp:null, insp:null, demande:null, ferme:false});
function neuf(){
  const a = nouvelUtilisateur(1), b = nouvelUtilisateur(2);
  b.codeInsp = chiffres(20); a.insp = 2;
  return {role:"user", jour:1, users:BETA ? [nouvelUtilisateur(1)] : [a,b], moi:1, series:[], traces:[]};
}
let E = neuf();
try { E = JSON.parse(localStorage.getItem(CLE)) || E; } catch {}
function migrer(){
if (!E.users?.[0]?.code){      // reprend les données des versions de test précédentes
  const anciens = E.users || [{id:1, insp:1}], nb = E.inspecteurs?.length || 1;
  const users = anciens.map(u => nouvelUtilisateur(u.id));
  for (let k = 0; k < nb; k++){
    const i = nouvelUtilisateur(users.length + 1); i.codeInsp = chiffres(20); users.push(i);
    anciens.forEach((u,n) => { if ((u.insp || 1) === k + 1) users[n].insp = i.id; });
  }
  E.users = users; E.series.forEach(x => x.uid ??= 1);
  if (E.role === "insp") E.role = "user";
  delete E.inspecteurs; delete E.inspId;
}
if (BETA){ E.users = [E.users[0]]; E.users[0].insp = null; E.moi = E.users[0].id; }
}
migrer();
const maintenant = () => { const d = new Date(); return d.getHours()*60 + d.getMinutes(); };
if (BETA){ E.role = "user"; E.moi = 1; E.jour = aujourdhui(); E.minute = maintenant(); }
E.minute ??= 8*60;
E.reglages = {theme:"auto", style:"chaleur", couleurs:{}, taille:"100", animations:"oui", ...E.reglages};
let finAffichage = 0;
const DUREE = 30;
const montrer = id => { montre = id; finAffichage = Date.now() + DUREE*1000; };
const secondes = fin => Math.max(0, Math.ceil((fin - Date.now())/1000));
const restant = () => secondes(finAffichage);
let page = "accueil", menuOuvert = false, effacer = false;
const themeInitial = document.documentElement.dataset.theme;
// Styles (allure) et thèmes de couleurs de chaque style : [nom, couleurs en clair, couleurs en sombre].
const COULEURS = "fond haut fiche encre discret accent sur trait miel creux juste faux".split(" ");
const STYLES = {
  chaleur:["Chaleureux", {
    peche:["Pêche", "fff0ea f7d8ca ffffff 321b10 674f45 af2b59 ffffff e7d0c7 feb43a f7e3da 1c6b3c a8211a", "1e120c 2d180f 312119 fbebe4 cfb8af ffa2b7 2d0f17 654c41 febd5b 443027 7fe3a4 ffa8a1"],
    ocean:["Océan", "e7f6fd c5e6f4 ffffff 062630 3f5a64 076b87 ffffff c3dae4 feb43a d7ecf5 1c6b3c a8211a", "09171d 06222b 152830 e1f2f9 abc2cc 8bcce6 011e29 3c5762 febd5b 223942 7fe3a4 ffa8a1"],
    foret:["Forêt", "f0f6e8 d9e5c6 ffffff 1d250c 505941 316a23 ffffff d1dac3 feb43a e3ecd7 1c6b3c a8211a", "12170a 1a210a 222817 ebf1e3 b9c2ac a2d098 0d2008 4d573d febd5b 313924 7fe3a4 ffa8a1"]
  }],
  cahier:["Cahier", {
    bleue:["Encre bleue", "f0f4f9 d7e1eb ffffff 1a232b 4f565e 1043a8 ffffff d0d7de feb43a e2e9ef 1c6b3c a8211a", "111519 181f26 21262b e8eff7 b8bfc6 a0c1ff 0d1a32 4c535c febd5b 30363d 7fe3a4 ffa8a1"],
    violette:["Encre violette", "f4f2f9 e1ddeb ffffff 231f2b 57535e 602a98 ffffff d7d4de feb43a e9e6ef 1c6b3c a8211a", "161419 1f1c26 26242b f0ecf7 bfbcc6 ceb0fe 1f142e 54505c febd5b 37343d 7fe3a4 ffa8a1"],
    verte:["Encre verte", "eff5f1 d6e4da ffffff 19251d 4e5851 01603a ffffff cfd9d2 feb43a e2eae4 1c6b3c a8211a", "111713 17211a 202722 e7f1ea b7c1ba 98d0af 012111 4b564e febd5b 2f3832 7fe3a4 ffa8a1"]
  }],
  arcade:["Arcade", {
    console:["Console", "c6d1a1 b0c34f e0ebba 202505 3d4324 154a06 ffffff a8b769 e4c232 bac884 1c6b3c a8211a", "131704 1c2100 23280d edf1e2 bbc2a5 a5cf9c 0d2008 4f5731 e8c94b 333919 7fe3a4 ffa8a1"],
    borne:["Borne rouge", "f1e2cf ebcca1 fff7ee 2f1e02 665135 b10412 ffffff dac4a5 feb43a ead6bb 1c6b3c a8211a", "0d1425 101c39 1a253b e8effc b1bed8 fea69c 2e100d 435273 febd5b 283550 7fe3a4 ffa8a1"],
    neon:["Néon", "f3e1f7 ebc4f4 ffffff 2c1930 624c67 ac0070 ffffff dbbfe2 feb43a ebd3f1 1c6b3c a8211a", "151224 1e1837 25213a eeedfb bdbad6 30dbdb 002020 524d71 febd5b 35314e 7fe3a4 ffa8a1"]
  }],
  bd:["Bande dessinée", {
    soleil:["Soleil", "fce076 f1cb13 ffffff 292101 5e5534 0e4eb1 ffffff e6c211 feb43a fbd306 1c6b3c a8211a", "0d1425 101c39 1a253b e8effc b1bed8 dfbf37 211a00 435273 febd5b 283550 7fe3a4 ffa8a1"],
    ciel:["Ciel", "a5defa 65cffe ffffff 002635 2c5060 a8000f ffffff 62c5f1 feb43a 82d5fd 1c6b3c a8211a", "021822 002230 082937 e2f1fa a4c3d3 fea69c 2e100d 2d596d febd5b 143a4b 7fe3a4 ffa8a1"],
    menthe:["Menthe", "a8ecce 0feaab ffffff 02291c 3a5e4e af0f6f ffffff 60d8a9 feb43a 83e7bd 1c6b3c a8211a", "031a11 002518 0b2c20 e3f3eb a7c6b7 fe9fc9 2c101d 315d4a febd5b 173e2f 7fe3a4 ffa8a1"]
  }],
  sobre:["Sobre", {
    graphite:["Graphite", "f7f8fa e2e5e9 ffffff 1f2227 535559 23272c ffffff d4d6d9 feb43a e6e8eb 1c6b3c a8211a", "141517 1c1e21 242528 edeef2 bcbec1 bdc1c7 191b1d 505356 febd5b 343538 7fe3a4 ffa8a1"],
    sable:["Sable", "f7f1e8 eadcc8 ffffff 2b1f0f 5f5344 6e401e ffffff ddd2c4 feb43a eee5d8 1c6b3c a8211a", "1a140c 261c0e 2c2419 f7ede0 c6bcae e0b79c 291507 5c5041 febd5b 3d3427 7fe3a4 ffa8a1"],
    nuit:["Bleu nuit", "f3f7fe dbe3f2 ffffff 1b222e 4f5661 194292 ffffff d0d6e1 feb43a e3e8f2 1c6b3c a8211a", "12151b 191e28 21252d e9effa b8bec8 a0c1fe 0d1a32 4c535e febd5b 30363f 7fe3a4 ffa8a1"]
  }]
};
let ouvert = null;     // test en cours {sid, type}
let resultat = null;   // dernière correction
let montre = null;     // série dont les mots sont affichés
let message = "";
let viser = null;      // champ à activer après le prochain affichage
const brouillon = {};

let col = null, pret = !BETA, probleme = "";
const connu = {};                  // dernier contenu lu ou écrit, par document
let file = Promise.resolve();
function documents(){
  const {series, role, jour, minute, ...reglages} = E;
  return {reglages, ...Object.fromEntries(series.map(x => ["serie" + x.id, x]))};
}
const efface = new Set();          // documents supprimés pendant cette visite
const CLE_VUS = CLE + "-vus";      // séries déjà vues dans la base : si l'une disparaît, un autre appareil l'a effacée
let vusEnLigne = new Set();
try { vusEnLigne = new Set(JSON.parse(localStorage.getItem(CLE_VUS)) || []); } catch {}
let repos = 0, attenteRepos = 5000;       // après un refus, on attend de plus en plus longtemps avant de réessayer
function echec(texte){
  probleme = texte; repos = Date.now() + attenteRepos;
  setTimeout(garder, attenteRepos + 50); attenteRepos = Math.min(attenteRepos * 2, 300000);
  rendre();
}
function garder(){
  try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { probleme = "Enregistrement impossible sur cet appareil : espace plein ou navigation privée."; }
  if (!col || !pret || Date.now() < repos) return;
  // Une série retirée (jamais ouverte, supprimée) disparaît aussi de la base.
  const presents = documents();
  for (const id of Object.keys(connu)){
    if (id in presents) continue;
    delete connu[id]; efface.add(id);
    file = file.then(() => col.doc(id).delete()).catch(() => echec("Une série n’a pas pu être effacée."));
  }
  for (const [id, contenu] of Object.entries(documents())){
    const texte = JSON.stringify(contenu);
    if (connu[id] === texte) continue;
    connu[id] = texte;
    file = file.then(() => col.doc(id).set(JSON.parse(texte))).then(() => { attenteRepos = 5000; })
      .catch(() => { if (connu[id] === texte) delete connu[id]; echec("Enregistrement impossible. Vérifiez votre connexion."); });
  }
}
async function relier(){
  if (!BETA) return;
  try {
    const db = await window.claude?.use("db"), user = await window.claude?.use("user");
    const moi = db && user ? await user.id() : null;
    if (moi) col = db.collection("data/users/" + moi);
  } catch { col = null; }
  if (!col){ pret = true; return rendre(); }
  col.onSnapshot(snap => {
    if (!pret && snap.metadata?.fromCache && !snap.docs.length) return;
    let change = !pret;
    if (!snap.metadata?.fromCache){       // une série effacée ailleurs ne doit pas revenir
      const ids = new Set(snap.docs.map(d => d.id));
      const parties = E.series.filter(x => vusEnLigne.has("serie" + x.id) && !ids.has("serie" + x.id));
      if (parties.length){ E.series = E.series.filter(x => !parties.includes(x)); parties.forEach(x => delete connu["serie" + x.id]); change = true; }
      vusEnLigne = ids;
      try { localStorage.setItem(CLE_VUS, JSON.stringify([...ids])); } catch {}
    }
    for (const d of snap.docs){
      const texte = JSON.stringify(d.data());
      if (efface.has(d.id) || connu[d.id] === texte || d.metadata?.hasPendingWrites) continue;
      connu[d.id] = texte; change = true;
      const v = JSON.parse(texte);
      if (d.id === "reglages") Object.assign(E, v);
      else { E.series = E.series.filter(x => x.id !== v.id); E.series.push(v); E.series.sort((a,b) => a.id - b.id); }
    }
    if (change) migrer();
    pret = true;
    if (change) rendre();
  }, () => { probleme = "Vos données n’ont pas pu être chargées."; rendre(); });
}
const hasard = n => Math.floor(Math.random() * n);
const entre = (a,b) => a + hasard(b - a + 1);
const melange = t => { const a=[...t]; for(let i=a.length-1;i>0;i--){const j=hasard(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; };
const brut = n => { n.dataset.brut = ""; return n; };       // mots et textes saisis : jamais traduits
function el(tag, props={}, ...enfants){
  const n = Object.assign(document.createElement(tag), props);
  n.append(...enfants.filter(x => x !== null && x !== false));
  return n;
}
const utilisateur = id => E.users.find(u => u.id === id);
const moiMeme = () => utilisateur(E.moi);
const inspecteurDe = s => utilisateur(utilisateur(s.uid).insp);
const nomDe = s => `Utilisateur n° ${utilisateur(s.uid).code}`;
const tracer = texte => E.traces.push(`Jour ${E.jour} : ${texte}, par ${ROLES[E.role]}`);
function choisir(id, titre, options, valeur, action){
  const n = el("select",{id, onchange:e => { message=""; action(Number(e.target.value)); garder(); rendre(); }},
    ...options.map(([v,t]) => el("option",{value:v,textContent:t})));
  n.value = valeur; n.setAttribute("aria-label",titre);
  return n;
}
const bouton = (texte, action, classe="") => el("button",{type:"button",textContent:texte,className:classe,onclick:()=>{message="";action();garder();rendre();}});
// Message en bas de l'écran : se ferme au toucher ou tout seul, pour ne jamais cacher un bouton longtemps.
let dernierMessage = "", finMessage = 0;
function bulle(){
  if (message !== dernierMessage){
    dernierMessage = message; finMessage = Date.now() + 10000;
    if (modeIcone() === "notif"){     // jamais deux fois la même
      iconeMessage = teteMessage = (Math.max(0, deguisement()) + 1 + hasard(DEGUISEMENTS.length - 1)) % DEGUISEMENTS.length;
      iconeDuJour();
    }
  }
  if (modeIcone() !== "notif") teteMessage = deguisement();
  return el("p",{role:"status",className:"toast",onclick:fermerBulle}, mascotte("joie","petite",teteMessage), el("span",{textContent:message}));
}
let teteMessage = 0;
function fermerBulle(){ message = dernierMessage = ""; document.querySelector(".toast")?.remove(); }
setInterval(() => { if (message && message === dernierMessage && Date.now() > finMessage) fermerBulle(); }, 500);
const nommer = (n, titre) => { n.setAttribute("aria-label", titre); return n; };
const carte = (...c) => el("section",{className:"carte"},...c);
const note = t => el("p",{className:"d",textContent:t});
const listeMots = s => brut(el("ol",{className:"mots"}, ...s.mots.map(m => el("li",{textContent:m}))));
const suiteMots = s => brut(el("p",{textContent:s.mots.join(" → ")}));
// Garde ce qui est saisi quand l'écran se redessine.
function retenir(n, cle){
  const champ = n.type === "checkbox" ? "checked" : "value";
  if (brouillon[cle] !== undefined) n[champ] = brouillon[cle];
  n.addEventListener("input", () => brouillon[cle] = n[champ]);
  return n;
}
// La petite flamme qui accompagne l'utilisateur. Humeurs : joie, calme, inquiet, dodo.
const VISAGES = {
  joie:'<path d="M35 73q5-7 10 0M55 73q5-7 10 0" class="t"/><path d="M39 81q11 14 22 0z" fill="#3b2130"/>',
  calme:'<circle cx="40" cy="73" r="4.5"/><circle cx="60" cy="73" r="4.5"/><path d="M43 83q7 6 14 0" class="t"/>',
  inquiet:'<path d="M33 65l9-4M67 65l-9-4" class="t"/><circle cx="40" cy="74" r="4.5"/><circle cx="60" cy="74" r="4.5"/><ellipse cx="50" cy="87" rx="4" ry="5"/>',
  dodo:'<path d="M35 74q5 5 10 0M55 74q5 5 10 0" class="t"/><path d="M46 85h8" class="t"/>',
  surprise:'<circle cx="40" cy="72" r="6"/><circle cx="60" cy="72" r="6"/><ellipse cx="50" cy="87" rx="6" ry="7"/>',
  amour:'<path d="M40 78l-6-6q-3-5 2-6 3 0 4 3 1-3 4-3 5 1 2 6zM60 78l-6-6q-3-5 2-6 3 0 4 3 1-3 4-3 5 1 2 6z" fill="#b8124a"/><path d="M43 84q7 7 14 0" class="t"/>',
  clin:'<circle cx="40" cy="73" r="4.5"/><path d="M55 73q5-6 10 0" class="t"/><path d="M41 82q9 10 18 0" class="t"/>',
  tournis:'<path d="M36 69l8 8M44 69l-8 8M56 69l8 8M64 69l-8 8" class="t"/><path d="M42 87q4-5 8 0t8 0" class="t"/>'
};
// Déguisements de la flamme : un par jour, et un autre pour chaque message.
const N = 'fill="none" stroke="#3b2130" stroke-width="3" stroke-linecap="round"';
const DEGUISEMENTS = [
  '<g fill="#14090f"><rect x="29" y="66" width="19" height="13" rx="5"/><rect x="52" y="66" width="19" height="13" rx="5"/><path d="M47 70h6v3h-6z"/></g>',   // lunettes de soleil
  '<path d="M50-14L34 22q17 8 33 0z" fill="#2f7de1"/><circle cx="50" cy="-14" r="6" fill="#ffd23f"/><g fill="#fff"><circle cx="46" cy="6" r="3"/><circle cx="56" cy="15" r="3"/></g>',   // chapeau de fête
  '<path d="M50 79c-5-6-17-4-20 3 7-2 13 4 20-1 7 5 13-1 20 1-3-7-15-9-20-3z" fill="#3b2130"/>',                       // moustache
  '<path d="M31 27L28 2l12 11L50-8l10 21L72 2l-3 25z" fill="#ffc400" stroke="#a86b00" stroke-width="2"/>',            // couronne
  '<path d="M50 102l-17-9v19zM50 102l17-9v19z" fill="#2f7de1"/><circle cx="50" cy="102" r="5" fill="#14509c"/>',          // nœud papillon
  '<path d="M17 72C17 30 83 30 83 72" fill="none" stroke="#2b2b33" stroke-width="6"/><g fill="#2b2b33"><rect x="10" y="62" width="14" height="22" rx="6"/><rect x="76" y="62" width="14" height="22" rx="6"/></g>',   // casque
  '<g fill="#22181d"><rect x="33" y="-14" width="34" height="34" rx="3"/><rect x="24" y="18" width="52" height="7" rx="3"/></g><rect x="33" y="9" width="34" height="7" fill="#e0405a"/>',   // haut-de-forme
  '<g '+N+'><circle cx="39" cy="73" r="11"/><circle cx="61" cy="73" r="11"/><path d="M49 72h2M28 71l-7-3M72 71l7-3"/></g>',   // lunettes rondes
  '<g fill="#ff7eb6"><circle cx="70" cy="28" r="7"/><circle cx="80" cy="35" r="7"/><circle cx="76" cy="47" r="7"/><circle cx="64" cy="47" r="7"/><circle cx="60" cy="35" r="7"/></g><circle cx="70" cy="38" r="6" fill="#ffd23f"/>',   // fleur
  '<path d="M25 35C24-2 76-2 75 35z" fill="#1f8a70"/><rect x="21" y="31" width="58" height="10" rx="5" fill="#fff"/><circle cx="50" cy="3" r="8" fill="#fff"/>',   // bonnet
  '<path d="M17 56L82 80" '+N+'/><ellipse cx="61" cy="73" rx="10" ry="9" fill="#14090f"/>',                              // pirate
  '<circle cx="50" cy="79" r="7" fill="#e01e37"/><circle cx="48" cy="76.500" r="2" fill="#fff" opacity=".7"/>'            // nez de clown
];
// Choix de l'icône : "notif" (au hasard à chaque message, au départ), "5h", "jour", "defaut" (flamme simple) ou un numéro.
const modeIcone = () => E.reglages.icone || "notif";
let iconeMessage = null;
function deguisement(){
  const m = modeIcone(), n = DEGUISEMENTS.length;
  if (m === "defaut") return -1;
  if (/^\d+$/.test(m)) return Number(m) % n;
  if (m === "5h") return (Math.floor(Date.now() / 18e6) * 7 + 3) % n;
  return m === "notif" && iconeMessage !== null ? iconeMessage : E.jour % n;
}
function mascotte(humeur, classe="", habit=deguisement()){
  const d = el("div",{className:"mascotte " + classe});
  d.setAttribute("aria-hidden","true");
  d.innerHTML = '<svg viewBox="0 0 100 110"><ellipse cx="50" cy="105" rx="30" ry="4" fill="#3b2130" opacity=".14"/><g class="corps">'
    + '<path d="M52 3C57 22 87 36 87 68c0 23-16 37-37 37S13 91 13 68c0-15 9-24 15-37 4 9 9 12 13 9 7-6 4-23 11-37z" fill="#f2643d"/>'
    + '<path d="M52 3C57 22 87 36 87 68c0 23-16 37-37 37 22-8 27-30 19-50C64 40 52 28 52 3z" fill="#d8413f"/>'
    + '<path d="M51 41c5 12 24 18 24 37 0 16-11 25-25 25S25 94 25 78c0-16 19-20 26-37z" fill="#ffc861"/>'
    + '<circle cx="32" cy="82" r="4.5" fill="#f2643d" opacity=".55"/><circle cx="68" cy="82" r="4.5" fill="#f2643d" opacity=".55"/>'
    + '<g fill="#3b2130" stroke-linecap="round" stroke-linejoin="round">'
    + VISAGES[humeur].replaceAll('class="t"', 'fill="none" stroke="#3b2130" stroke-width="3.5"') + '</g>' + (DEGUISEMENTS[habit] || "") + '</g></svg>';
  return d;
}

// ---------- règles ----------
const jourDe = s => Math.max(1, E.jour - s.debut + 1);      // jamais avant le jour 1, même si la date recule
const hhmm = m => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
function quota(s, j){              // tests surprises prévus le jour j
  if (s.type === "hebdo") return j === 1 ? entre(2,4) : 0;
  if (j <= 7) return entre(3,5);
  if (j <= 30) return entre(1,3);
  if (j <= 50) return entre(1,2);
  return 0;
}
function duJour(s){
  const j = jourDe(s);
  if (!s.jours[j]) s.jours[j] = {quota: quota(s,j), faits:0, auto:false};
  const tot = j === 1 ? Math.max(8*60, s.creee ?? 0) : 8*60;
  s.jours[j].heures ??= Array.from({length:s.jours[j].quota}, () => entre(tot, Math.max(tot, 22*60))).sort((a,b) => a-b);
  return s.jours[j];
}
const terminee = s => !!s.perdue || s.examens.some(x => x.fait) || (s.type === "hebdo" && !s.aDecouvrir && jourDe(s) > 1);
const DUREES = {hebdo:1, constante:53};      // la série continue finit par le test final
const MAX_ABSENCES = 3, ABSENCES_HEBDO = 1, PERIODE = 30;
const enPauseSerie = s => s.type === "constante" && [51,52].includes(jourDe(s));
const examenDu = s => !terminee(s) && s.type === "constante" && jourDe(s) >= DUREES.constante;
function phase(s){
  const j = jourDe(s);
  if (s.perdue) return "Série arrêtée : 3 jours d’absence";
  if (terminee(s)) return "Terminée, mots déverrouillés";
  if (examenDu(s)) return `Jour ${j} : test final`;
  if (s.aDecouvrir) return "Nouvelle série du jour, prête à découvrir";
  if (s.type === "hebdo") return "La journée de la série";
  if (j <= 50) return `Jour ${j} sur 53`;
  return `Jour ${j} : pause avant le test final, place aux jeux`;
}
function distance(a,b){
  let l = [...Array(b.length+1).keys()];
  for (let i=1;i<=a.length;i++){ const c=[i];
    for (let k=1;k<=b.length;k++) c[k]=Math.min(c[k-1]+1, l[k]+1, l[k-1]+(a[i-1]===b[k-1]?0:1));
    l=c; }
  return l[b.length];
}
const nu = m => m.normalize("NFD").replace(/\p{M}/gu,"");
function son(m){          // clé de prononciation simplifiée du français
  return nu(m).replace(/[^a-z]/g,"")
    .replace(/ph/g,"f").replace(/c(?=[eiy])/g,"s").replace(/g(?=[eiy])/g,"j").replace(/qu|q|k|c(?!h)/g,"k")
    .replace(/eau|au/g,"o").replace(/ai|ei/g,"e").replace(/y/g,"i").replace(/(?<!c)h/g,"")
    .replace(/(.)\1+/g,"$1").replace(/(er|et|ez|es)$/,"e").replace(/(?<=..)[stxe]$/,"");
}
const bas = m => m.trim().toLowerCase().normalize("NFC");
function memeMot(saisi, attendu){      // les majuscules (noms allemands) ne comptent pas
  attendu = bas(attendu);
  if (saisi === attendu) return true;
  const a = nu(saisi), b = nu(attendu);
  if (a === b) return true;
  if (MOTS.some(m => nu(bas(m)) === a)) return false;       // c'est un autre mot, pas une faute
  return (LANGUE === "fr" && son(a) === son(b)) || distance(a,b) <= (b.length >= 6 ? 2 : 1);
}
function corriger(saisie, mots){
  const d = saisie.map(bas);
  const libres = mots.map((m,i) => [m,i]).filter(([m,i]) => !memeMot(d[i], m));
  return d.map((x,i) => {
    if (memeMot(x, mots[i])) return {saisi:x, couleur:"vert", faute: x!==bas(mots[i]) ? mots[i] : null};
    const k = libres.findIndex(([m]) => memeMot(x,m));
    if (k < 0) return {saisi:x, couleur:"rouge", faute:null};
    const [[m,place]] = libres.splice(k,1);
    return {saisi:x, couleur:"orange", ecart:Math.abs(place - i), faute: x!==bas(m) ? m : null};
  });
}
// Bonne place 1 ; place voisine 0,75 (à partir de 4 mots) ; autre place 0,5 ; mauvais mot ou case vide 0.
const valeurMot = (x, n) => x.couleur === "vert" ? 1 : x.couleur !== "orange" ? 0 : n >= 4 && x.ecart === 1 ? 0.75 : 0.5;
const arrondi = n => Math.round(n * 10) / 10;
const noteDe = detail => arrondi(20 * detail.reduce((t,x) => t + valeurMot(x, detail.length), 0) / detail.length);
// Mentions (seuil, nom) et 10 appréciations pour chacune, tirées au hasard.
const MENTIONS = [[20, "Parfait"], [18, "Excellent"], [16, "Très bien"], [14, "Bien"], [12, "Assez bien"], [10, "Passable"], [8, "Presque"], [5, "En rodage"], [0.1, "À retravailler"], [0, "Page blanche"]];
const APPRECIATIONS = {
  "Parfait": ["Carton plein, la flamme en reste bouche bée !", "Mémoire d’éléphant, et un éléphant premium.", "Vingt sur vingt : encadrez-moi ça !", "Même le dictionnaire prend des notes.", "Impeccable, rien à ajouter, rien à enlever.", "Votre cerveau mérite une médaille en chocolat.", "Du grand art, on applaudit debout.", "Sans faute : les mots vous obéissent.", "La flamme fait des saltos !", "Chef-d’œuvre. Signez en bas à droite."],
  "Excellent": ["À un cheveu de la perfection !", "Ça pétille là-haut !", "Superbe, la flamme danse la samba.", "Vos neurones ont bien mangé ce matin.", "Brillant, on sort les lunettes de soleil.", "Presque trop facile pour vous, non ?", "Du travail d’orfèvre.", "La mémoire tourne à plein régime.", "Chapeau bas, et même deux chapeaux.", "Les mots sont rentrés au bercail."],
  "Très bien": ["Belle envolée !", "Ça roule comme un vélo neuf.", "Très joli, la flamme sourit jusqu’aux oreilles.", "Vous avez la frite et la mémoire.", "Encore un petit effort et c’est le sommet.", "Solide comme un vieux chêne.", "Les mots commencent à vous craindre.", "Bien joué, champion du rangement.", "C’est du joli travail.", "Votre mémoire a mis ses baskets."],
  "Bien": ["Bonne pioche !", "Ça monte comme une pâte à crêpes.", "La flamme hoche la tête d’un air connaisseur.", "Du bon pain, croustillant.", "Vous tenez le bon bout.", "Pas mal du tout, vraiment.", "Quelques mots ont fait les timides, c’est tout.", "La mécanique est bien huilée.", "Ça sent bon la progression.", "Joli coup de neurone."],
  "Assez bien": ["On avance, et dans le bon sens !", "Les mots jouent à cache-cache, vous en avez trouvé pas mal.", "Honnête et sympathique.", "La flamme dit : je vous aime bien.", "Un petit tour de vis et ça brillera.", "Le moteur chauffe doucement.", "C’est mieux qu’hier soir sous la couette.", "La moitié du chemin est derrière vous, et plus encore.", "Pas de panique, ça prend forme.", "De la graine de champion."],
  "Passable": ["Pile au-dessus de la ligne, ouf !", "Ça passe, comme un chat par une porte entrouverte.", "Les mots étaient là, un peu en désordre.", "La flamme reste optimiste.", "Un échauffement réussi.", "Moitié plein, le verre !", "Ça se tient, mais on peut mieux accrocher.", "Encore une relecture et c’est dans la poche.", "Vous posez les fondations.", "Tranquille mais présent."],
  "Presque": ["Ça frétille, on y est presque !", "Les mots ont pris un raccourci sans vous prévenir.", "Un petit détour et on repart.", "La flamme vous tend la main.", "Pas loin du compte, vraiment.", "Aujourd’hui les mots étaient taquins.", "Un bon sommeil et ça revient.", "Essayez une petite histoire avec ces mots.", "Le puzzle a encore quelques pièces sous le canapé.", "La remontée commence maintenant."],
  "En rodage": ["Moteur froid : on tourne la clé encore une fois.", "Les neurones finissent leur café.", "Chaque essai laisse une trace, promis.", "La flamme dit : on s’y remet ensemble.", "Les mots ont été malins, vous le serez plus.", "Petit pas, mais pas quand même.", "Même les champions ratent leur première crêpe.", "Imaginez les mots en dessin animé.", "La graine est plantée, on arrose.", "Rien de grave, on rejoue la scène."],
  "À retravailler": ["Les mots sont partis en vacances sans carte postale.", "Trou de mémoire, mais un joli trou.", "La flamme vous fait un gros câlin.", "Aujourd’hui c’était brouillard, demain soleil.", "Au moins un mot a fait le voyage !", "On relit tranquillement, sans se gronder.", "Votre cerveau était sans doute en pause goûter.", "Une histoire rigolote aiderait à les retenir.", "Le meilleur reste à venir.", "On souffle un coup et on y retourne."],
  "Page blanche": ["Page blanche : parfait pour tout réécrire.", "Silence radio chez les mots.", "La flamme cherche sous les coussins.", "Zéro pointé, sourire gardé.", "Les mots jouent aux invisibles.", "Même pas grave, on a encore plein de jours.", "Un mot au hasard vaut mieux que rien, la prochaine fois.", "Votre mémoire fait la grasse matinée.", "On efface l’ardoise et on recommence.", "Courage, la flamme ne vous lâche pas."]
};
const mention = n => MENTIONS.find(([seuil]) => n >= seuil)[1];
const graine = t => [...t].reduce((a,c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
// L'appréciation reste la même tant qu'on regarde le même résultat.
const appreciation = (n, a) => APPRECIATIONS[mention(n)][a % 10];
const moyennePonderee = l => l.length ? l.reduce((t,r) => t + r.note * (r.type === "auto" ? 0.5 : 1), 0) / l.reduce((t,r) => t + (r.type === "auto" ? 0.5 : 1), 0) : null;
// Points : ils récompensent l'effort (nombre de mots, ancienneté, type d'exercice). Ils ne changent pas la note.
function pointsDe(r, n){
  const total = r.note * n / 20, longueur = n >= 8 ? 2 : n >= 6 ? 1.5 : n >= 4 ? 1.2 : 1;
  const periode = r.type === "examen" ? 5 : r.hebdo || r.js <= 7 ? 1 : r.js <= 15 ? 1.2 : r.js <= 30 ? 1.5 : 2;
  const genre = r.type === "auto" ? 0.5 : r.type.startsWith("Test surprise") ? 1.5 : 1;
  return Math.round(total * 10 * longueur * periode * genre);
}
const PARTIES_COMPTEES = 5;      // jeux : seules les 5 premières parties de chaque jour rapportent des points
const somme = l => l.reduce((t,p) => t + p, 0);
const cleSerie = s => s.cle || `${s.type}-${s.debut}-${s.mots.join(" ")}`;
// Points d'une série : ses exercices et les jeux de sa pause.
const pointsSerie = s => somme(s.resultats.map(r => r.p ?? pointsDe({...r, hebdo:s.type === "hebdo"}, s.mots.length))) + somme(Object.values(s.pj || {}).flat());
const mesPoints = () => E.series.filter(s => s.uid === E.moi);
// Le total va avec la série continue en cours : les séries d'avant la dernière fin n'y sont plus.
function totalPoints(){
  const closes = moiMeme().closes || [];
  return somme(mesPoints().filter(s => !(terminee(s) && closes.includes(cleSerie(s)))).map(pointsSerie));
}
// Quand une série continue prend fin, on garde le record et le total repart.
function cloturerPoints(){
  const u = moiMeme(), closes = u.closes || [];
  if (!mesPoints().some(s => s.type === "constante" && terminee(s) && !closes.includes(cleSerie(s)))) return;
  u.record = Math.max(u.record || 0, totalPoints());
  u.closes = [...new Set([...closes, ...mesPoints().filter(terminee).map(cleSerie)])];
}
// Galerie : les points repartent chaque jour ; le record est la meilleure journée.
const pointsDuJour = () => somme(E.pointsJeux?.[E.jour] || []);
const recordJour = () => Math.max(0, ...Object.values(E.pointsJeux || {}).map(somme));
const enPoints = n => n.toLocaleString(document.documentElement.lang || "fr");
// Note finale d'une série continue : périodes, test final, assiduité et nombre de mots.
function noteSerie(s){
  const jour = r => r.js ?? r.jour - s.debut + 1, examen = s.resultats.find(r => r.type === "examen");
  if (s.type !== "constante" || s.perdue || !examen) return null;
  const parties = [["Jours 1 à 7",1,7,10], ["Jours 8 à 30",8,30,20], ["Jours 31 à 50",31,50,30]]
    .map(([nom,de,a,poids]) => ({nom, poids, note:moyennePonderee(s.resultats.filter(r => r.type !== "examen" && jour(r) >= de && jour(r) <= a))}));
  parties.push({nom:"Test final", poids:40, note:examen.note});
  const connues = parties.filter(p => p.note !== null);
  const base = connues.reduce((t,p) => t + p.note * p.poids, 0) / connues.reduce((t,p) => t + p.poids, 0);
  const assiduite = 1 - Math.min(s.absences.length, 2), n = s.mots.length;
  const longueur = n >= 8 ? 1.5 : n >= 6 ? 1 : n >= 4 ? 0.5 : 0;
  return {parties:connues, assiduite, longueur, note:arrondi(Math.max(0, Math.min(20, base + assiduite + longueur)))};
}
function activite(s){             // un jour où l'on a répondu compte pour la jauge
  s.actifs ??= s.joursActifs ? [s.dernier] : [];
  if (!s.actifs.includes(E.jour)){ s.actifs.push(E.jour); s.joursActifs = (s.joursActifs || 0) + 1; }
  s.dernier = E.jour;
}
const present = (s, d) => !s.aDecouvrir && (d === s.dernier || !!s.actifs?.includes(d));
const nbFautes = r => r.detail ? r.detail.filter(x => x.faute).length : r.fautes || 0;
function alleger(){              // les vieilles séries gardent leurs notes, sans le détail de chaque mot
  for (const s of E.series.filter(x => terminee(x) && !x.leger).slice(0, -60)){
    s.resultats = s.resultats.map(({detail, ...r}) => ({...r, fautes:nbFautes({detail})}));
    s.jours = {}; s.leger = true;
  }
}
function actualiser(){            // abandons et relances automatiques
  alleger();
  for (const s of E.series){
    if (s.type !== "constante" || terminee(s)) continue;
    s.dernier ??= E.jour; s.absences ??= []; s.controle ??= E.jour;
    // Chaque journée écoulée est examinée une seule fois.
    for (let d = s.controle; d < E.jour && !s.perdue; d++){
      const jourSerie = d - s.debut + 1;
      if (s.aDecouvrir || present(s, d) || jourSerie === 51 || jourSerie === 52) continue;   // présent, ou pause
      s.absences.push(d);
      if (s.absences.length >= MAX_ABSENCES) s.perdue = true;
    }
    s.controle = Math.max(s.controle, E.jour);      // une date qui recule (voyage) ne recompte rien
  }
  for (const u of E.users){
    if (!u.relance || u.ferme) continue;
    const hebdos = () => E.series.filter(x => x.uid === u.id && x.type === "hebdo");
    u.hab ??= {depuis:E.jour, controle:E.jour, absences:[]};
    if (!hebdos().length){ u.hab.controle = E.jour; continue; }
    for (let d = u.hab.controle; d < E.jour && u.relance; d++){
      if (hebdos().some(x => present(x, d))) continue;     // présent ce jour-là
      if (u.hab.absences.length && d - u.hab.absences[0] >= PERIODE) u.hab.absences = [];
      u.hab.absences.push(d);
      if (u.hab.absences.length > ABSENCES_HEBDO){ u.relance = false; u.arret = true; }
    }
    u.hab.controle = Math.max(u.hab.controle, E.jour);
    if (u.hab.absences.length && E.jour - u.hab.absences[0] >= PERIODE) u.hab.absences = [];
    const derniere = hebdos().pop();
    if (derniere.debut >= E.jour) continue;
    if (derniere.aDecouvrir && derniere.impose) continue;       // les mots imposés attendent d'être découverts
    if (derniere.aDecouvrir) E.series = E.series.filter(x => x !== derniere);   // jamais ouverte
    if (u.relance) nouvelleSerie(u.id, "hebdo", derniere.mots.length, true);
  }
}
function nouvelleSerie(uid, type, nb, aDecouvrir){
  E.dernierId = Math.max(E.dernierId || 0, ...E.series.map(x => x.id)) + 1;
  const s = {id:E.dernierId, cle:chiffres(16), nee:Date.now(), uid, type, debut:E.jour, creee:E.minute, dernier:E.jour, controle:E.jour, absences:[], joursActifs:0, aDecouvrir,
    mots:melange(MOTS).slice(0,nb), jours:{}, vues:0, demandes:0, resultats:[], examens:[], inspections:[]};
  E.series.push(s);
  return s;
}
function valider(s, type, saisie){
  activite(s);
  const detail = corriger(saisie, s.mots);
  const n = noteDe(detail), a = hasard(10);
  const r = {jour:E.jour, js:jourDe(s), type, note:n, a, detail};
  r.p = pointsDe({...r, hebdo:s.type === "hebdo"}, s.mots.length);
  s.resultats.push(r);
  if (type === "surprise") duJour(s).faits++;
  if (type === "auto") duJour(s).auto = true;
  if (type === "examen") s.examens.push({fait:true});
  const demande = s.inspections.find(x => !x.fait && x.libelle===type);
  if (demande) demande.fait = true;
  resultat = {sid:s.id, detail, note:n, a, p:r.p, type, fin:Date.now() + DUREE*1000};
  ouvert = null;
}
const estSurprise = t => t.startsWith("Test surprise") || t.startsWith("Inspection suite à un contrôle");
const libelle = t => ({surprise:"Exercice", auto:"Auto-test", examen:"Test final"})[t] || t;

// ---------- écrans ----------
function formulaire(s, type){
  const cle = i => `${s.id}-${type}-${i}`;
  const cases = s.mots.map((_,i) => retenir(el("input",{id:`case-${s.id}-${i}`, className:"case", placeholder:`Mot n° ${i+1}`, autocomplete:"off", spellcheck:false,
    enterKeyHint: i < s.mots.length - 1 ? "next" : "done"}), cle(i)));
  cases.forEach((c,i) => {
    c.setAttribute("autocorrect","off"); c.setAttribute("autocapitalize","off"); c.setAttribute("aria-label",c.placeholder);
    c.addEventListener("keydown", e => { if (e.key === "Enter" && cases[i+1]){ e.preventDefault(); cases[i+1].focus(); } });
  });
  return el("form",{className:"pile", onsubmit:e => {
      e.preventDefault(); message = "";
      valider(s, type, cases.map(c => c.value));
      s.mots.forEach((_,i) => delete brouillon[cle(i)]); garder(); rendre();
    }},
    el("strong",{textContent:`${libelle(type)} : les mots dans l’ordre`}), ...cases,
    el("p",{className:"d", textContent:"Vous pouvez laisser une case vide."}),
    el("button",{className:"p", textContent:"Vérifier"}));
}
const puces = detail => detail.map((x,i) => el("div",{className:"puce "+x.couleur,
  textContent: !x.saisi ? `${i+1}. (vide)` : `${i+1}. ${x.saisi}` + (x.faute ? ` (orthographe : ${x.faute})` : "")
    + ({orange:" · bon mot, autre place", rouge:" · à revoir"}[x.couleur] || "")}));

function statistiques(s){
  if (!s.resultats.length) return note("Aucun résultat pour le moment.");
  const fautes = s.resultats.reduce((t,r) => t + nbFautes(r), 0);
  const moy = l => l.length ? (l.reduce((t,r)=>t+r.note,0)/l.length).toFixed(1) : "–";
  const groupes = [["Exercices",r=>r.type==="surprise"],["Auto-tests",r=>r.type==="auto"],["Test final",r=>r.type==="examen"],["Tests surprises",r=>estSurprise(r.type)],["Inspections à la demande",r=>r.type.startsWith("Inspection à la demande")]];
  const liste = s.resultats.flatMap(r => (r.detail || []).filter(x => x.faute).map(x =>
    note(`Jour ${jourResultat(s,r)} · écrit « ${x.saisi} »${terminee(s) ? ` au lieu de « ${x.faute} »` : ""}`)));
  return el("div",{}, el("details",{}, el("summary",{textContent:`Fautes d’orthographe : ${fautes} (sans effet sur la note)`}), ...liste),
    ...groupes.map(([nom,f]) => {
      const l = s.resultats.filter(f);
      return el("details",{}, el("summary",{textContent:`${nom} : ${l.length}, moyenne ${moy(l)}`}),
        ...l.map(r => note(`Jour ${jourResultat(s,r)} · ${libelle(r.type)} · ${r.note}/20 (${mention(r.note)})`)));
    }));
}
function questionnaire(s){
  const choix = (id, titre, options) => {
    const n = el("select",{id:id+s.id, required:true, className:"avis"}, el("option",{value:"",textContent:"Choisissez"}), ...options.map(o => el("option",{value:o,textContent:o})));
    retenir(n, "avis-"+n.id);
    return [el("label",{htmlFor:n.id, textContent:titre}), n];
  };
  const [l1,ressenti] = choix("ressenti","Comment avez-vous vécu cette série ?",["Très bien","Bien","Moyennement","Mal"]);
  const [l2,difficulte] = choix("difficulte","La difficulté était…",["Trop facile","Bien dosée","Trop difficile"]);
  const idee = retenir(el("textarea",{id:"idee"+s.id, rows:3, maxLength:500}), "avis-idee"+s.id);
  return el("form",{className:"pile", onsubmit:e => {
      e.preventDefault();
      s.avis = {ressenti:ressenti.value, difficulte:difficulte.value, idee:idee.value.trim()};
      if (AVEC_COMPTES && Compte.session && s.avis.idee && document.getElementById("partage-"+s.id)?.checked) Compte.commenter(s.avis.idee, s.avis.ressenti, s.avis.difficulte);
      garder(); rendre();
    }}, el("strong",{textContent:"Votre avis"}), l1, ressenti, l2, difficulte,
    el("label",{htmlFor:idee.id, textContent:"Faut-il améliorer quelque chose ? (facultatif)"}), idee,
    ...(AVEC_COMPTES && Compte.session ? [el("div",{className:"accord"}, retenir(el("input",{id:"partage-"+s.id, type:"checkbox"}), "partage-"+s.id), el("label",{htmlFor:"partage-"+s.id, textContent:"Envoyer aussi mon commentaire à l’équipe, sans mon nom. N’écrivez rien de personnel."}))] : []),
    el("button",{className:"p", textContent:"Envoyer mon avis"}));
}
const avis = s => s.avis ? note(`Avis : ${s.avis.ressenti} · ${s.avis.difficulte}${s.avis.idee ? " · " + s.avis.idee : ""}`) : "";
// Action à confirmer : le premier appui demande, le second exécute.
let aConfirmer = null;
function confirmer(cle, texte, action){
  if (aConfirmer !== cle) return [bouton(texte, () => aConfirmer = cle)];
  return [el("strong",{textContent:`${texte} : confirmer ? C’est définitif.`}), el("div",{className:"ligne"},
    bouton("Oui, confirmer", () => { aConfirmer = null; action(); }), bouton("Annuler", () => aConfirmer = null, "p"))];
}
function actionsSerie(s){          // super administrateur et créateur
  return [...confirmer("raz"+s.id, `Réinitialiser la série ${s.id}`, () => {
      Object.assign(s, {debut:E.jour, dernier:E.jour, controle:E.jour, absences:[], actifs:[], joursActifs:0, perdue:false, aDecouvrir:false, jours:{}, vues:0, demandes:0, resultats:[], examens:[], inspections:[], avis:null, rangee:false});
      tracer(`série ${s.id} réinitialisée`);
    }), ...confirmer("sup"+s.id, `Supprimer la série ${s.id}`, () => {
      E.series = E.series.filter(x => x !== s); tracer(`série ${s.id} supprimée`);
    })];
}
const signe = n => (n > 0 ? "+" : "") + String(n).replace(".", ",");
function bilan(s){
  const b = noteSerie(s);
  if (!b){
    const m = s.type === "hebdo" && terminee(s) ? moyennePonderee(s.resultats) : null;
    return m === null ? null : el("strong",{textContent:`Moyenne de la journée : ${arrondi(m)}/20, ${mention(arrondi(m))}`});
  }
  return el("div",{className:"pile"}, el("strong",{textContent:`Note de la série : ${b.note}/20, ${mention(b.note)}`}),
    el("p",{className:"bravo", textContent:appreciation(b.note, graine(s.mots.join() + b.note))}),
    ...b.parties.map(p => note(`${p.nom} : ${arrondi(p.note)}/20 (compte pour ${p.poids} %)`)),
    note(`Assiduité : ${signe(b.assiduite)}`), b.longueur ? note(`Bonus pour le nombre de mots : ${signe(b.longueur)}`) : null);
}
function ecranSerie(s, inspection = false){
  const role = inspection ? "insp" : E.role, j = jourDe(s), fini = terminee(s), dj = duJour(s);
  const c = carte(el("h2",{textContent:`Série ${s.id}, ${s.type==="hebdo"?"hebdomadaire":"continue"}, ${s.mots.length} mot(s)`}), note(phase(s)));
  if (["insp","createur"].includes(role) || fini || montre === s.id) c.append(montre === s.id ? listeMots(s) : suiteMots(s));
  if (role === "user" && montre === s.id && !fini) c.append(el("progress",{className:"temps", max:DUREE, value:restant(), ariaHidden:"true"}), el("p",{className:"decompte", role:"timer", textContent:`Masqués dans ${restant()} s`}));
  if (role !== "user") c.append(note(nomDe(s) + (inspecteurDe(s) ? `, inspecteur n° ${inspecteurDe(s).codeInsp}` : ", sans inspecteur")));
  if (["admin","sadmin","createur"].includes(role)){
    const champ = el("input",{id:"duree"+s.id, type:"number", min:1, max:365, value:j});
    champ.setAttribute("aria-label",`Jour actuel de la série ${s.id}`);
    c.append(el("label",{htmlFor:champ.id, textContent:"La série en est au jour :"}), champ, bouton("Régler la durée", () => {
      const n = Number(champ.value);
      if (!Number.isInteger(n) || n < 1 || n > 365){ message = "Entrez un jour entre 1 et 365."; return; }
      if (n === j) return;
      s.debut = E.jour - n + 1; s.dernier = E.jour;
      tracer(`série ${s.id} passée du jour ${j} au jour ${n}`);
      message = `Série ${s.id} réglée au jour ${n}.`;
    }));
    if (role !== "admin") c.append(...actionsSerie(s));
    return c;
  }
  if (role === "user" && s.aDecouvrir){
    c.append(bouton("Découvrir les mots (30 s)", () => {
      Object.assign(s, {aDecouvrir:false, debut:E.jour - (s.depart || 1) + 1, dernier:E.jour, creee:E.minute, jours:{}}); montrer(s.id); }, "p"));
    return c;
  }
  if (role === "user" && examenDu(s)){ c.append(formulaire(s, "examen")); return c; }
  if (ouvert?.sid === s.id){ c.append(formulaire(s, ouvert.type)); return c; }
  if (resultat?.sid === s.id) c.append(resultat.note >= 16 ? mascotte("joie") : "", el("strong",{textContent:`${libelle(resultat.type)} : ${resultat.note}/20, ${mention(resultat.note)}`}), el("p",{className:"points gain", textContent:`+${enPoints(resultat.p)} points`}), el("p",{className:"bravo", textContent:appreciation(resultat.note, resultat.a)}), ...puces(resultat.detail), resultat.type === "examen" ? bilan(s) : "", el("p",{className:"decompte fermeture", textContent:`Fermeture dans ${secondes(resultat.fin)} s`}),
    bouton("Fermer le résultat", () => resultat = null));
  const actions = el("div",{className:"ligne"});
  const lancer = type => () => { ouvert = {sid:s.id, type}; resultat = null; montre = null; viser = `case-${s.id}-0`; };
  const attente = fini ? [] : s.inspections.filter(x => !x.fait);
  if (role === "user"){
    if (montre === s.id) actions.append(bouton("Cacher les mots", () => montre = null, "p"));
    else {
      if (dj.faits < dj.quota && !fini){
        if (E.minute >= dj.heures[dj.faits]) actions.append(bouton("Faire l’exercice", lancer("surprise"), "p"));
      }
      if (!dj.auto && !fini && !(s.type==="constante" && j>50)) actions.append(bouton("Auto-test", lancer("auto")));
      if (s.type==="constante" && !fini){
        if (j <= 15 && s.vues < 2) actions.append(bouton(`Voir les mots (${2-s.vues} restant)`, () => { s.vues++; montrer(s.id); }));
        if (j > 15 && j <= 50 && s.demandes < 2) actions.append(bouton(`Demander une inspection (${2-s.demandes} restante)`, () => {
          s.demandes++; s.inspections.push({libelle:"Inspection à la demande de l’utilisateur", fait:false}); }));
      }
      attente.forEach(x => actions.append(bouton("Répondre : " + x.libelle, lancer(x.libelle), "p")));
    }
  }
  if (role === "insp" && !fini && !examenDu(s) && !s.aDecouvrir){
    const libre = `Test surprise de l’inspecteur n° ${moiMeme().codeInsp}`;
    if (!attente.length) actions.append(bouton("Déclencher un test surprise", () => s.inspections.push({libelle:libre, fait:false})));
    else c.append(note("En attente de la réponse de l’utilisateur."));
  }
  if (fini && !s.perdue && s.type === "constante" && role === "user" && !s.avis) c.append(questionnaire(s));
  c.append(actions);
  if (fini) c.append(bouton("Terminer et ranger dans l’historique", () => { resultat = null; s.rangee = true; }));
  return c;
}
// ---------- jeux de pause ----------
const zoneJeu = el("section",{className:"carte jeu"});
const NIVEAUX = {facile:"Facile", moyen:"Moyen", difficile:"Difficile"};
const NOMS = {memory:"Memory des paires", lettres:"Lettres mélangées", suite:"La suite de mots", manquant:"Le mot disparu", dejavu:"Déjà vu ou nouveau ?", place:"Où était-il ?"};
let niveau = "facile";
const enPause = () => E.series.some(s => s.uid === E.moi && s.type === "constante" && !terminee(s) && [51,52].includes(jourDe(s)));
// Évite les mots des séries en cours ; complète avec eux seulement s'il en manque.
const motsLibres = n => {
  const pris = new Set(E.series.filter(s => s.uid === E.moi && !terminee(s)).flatMap(s => s.mots));
  return [...melange(MOTS.filter(m => !pris.has(m))), ...melange(MOTS.filter(m => pris.has(m)))].slice(0,n);
};

function nouveauJeu(choix){
  const rang = Object.keys(NIVEAUX).indexOf(niveau);
  const autres = Object.keys(NOMS).filter(t => t !== E.dernierJeu);
  const type = choix || autres[hasard(autres.length)];
  const g = {type, niveau, uid:E.moi, fini:false, erreurs:0, etape:0, retour:"", bon:true};
  if (type === "memory"){ const c = motsLibres([4,6,8][rang]); g.cartes = melange([...c,...c]); g.trouvees = []; g.vues = []; }
  if (type === "lettres"){
    g.mots = motsLibres(MOTS.length).filter(m => [m.length <= 5, m.length <= 7, m.length >= 6][rang]).slice(0,[3,4,5][rang]);
    preparerLettres(g);
  }
  if (type === "suite"){ g.mots = motsLibres([4,6,8][rang]); g.choix = melange(g.mots); g.voir = true; }
  if (type === "manquant"){ g.total = 3; g.taille = [4,6,8][rang]; preparerManquant(g); }
  if (type === "dejavu"){
    g.reserve = motsLibres([6,9,12][rang]); g.total = [10,15,20][rang]; g.vus = []; preparerDejaVu(g);
  }
  if (type === "place"){ g.total = 4; g.taille = [4,6,9][rang]; preparerPlace(g); }
  E.jeu = g; E.dernierJeu = type;
}
function preparerLettres(g){
  const m = g.mots[g.etape]; let l = melange([...m]);
  while (l.join("") === m && new Set(m).size > 1) l = melange([...m]);
  g.lettres = l; g.pris = [];
}
function preparerManquant(g){
  g.liste = motsLibres(g.taille); g.cache = g.liste[hasard(g.taille)]; g.voir = true;
  g.reste = melange(g.liste.filter(m => m !== g.cache));
  g.options = melange([g.cache, ...motsLibres(40).filter(m => !g.liste.includes(m)).slice(0,3)]);
}
function preparerDejaVu(g){
  const anciens = g.vus.filter(m => m !== g.courant);      // jamais deux fois de suite le même mot
  const neufs = g.reserve.filter(m => !g.vus.includes(m));
  g.courant = anciens.length && (hasard(2) === 0 || !neufs.length) ? anciens[hasard(anciens.length)] : neufs[0];
}
function preparerPlace(g){
  g.liste = motsLibres(g.taille); g.cible = hasard(g.taille); g.voir = true;
}
function finir(g){               // meilleur résultat par jeu et par niveau
  const cle = `${g.type}-${g.niveau}`, avant = E.records?.[cle];
  const pause = !g.libre && E.series.find(s => s.uid === g.uid && s.type === "constante" && !terminee(s) && [51,52].includes(jourDe(s)));
  const jour = (pause ? pause.pj?.[E.jour] : E.pointsJeux?.[E.jour]) || [];
  const bareme = {facile:[10,7,4], moyen:[20,14,8], difficile:[30,21,12]}[g.niveau];
  g.points = jour.length < PARTIES_COMPTEES ? bareme[g.erreurs === 0 ? 0 : g.erreurs < 3 ? 1 : 2] : 0;
  if (g.points && pause) pause.pj = {...pause.pj, [E.jour]:[...jour, g.points]};
  else if (g.points) E.pointsJeux = {...E.pointsJeux, [E.jour]:[...jour, g.points]};
  g.record = avant === undefined || g.erreurs < avant;
  E.records = {...E.records, [cle]:Math.min(avant ?? Infinity, g.erreurs)};
}
function jouer(action){ return () => {
  const g = E.jeu; if (!g) return dessinerJeu();
  action(g); if (g.fini && g.record === undefined) finir(g);
  garder(); dessinerJeu();
}; }
function reponseJeu(g, bon, texte){ g.bon = bon; g.retour = texte; if (!bon) g.erreurs++; }
const touche = (texte, action, classe="") => el("button",{type:"button", textContent:texte, className:classe, onclick:jouer(action)});

function dessinerJeu(){
  const g = E.jeu && E.jeu.uid === E.moi ? E.jeu : null;
  const contenu = [el("h2",{textContent: page === "jeux" ? "Galerie de jeux" : "Jeu de pause"})];
  const lancer = type => { nouveauJeu(type); E.jeu.libre = page === "jeux"; garder(); dessinerJeu(); };
  if (page === "jeux") contenu.push(el("p",{className:"points total", textContent:`Points aujourd’hui : ${enPoints(pointsDuJour())}`}),
    el("p",{className:"record", textContent:`Record en un jour : ${enPoints(recordJour())}`}));
  if (!g || g.fini){
    if (g) contenu.push(el("p",{className:"bravo", textContent:`🎉 ${NOMS[g.type]} terminé ! ${g.erreurs ? g.erreurs + " erreur(s)" : "Sans aucune erreur"}. ${"★".repeat(g.erreurs === 0 ? 3 : g.erreurs <= 3 ? 2 : 1)}`}));
    if (g) contenu.unshift(mascotte("joie"));
    if (g){
      const n = Math.max(0, 20 - g.erreurs * ({facile:3, moyen:2.5, difficile:2}[g.niveau]));
      contenu.push(el("strong",{textContent:`Note du jeu : ${n}/20, ${mention(n)}`}), el("p",{className:"bravo", textContent:appreciation(n, graine(g.type + g.niveau + E.jour + g.erreurs))}));
    }
    if (g) contenu.push(g.points ? el("p",{className:"points gain", textContent:`+${enPoints(g.points)} points`})
      : note("Les 5 parties qui rapportent des points aujourd’hui sont faites."));
    if (g) contenu.push(el("p",{className:"d", textContent: g.record ? "Nouveau record à ce niveau !" : `Votre record à ce niveau : ${E.records?.[`${g.type}-${g.niveau}`] || 0} erreur(s)`}));
    if (g) contenu.push(note("Ce message se ferme au bout de 30 secondes."), el("p",{className:"d finjeu"}));
    contenu.push(el("div",{className:"ligne"}, ...Object.entries(NIVEAUX).map(([v,t]) =>
      el("button",{type:"button", textContent:t, className: v === niveau ? "p" : "", onclick:() => { niveau = v; dessinerJeu(); }}))),
      page !== "jeux" ? "" : el("div",{className:"grille deux galerie"}, ...Object.entries(NOMS).map(([type,nom]) => {
        const r = E.records?.[`${type}-${niveau}`];
        return el("button",{type:"button", onclick:() => lancer(type)}, el("strong",{textContent:nom}),
          el("small",{textContent: r === undefined ? "Pas encore joué" : r === 0 ? "Record : sans faute" : `Record : ${r} erreur(s)`}));
      })),
      el("button",{type:"button", className:"p grand", textContent:"🎲 Lancer un jeu au hasard", onclick:() => lancer()}),
      page === "jeux" ? note("Les jeux de la galerie ne comptent pas dans vos séries.") : "");
    zoneJeu.replaceChildren(...contenu); return;
  }
  contenu.push(el("strong",{textContent:`${NOMS[g.type]} · ${NIVEAUX[g.niveau]}`}));
  let fait = 0, sur = 1;
  if (g.type === "memory"){
    fait = g.trouvees.length / 2; sur = g.cartes.length / 2;
    contenu.push(el("div",{className:"grille" + (innerWidth < 420 ? " trois" : "")}, ...g.cartes.map((m,i) => {
      const trouvee = g.trouvees.includes(i), vue = g.vues.includes(i);
      const b = touche(trouvee || vue ? m : "✦", j => {
        if (j.vues.length === 2) j.vues = [];             // les deux cartes précédentes se referment
        if (j.trouvees.includes(i) || j.vues.includes(i)) return;
        j.vues.push(i);
        if (j.vues.length < 2) return;
        const [a,b] = j.vues;
        if (j.cartes[a] === j.cartes[b]){ j.trouvees.push(a,b); j.vues = []; reponseJeu(j,true,"Une paire !"); j.fini = j.trouvees.length === j.cartes.length; }
        else { reponseJeu(j,false,"Pas la même paire."); setTimeout(() => { if (E.jeu === j && j.vues[0] === a && j.vues[1] === b){ j.vues = []; garder(); dessinerJeu(); } }, 1100); }
      }, "tuile" + (trouvee ? " ok" : vue ? " retournee" : ""));
      if (!trouvee && !vue) b.setAttribute("aria-label", `Carte n° ${i+1}`);
      return b;
    })));
  }
  if (g.type === "lettres"){
    fait = g.etape; sur = g.mots.length;
    contenu.push(note("Touchez les lettres dans le bon ordre."),
      el("p",{className:"grandmot", textContent:g.pris.map(i => g.lettres[i]).join("") || "…"}),
      el("div",{className:"ligne"}, ...g.lettres.map((l,i) => {
        const b = touche(l.toUpperCase(), j => {
          j.pris.push(i);
          if (j.pris.length < j.lettres.length) return;
          const essai = j.pris.map(k => j.lettres[k]).join("");
          const juste = bas(essai) === bas(j.mots[j.etape]) || MOTS.some(m => bas(m) === bas(essai));     // une autre combinaison valable compte aussi
          if (!juste){ j.pris = []; return reponseJeu(j,false,"Ce n’est pas le mot, recommencez."); }
          reponseJeu(j,true,`Oui : ${essai} !`);
          if (++j.etape === j.mots.length) j.fini = true; else preparerLettres(j);
        }, "tuile");
        b.disabled = g.pris.includes(i); return b;
      })), touche("Effacer", j => j.pris = []));
  }
  if (g.type === "suite"){
    fait = g.etape; sur = g.mots.length;
    if (g.voir) contenu.push(note("Retenez cette suite."), el("p",{className:"grandmot", textContent:g.mots.join(" → ")}),
      touche("C’est retenu", j => j.voir = false, "p"));
    else contenu.push(note(`Touchez le mot n° ${g.etape+1}.`), el("div",{className:"grille"}, ...g.choix.map(m => {
      const deja = g.mots.indexOf(m) < g.etape;
      const b = touche(m, j => {
        if (m !== j.mots[j.etape]) return reponseJeu(j,false,"Pas celui-là.");
        reponseJeu(j,true,"Bien !"); j.fini = ++j.etape === j.mots.length;
      }, "tuile" + (deja ? " ok" : ""));
      b.disabled = deja; return b;
    })), touche("Revoir la suite (compte une erreur)", j => { j.voir = true; j.erreurs++; }));
  }
  if (g.type === "manquant"){
    fait = g.etape; sur = g.total;
    if (g.voir) contenu.push(note("Retenez ces mots."), el("p",{className:"grandmot", textContent:g.liste.join(" · ")}),
      touche("C’est retenu", j => j.voir = false, "p"));
    else contenu.push(note("Quel mot a disparu ?"), el("p",{className:"grandmot", textContent:g.reste.join(" · ")}),
      el("div",{className:"ligne"}, ...g.options.map(m => touche(m, j => {
        if (m !== j.cache) return reponseJeu(j,false,"Non, cherchez encore.");
        reponseJeu(j,true,"Trouvé !");
        if (++j.etape === j.total) j.fini = true; else preparerManquant(j);
      }, "tuile"))));
  }
  if (g.type === "dejavu"){
    fait = g.etape; sur = g.total;
    const repondre = deja => j => {
      const vrai = j.vus.includes(j.courant);
      reponseJeu(j, deja === vrai, deja === vrai ? "Juste !" : `Raté, « ${j.courant} » était ${vrai ? "déjà vu" : "nouveau"}.`);
      if (!vrai) j.vus.push(j.courant);
      if (++j.etape === j.total) j.fini = true; else preparerDejaVu(j);
    };
    contenu.push(note("Avez-vous déjà vu ce mot pendant cette partie ?"), el("p",{className:"grandmot entre", textContent:g.courant}),
      el("div",{className:"ligne"}, touche("Déjà vu", repondre(true), "tuile"), touche("Nouveau", repondre(false), "tuile")));
  }
  if (g.type === "place"){
    fait = g.etape; sur = g.total;
    contenu.push(g.voir ? note("Retenez la place de chaque mot.") : el("p",{className:"grandmot", textContent:`Où était « ${g.liste[g.cible]} » ?`}),
      el("div",{className:"grille " + (g.taille === 4 ? "deux" : "trois")}, ...g.liste.map((m,i) => {
        const b = touche(g.voir ? m : "?", j => {
          if (j.voir) return;
          if (i !== j.cible) return reponseJeu(j,false,"Non, cherchez encore.");
          reponseJeu(j,true,"Trouvé !");
          if (++j.etape === j.total) j.fini = true; else preparerPlace(j);
        }, "tuile" + (g.voir ? " retournee" : ""));
        if (!g.voir) b.setAttribute("aria-label", `Case n° ${i+1}`);
        return b;
      })));
    if (g.voir) contenu.push(touche("C’est retenu", j => j.voir = false, "p"));
  }
  contenu.push(el("progress",{max:sur, value:fait, ariaLabel:"Avancement"}),
    el("p",{role:"status", className: g.bon ? "juste" : "faux", textContent:g.retour}),
    el("button",{type:"button", textContent:"Quitter la partie", onclick:() => { delete E.jeu; garder(); dessinerJeu(); }}));
  zoneJeu.replaceChildren(...contenu);
  if (g.fini) dessinerJeu();
}
let nbMots = 3;
const enCoursDe = type => E.series.some(x => x.uid === E.moi && x.type === type && !terminee(x));
function creation(){
  const u = moiMeme();
  const creer = (type, titre) => {
    const pris = enCoursDe(type);
    const b = bouton("", () => {
      const s = nouvelleSerie(E.moi, type, nbMots, false); resultat = null; montrer(s.id);
      // Une série hebdomadaire se renouvelle d'office ; la relance reste désactivable.
      if (type === "hebdo"){ u.relance = true; u.arret = false; u.hab = {depuis:E.jour, controle:E.jour, absences:[]}; } }, "choix");
    b.append(el("strong",{textContent:pris ? `${titre} : déjà en cours` : titre}), el("small",{textContent:type === "hebdo" ? "Une journée, avec de nouveaux mots chaque jour" : "53 jours, puis un test final"}));
    b.disabled = pris; return b;
  };
  return carte(el("h2",{textContent:"Nouvelle série"}),
    el("p",{textContent:"Combien de mots voulez-vous retenir ?"}),
    el("div",{className:"ligne"}, nommer(bouton("−", () => nbMots = Math.max(1, nbMots-1)), "Moins de mots"),
      el("strong",{className:"compteur", textContent:`${nbMots} mot(s)`}), nommer(bouton("+", () => nbMots = Math.min(10, nbMots+1)), "Plus de mots")),
    creer("constante", "Série continue"), creer("hebdo", "Série hebdomadaire"),
    bouton(`Relance chaque jour : ${u.relance ? "activée" : "désactivée"}`, () => {
      u.relance = !u.relance; u.arret = false;
      if (u.relance) u.hab = {depuis:E.jour, controle:E.jour, absences:[]};
    }),
    u.arret ? el("p",{className:"faux", textContent:"Relance arrêtée : 2 jours d’absence en moins de 30 jours."}) : "",
    note("Les mots s’affichent 30 secondes. La série continue s’arrête à la 3e absence. La relance hebdomadaire s’arrête à la 2e absence en 30 jours."));
}
function jaugeHebdo(u){
  const l = E.series.filter(x => x.uid === u.id && x.type === "hebdo");
  const duJourHebdo = l.find(x => !terminee(x));
  if (!u.relance && !duJourHebdo) return [];
  const depuis = u.relance ? u.hab?.depuis ?? E.jour : E.jour;
  const jours = l.filter(x => x.debut >= depuis && !x.aDecouvrir && x.joursActifs > 0).length;
  const fait = l.some(x => !x.aDecouvrir && x.dernier === E.jour && x.joursActifs > 0);
  const nb = u.relance ? u.hab?.absences.length || 0 : 0;
  const danger = u.relance && nb >= ABSENCES_HEBDO && !fait;
  return [el("div",{className:"flamme"}, el("span",{textContent:`🔥 ${jours}`}), el("strong",{textContent:"Hebdomadaire"})),
    el("progress",{max:1, value:fait ? 1 : 0, ariaLabel:"Activité du jour"}),
    u.relance ? el("p",{className:danger ? "faux" : "", textContent:`Absences : ${nb} sur ${ABSENCES_HEBDO} permise` +
      (nb ? ` (remise à zéro dans ${u.hab.absences[0] + PERIODE - E.jour} jour(s))` : "")}) : note("Relance désactivée : la série s’arrête ce soir."),
    el("strong",{className:danger ? "faux" : "", textContent: fait ? "✅ Activité faite aujourd’hui"
      : danger ? "⚠️ Une absence aujourd’hui arrête la relance !" : "⏳ Pas encore d’activité aujourd’hui"})];
}
function jauge(){                // suivi, bien visible en haut
  const u = moiMeme();
  const l = E.series.filter(x => x.uid === E.moi && x.type === "constante" && !terminee(x) && !x.aDecouvrir);
  const hebdo = jaugeHebdo(u);
  const points = totalPoints(), record = Math.max(u.record || 0, points);
  if (!l.length && !hebdo.length && !record) return null;
  return el("section",{className:"carte jauge"}, points ? el("p",{className:"points total", textContent:`⭐ ${enPoints(points)} points`}) : "",
    record ? el("p",{className:"record", textContent: points ? `Record : ${enPoints(record)} points` : `🏆 Record : ${enPoints(record)} points`}) : "", ...hebdo, ...l.flatMap(x => {
    const total = DUREES[x.type], j = Math.min(jourDe(x), total), nb = x.absences?.length || 0;
    const danger = x.type === "constante" && nb === MAX_ABSENCES - 1;
    const faitAujourdhui = x.dernier === E.jour && x.joursActifs > 0;
    const etat = faitAujourdhui ? "✅ Activité faite aujourd’hui" : enPauseSerie(x) ? "🎲 Pause : jouez !"
      : danger ? "⚠️ Une absence aujourd’hui arrête la série !" : "⏳ Pas encore d’activité aujourd’hui";
    return [el("div",{className:"flamme"}, el("span",{textContent:`🔥 ${x.joursActifs || 0}`}),
        el("strong",{textContent: x.type === "hebdo" ? "Hebdomadaire" : "Continue"})),
      el("progress",{max:total, value:j, ariaLabel:`Jour ${j} sur ${total}`}),
      note(`Jour ${j} sur ${total}`),
      x.type === "constante" ? el("p",{className: danger ? "faux" : "", textContent:`Absences : ${nb} sur ${MAX_ABSENCES}`}) : null,
      el("strong",{className: danger && !faitAujourdhui ? "faux" : "", textContent:etat})].filter(Boolean);
  }));
}
// Ce que dit la flamme : une phrase différente chaque jour.
const DIALOGUES = {
  vide: ["Choisissez vos mots, et c’est parti.", "Je m’ennuie un peu, on prend des mots ?", "J’ai un sac plein de mots, vous en voulez ?", "Une nouvelle aventure ? Je suis prête.", "Trois petits mots et je m’illumine.", "Allumez-moi avec une série !"],
  final: ["C’est le jour du test final. Prenez votre temps.", "Le grand jour ! J’ai mis mon plus beau feu.", "Respirez, ces mots sont vos vieux amis.", "Roulement de tambour pour le test final.", "Tout ce chemin pour ce moment, bravo déjà.", "Je croise mes petites flammes pour vous."],
  regarde: ["Prenez le temps de bien les regarder.", "Inventez une petite histoire avec eux.", "Fermez les yeux et revoyez-les.", "Imaginez-les en très grand et très coloré.", "Dites-les tout bas, ça aide.", "Accrochez chaque mot à un coin de la pièce."],
  pret: ["Un exercice vous attend !", "Surprise ! C’est à vous de jouer.", "Toc toc, c’est l’heure des mots.", "Vos mots s’impatientent.", "Petit défi en vue, je parie sur vous.", "Deux minutes pour épater la galerie ?"],
  nouveaux: ["De nouveaux mots vous attendent.", "Des mots tout frais, sortis du four.", "La livraison de mots est arrivée.", "Venez voir qui sont vos mots du jour.", "Un paquet surprise, on l’ouvre ?", "Nouveau jour, nouveaux copains."],
  risque: ["Une petite activité aujourd’hui, et votre série continue.", "Je vacille… un petit geste aujourd’hui ?", "Ne me laissez pas m’éteindre ce soir.", "Une minute suffit pour sauver la série.", "On a fait tout ça, on ne lâche pas !", "J’ai besoin d’une bûche : une activité !"],
  pause: ["C’est la pause : on joue ?", "Récréation ! Je choisis le jeu au hasard.", "Détente avant le grand jour, à vos jeux.", "Même les champions font une pause.", "On s’amuse, les mots se reposent.", "Qui bat son record aujourd’hui ?"],
  bravo: ["C’est fait pour aujourd’hui, bravo !", "Mission accomplie, je ronronne.", "Vous m’avez bien nourrie, merci.", "La série est au chaud.", "Encore un jour dans la poche !", "Je suis fière de nous."],
  nuit: ["Au lit, les mots vont se ranger tout seuls.", "Je baille, belle journée.", "Dormir, c’est réviser en secret.", "Bonne nuit, je garde la série au chaud.", "Tout est fait, je baisse la lumière.", "Rêvez bien, et pas en désordre."],
  calme: ["Rien d’urgent. Un auto-test, si vous en avez envie ?", "Tout est calme, je somnole à petit feu.", "Envie de vous tester ? Je regarde sans juger.", "Profitez, je veille.", "Vos mots sont toujours dans un coin de tête ?", "Une tasse de thé et un auto-test ?"]
};
// ---------- la flamme joue avec vous ----------
// Toucher : 10 réactions. Déplacer : 10 autres, dont une ouvre le jeu secret. Chacune sort avant qu'une revienne.
const REACTIONS = {toucher:[
  ["joie", "chatouille", "Hihi, ça chatouille !"],
  ["surprise", "saut", "Boing !"],
  ["joie", "toupie", "Youpi, une toupie !"],
  ["surprise", "peur", "Oh ! Vous m’avez fait peur."],
  ["joie", "grandit", "Je grandis quand vous êtes là."],
  ["dodo", "sieste", "Chut… je faisais une petite sieste."],
  ["amour", "coeur", "Un bisou tout chaud !"],
  ["clin", "penche", "Clin d’œil !"],
  ["inquiet", "atchoum", "Atchoum ! Pardon, une étincelle."],
  ["joie", "danse", "On danse ?"]],
deplacer:[
  ["joie", "manege", "Wouhou, un tour de manège !"],
  ["inquiet", "tremble", "Posez-moi doucement !"],
  ["tournis", "tourbillon", "J’ai la tête qui tourne…"],
  ["joie", "envol", "Je vole ! Je vole !"],
  ["calme", "ecrase", "Atterrissage réussi."],
  ["inquiet", "non", "Hé, ma maison, c’est ici !"],
  ["joie", "rebond", "Encore ! Encore !"],
  ["surprise", "etire", "Quelle poigne !"],
  ["clin", "etincelle", "Disparue… et me revoilà !"],
  ["joie", "secret", "Chut… vous avez trouvé mon jeu secret !"]]};
const t = (...l) => l.map(transform => ({transform}));
const MOUVEMENTS = {            // [images, durée en ms]
  chatouille:[t("rotate(0)","rotate(-9deg)","rotate(9deg)","rotate(-9deg)","rotate(9deg)","rotate(0)"),600],
  saut:[t("translateY(0)","translateY(6px) scale(1.1,.85)","translateY(-34px) scale(.92,1.1)","translateY(0) scale(1.1,.9)","translateY(0)"),750],
  toupie:[t("rotateY(0)","rotateY(1080deg)"),1100],
  peur:[t("scale(1)","scale(.6) translateY(14px)","scale(.62) translateY(14px)","scale(1.08)","scale(1)"),900],
  grandit:[t("scale(1)","scale(1.35) translateY(-10px)","scale(1.35) translateY(-10px)","scale(1)"),1300],
  sieste:[t("rotate(0) scale(1)","rotate(14deg) scale(.95,.9)","rotate(14deg) scale(1,.95)","rotate(14deg) scale(.95,.9)","rotate(0) scale(1)"),2600],
  coeur:[t("scale(1)","scale(1.22)","scale(1)","scale(1.22)","scale(1)"),900],
  penche:[t("rotate(0)","rotate(-20deg)","rotate(-20deg)","rotate(0)"),900],
  atchoum:[t("rotate(0)","rotate(-16deg) scale(1.06)","rotate(20deg) scale(.9,1.05) translateX(12px)","rotate(0)"),800],
  danse:[t("translateX(0) rotate(0)","translateX(-16px) rotate(-12deg)","translateX(16px) rotate(12deg)","translateX(-16px) rotate(-12deg)","translateX(16px) rotate(12deg)","translateX(0) rotate(0)"),1500],
  manege:[t("rotate(0)","rotate(720deg)"),1200],
  tremble:[t("translateX(0)","translateX(-7px)","translateX(7px)","translateX(-7px)","translateX(7px)","translateX(-4px)","translateX(0)"),550],
  tourbillon:[t("translate(0,0) rotate(0)","translate(14px,-8px) rotate(25deg)","translate(0,-16px) rotate(0)","translate(-14px,-8px) rotate(-25deg)","translate(0,0) rotate(0)"),1500],
  envol:[t("translateY(0)","translateY(-46px) rotate(-8deg)","translateY(-38px) rotate(8deg)","translateY(-46px) rotate(-8deg)","translateY(0)"),1800],
  ecrase:[t("scale(1)","scale(1.45,.5) translateY(30px)","scale(.85,1.2) translateY(-8px)","scale(1)"),850],
  non:[t("rotateY(0)","rotateY(45deg)","rotateY(-45deg)","rotateY(45deg)","rotateY(-45deg)","rotateY(0)"),900],
  rebond:[t("translateY(0)","translateY(-30px)","translateY(0) scale(1.08,.92)","translateY(-18px)","translateY(0)"),900],
  etire:[t("scale(1)","scale(.7,1.45)","scale(1.3,.8)","scale(1)"),900],
  etincelle:[t("scale(1) rotate(0)","scale(0) rotate(360deg)","scale(0) rotate(360deg)","scale(1.2) rotate(720deg)","scale(1) rotate(720deg)"),1300],
  secret:[t("scale(1) rotate(0)","scale(1.3) rotate(-360deg)","scale(1) rotate(-360deg)"),1200]
};
const sacs = {toucher:[], deplacer:[]};
let reaction = null, humeurJour = "calme", texteJour = "", finReaction;
const bouge = () => E.reglages.animations !== "non" && !matchMedia("(prefers-reduced-motion:reduce)").matches;
const flamme = el("div",{className:"joueuse"});
flamme.setAttribute("role","button"); flamme.tabIndex = 0; flamme.setAttribute("aria-label","Jouer avec la flamme");
function reagir(geste){
  if (!sacs[geste].length) sacs[geste] = melange(REACTIONS[geste].map((_,i) => i));
  const [humeur, mouvement, texte] = REACTIONS[geste][sacs[geste].pop()];
  reaction = {humeur, texte};
  flamme.replaceChildren(mascotte(humeur));
  const p = document.querySelector(".replique");
  if (p) p.textContent = texte;
  const [images, duration] = MOUVEMENTS[mouvement];
  if (bouge()) flamme.firstChild.animate(images, {duration, easing:"ease-in-out"});
  clearTimeout(finReaction);
  finReaction = setTimeout(() => {
    reaction = null; flamme.replaceChildren(mascotte(humeurJour));
    const q = document.querySelector(".replique");
    if (q) q.textContent = texteJour;
  }, 4500);
  if (mouvement === "secret") lancerSecret();
}
let prise = null;
const lacher = () => { prise = null; flamme.style.transform = ""; flamme.classList.remove("prise"); };
flamme.addEventListener("pointerdown", e => { prise = {x:e.clientX, y:e.clientY, dx:0, dy:0, loin:false}; try { flamme.setPointerCapture(e.pointerId); } catch {} });
flamme.addEventListener("pointermove", e => {
  if (!prise) return;
  prise.dx = e.clientX - prise.x; prise.dy = e.clientY - prise.y;
  if (!prise.loin && Math.hypot(prise.dx, prise.dy) < 12) return;
  prise.loin = true; flamme.classList.add("prise");
  flamme.style.transform = `translate(${prise.dx}px,${prise.dy}px) rotate(${Math.max(-30, Math.min(30, prise.dx / 6))}deg)`;
});
flamme.addEventListener("pointerup", () => {
  if (!prise) return;
  const {loin, dx, dy} = prise;
  lacher();
  if (loin && bouge()) flamme.animate(t(`translate(${dx}px,${dy}px)`, "translate(0,0)"), {duration:350, easing:"cubic-bezier(.3,1.6,.5,1)"});
  reagir(loin ? "deplacer" : "toucher");
});
flamme.addEventListener("pointercancel", lacher);
flamme.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " "){ e.preventDefault(); reagir("toucher"); }
  if (e.key.startsWith("Arrow")){ e.preventDefault(); reagir("deplacer"); }
});
// Jeu secret : toucher la flamme qui saute de case en case. Pour le plaisir : ni points ni série.
const DUREE_SECRET = 20;
const zoneSecret = el("section",{className:"carte jeu secret"});
let secret = null, minuterie;
function fermerSecret(){ clearInterval(minuterie); secret = null; zoneSecret.replaceChildren(); zoneSecret.remove(); }
function deplacerSecret(){ secret.case = (secret.case + 1 + hasard(8)) % 9; }
function lancerSecret(){
  clearInterval(minuterie);
  secret = {case:hasard(9), pris:0, fin:Date.now() + DUREE_SECRET*1000, pas:0};
  minuterie = setInterval(() => {
    if (!zoneSecret.isConnected) return fermerSecret();
    if (Date.now() >= secret.fin){
      clearInterval(minuterie); secret.fini = true;
      E.recordSecret = Math.max(E.recordSecret || 0, secret.pris); garder();
    } else if (++secret.pas % 4 === 0) deplacerSecret();
    dessinerSecret();
  }, 250);
  (document.querySelector(".jauge") || document.querySelector(".bienvenue"))?.after(zoneSecret);
  dessinerSecret();
}
function dessinerSecret(){
  const titre = el("h2",{textContent:"Attrape la flamme !"});
  if (secret.fini){
    zoneSecret.replaceChildren(titre, el("p",{className:"points gain", textContent:`Attrapée ${secret.pris} fois`}),
      note(`Record : ${E.recordSecret} fois`), el("button",{type:"button", textContent:"Fermer", onclick:fermerSecret}));
    return;
  }
  let grille = zoneSecret.querySelector(".grille");
  if (!grille){
    grille = el("div",{className:"grille trois"}, ...Array.from({length:9}, (_,i) => el("button",{type:"button", className:"tuile", onclick:() => {
      if (secret && !secret.fini && secret.case === i){ secret.pris++; secret.pas = 0; deplacerSecret(); dessinerSecret(); }
    }})));
    zoneSecret.replaceChildren(titre, el("strong",{className:"score"}), note(""), grille);
  }
  zoneSecret.querySelector(".score").textContent = `Attrapée ${secret.pris} fois`;
  zoneSecret.querySelector(".d").textContent = `Il reste ${secondes(secret.fin)} s`;
  [...grille.children].forEach((b,i) => {
    const ici = i === secret.case;
    b.setAttribute("aria-label", ici ? "La flamme est ici" : "Case vide");
    if (ici !== !!b.firstChild) b.replaceChildren(...(ici ? [mascotte("joie","petite")] : []));
  });
}
// Tirée au sort selon le jour et la personne, sans répéter celle de la veille.
function replique(cle){
  const l = DIALOGUES[cle], tirage = j => graine(`${j}|${cle}|${moiMeme().code}`) % l.length;
  const i = tirage(E.jour);
  return l[i === tirage(E.jour - 1) ? (i + 1) % l.length : i];
}
function bienvenue(){            // la flamme dit où on en est, sans jamais annoncer un exercice à venir
  const l = mesSeries().filter(x => !terminee(x)), h = Math.floor(E.minute / 60);
  const fait = x => x.dernier === E.jour && x.joursActifs > 0;
  const pret = x => { const dj = duJour(x); return !x.aDecouvrir && (x.inspections.some(i => !i.fait) || dj.faits < dj.quota && E.minute >= dj.heures[dj.faits]); };
  const risque = l.some(x => x.type === "constante" && x.absences?.length === MAX_ABSENCES - 1 && !fait(x) && !enPauseSerie(x))
    || moiMeme().relance && moiMeme().hab?.absences.length >= ABSENCES_HEBDO && l.some(x => x.type === "hebdo" && !fait(x));
  const [humeur, cle] = !l.length ? ["calme", "vide"]
    : l.some(examenDu) ? ["joie", "final"]
    : montre !== null ? ["calme", "regarde"]
    : l.some(pret) ? ["joie", "pret"]
    : l.some(x => x.aDecouvrir) ? ["joie", "nouveaux"]
    : risque ? ["inquiet", "risque"]
    : enPause() ? ["joie", "pause"]
    : l.every(fait) ? (h >= 21 ? ["dodo", "nuit"] : ["joie", "bravo"])
    : ["calme", "calme"];
  humeurJour = humeur; texteJour = replique(cle);
  flamme.replaceChildren(mascotte(reaction?.humeur || humeur));
  return el("section",{className:"carte bienvenue"}, flamme,
    el("div",{}, el("h2",{textContent:h >= 18 || h < 5 ? "Bonsoir !" : "Bonjour !"}), el("p",{className:"replique", textContent:reaction?.texte || texteJour})));
}
function gestion(){
  const role = E.role, inspecteurs = E.users.filter(u => u.codeInsp && !u.ferme);
  const gens = carte(el("h2",{textContent:"Comptes"}));
  E.users.forEach(u => {
    const fiche = el("div",{className:"compte"}, el("strong",{textContent:`Utilisateur n° ${u.code}`}));
    if (u.ferme) fiche.append(note("Compte clôturé."));
    else {
      fiche.append(choisir("attr"+u.id, `Inspecteur de l’utilisateur ${u.code}`,
        [[0,"Sans inspecteur"], ...inspecteurs.filter(i => i.id !== u.id).map(i => [i.id, `Inspecteur n° ${i.codeInsp}`])],
        u.insp || 0, v => {
        if (v && v !== u.insp && suivis(v) >= MAX_SUIVIS){ message = `Cet inspecteur suit déjà ${MAX_SUIVIS} personnes.`; return; }
        u.insp = v || null; }));
      if (u.codeInsp) fiche.append(note(`Aussi inspecteur n° ${u.codeInsp}`), bouton("Nouveau numéro d’inspecteur", () => {
        const ancien = u.codeInsp; u.codeInsp = chiffres(20); tracer(`inspecteur n° ${ancien} devenu n° ${u.codeInsp}`); }));
      else fiche.append(bouton("Nommer inspecteur", () => { u.codeInsp = chiffres(20); tracer(`utilisateur n° ${u.code} nommé inspecteur`); }));
      if (role !== "admin") fiche.append(...confirmer("ferme"+u.id, "Clôturer ce compte", () => {
        u.ferme = true; u.demande = null;
        E.users.forEach(x => { if (x.insp === u.id) x.insp = null; if (x.demande === u.id) x.demande = null; });
        tracer(`compte n° ${u.code} clôturé de force`);
      }));
    }
    gens.append(fiche);
  });
  gens.append(bouton("Ajouter un utilisateur", () => E.users.push(nouvelUtilisateur(E.users.length + 1))));
  const blocs = [gens];
  if (role === "sadmin" || role === "createur")
    blocs.push(carte(el("h2",{textContent:"Traces"}), ...(E.traces.length ? E.traces.map(note) : [note("Aucune trace.")])));
  return blocs;
}
const MAX_SUIVIS = 15;
const suivis = id => E.users.filter(u => u.insp === id).length;
function pagePersonnes(){          // onglet de l'inspecteur
  const gens = E.users.filter(u => u.insp === E.moi && !u.ferme);
  if (!gens.length) return [note("Personne ne vous est attribué. Vous pouvez proposer à un proche depuis Mon compte.")];
  return [note(`${gens.length} personne(s) suivie(s) sur ${MAX_SUIVIS}`), ...gens.flatMap(u => {
    const series = E.series.filter(x => x.uid === u.id).reverse();
    return [el("h2",{textContent:`Utilisateur n° ${u.code}`}),
      ...(series.length ? series.map(x => {
        const c = terminee(x) ? carte(el("h2",{textContent:`Série ${x.id}`}), note("Terminée")) : ecranSerie(x, true);
        c.append(statistiques(x), x.resultats.length ? evolution(x) : "");
        return c;
      }) : [note("Aucune série.")])];
  })];
}
function prochesDuCompte(){        // inspecter un proche, avec son accord
  const u = moiMeme(), c = [el("h2",{textContent:"Inspection entre proches"})];
  if (u.demande){
    const d = utilisateur(u.demande);
    c.push(el("p",{textContent:`L’inspecteur n° ${d.codeInsp} demande à vous suivre. Il verra vos mots et vos résultats.`}),
      el("div",{className:"ligne"}, bouton("Accepter", () => {
        if (suivis(d.id) >= MAX_SUIVIS) message = `Cet inspecteur suit déjà ${MAX_SUIVIS} personnes.`; else u.insp = d.id;
        u.demande = null; }, "p"), bouton("Refuser", () => u.demande = null)));
  }
  if (u.insp) c.push(note(`Votre inspecteur : n° ${utilisateur(u.insp).codeInsp}`), bouton("Retirer mon inspecteur", () => u.insp = null));
  const champ = el("input",{id:"proche", inputMode:"numeric", maxLength:15, autocomplete:"off"});
  c.push(el("label",{htmlFor:champ.id, textContent:"Numéro utilisateur (15 chiffres) du proche à suivre"}), champ,
    bouton("Envoyer la demande", () => {
      const autre = E.users.find(x => x.code === champ.value.trim() && !x.ferme);
      if (!autre || autre === u){ message = "Aucun autre compte avec ce numéro."; return; }
      if (autre.insp === u.id){ message = "Vous suivez déjà cette personne."; return; }
      if (suivis(u.id) >= MAX_SUIVIS){ message = `Vous suivez déjà ${MAX_SUIVIS} personnes, c’est le maximum.`; return; }
      u.codeInsp ??= chiffres(20); autre.demande = u.id; message = "Demande envoyée. Votre proche doit l’accepter.";
    }));
  return carte(...c);
}
const nuit = matchMedia("(prefers-color-scheme:dark)");
nuit.addEventListener("change", () => appliquer());
function styleActuel(){         // chaque style garde son propre thème de couleurs
  const r = E.reglages, style = Object.hasOwn(STYLES, r.style) ? r.style : "chaleur", themes = STYLES[style][1], choisi = r.couleurs?.[style];
  return {style, themes, couleurs:Object.hasOwn(themes, choisi) ? choisi : Object.keys(themes)[0]};
}
function choixStyle(){
  const {style, themes, couleurs} = styleActuel(), sombre = document.documentElement.style.colorScheme === "dark";
  const tuile = (actif, b) => { b.setAttribute("aria-pressed", actif); return b; };
  return [el("h2",{textContent:"Style"}),
    el("div",{className:"grille deux apercus"}, ...Object.entries(STYLES).map(([k,[nom]]) => {
      const b = tuile(k === style, bouton(nom, () => E.reglages.style = k)); b.dataset.style = k; return b; })),
    el("h2",{textContent:"Thème"}),
    el("div",{className:"grille trois apercus"}, ...Object.entries(themes).map(([k,t]) => {
      const b = tuile(k === couleurs, bouton("", () => E.reglages.couleurs = {...E.reglages.couleurs, [style]:k})), c = t[sombre ? 2 : 1].split(" ");
      b.append(el("i",{}, ...[0,5,8].map(n => { const x = el("b"); x.style.background = "#" + c[n]; return x; })), el("span",{textContent:t[0]}));
      return b; }))];
}
let icone = -1;
function iconeDuJour(){
  if (icone === deguisement()) return;
  icone = deguisement();
  const svg = mascotte("joie").firstChild.outerHTML.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace('viewBox="0 0 100 110"', 'viewBox="-10 -18 120 134"');
  let lien = document.querySelector('link[rel="icon"]');
  if (!lien) document.head.append(lien = el("link",{rel:"icon"}));
  lien.type = "image/svg+xml"; lien.href = "data:image/svg+xml," + encodeURIComponent(svg);
  // Icône proposée au moment de l'ajout à l'écran d'accueil (images fournies par le site).
  const accueil = document.querySelector('link[rel="apple-touch-icon"]');
  if (accueil) accueil.href = icone < 0 ? "icone-192.png" : `icone-h${icone}.png`;
}
setInterval(() => iconeDuJour(), 60000);
function choixIcone(){
  const m = modeIcone();
  const choisir = v => () => { E.reglages.icone = v; iconeMessage = null; };
  const bouton_ = (v, contenu, nom) => { const b = bouton("", choisir(v), m === v ? "p" : ""); b.append(contenu); b.setAttribute("aria-pressed", m === v); if (nom) b.setAttribute("aria-label", nom); b.dataset.icone = v; return b; };
  return [el("h3",{textContent:"Icône"}),
    ...[["notif","Au hasard, change à chaque message"],["5h","Au hasard, change toutes les 5 heures"],["jour","Au hasard, change chaque jour"],["defaut","Par défaut : la flamme simple"]]
      .map(([v,t]) => bouton_(v, el("span",{textContent:t}))),
    note("Ou choisissez-en une :"),
    el("div",{className:"icones"}, ...DEGUISEMENTS.map((_, i) => bouton_(String(i), mascotte("joie","petite",i), `Icône ${i + 1}`))),
    note("Sur l’écran d’accueil, l’icône reste celle choisie au moment de l’installation : le téléphone ne permet pas de la changer ensuite.")];
}
function appliquer(){
  iconeDuJour();
  const r = E.reglages, h = document.documentElement;
  const theme = r.theme === "auto" ? themeInitial : r.theme;
  if (theme) h.dataset.theme = theme; else delete h.dataset.theme;
  const {style, couleurs} = styleActuel(), sombre = (theme || (nuit.matches ? "dark" : "light")) === "dark";
  h.dataset.style = style; h.style.colorScheme = sombre ? "dark" : "light";
  STYLES[style][1][couleurs][sombre ? 2 : 1].split(" ").forEach((c,i) => h.style.setProperty("--" + COULEURS[i], "#" + c));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(h).getPropertyValue("--fond"));
  h.style.fontSize = r.taille + "%";
  h.classList.toggle("fige", r.animations === "non");
}
function reglage(cle, titre, options){
  const n = el("select",{id:"r-"+cle, onchange:e => { E.reglages[cle] = e.target.value; garder(); rendre(); }},
    ...options.map(([v,t]) => el("option",{value:v,textContent:t})));
  n.value = E.reglages[cle];
  return [el("label",{htmlFor:n.id, textContent:titre}), n];
}
function pageAffichage(){
  return carte(el("h2",{textContent:"Affichage"}),
    ...choixStyle(),
    ...choixIcone(),
    ...reglage("theme","Luminosité",[["auto","Automatique"],["light","Clair"],["dark","Sombre"]]),
    ...reglage("taille","Taille du texte",[["100","Normale"],["115","Grande"],["130","Très grande"]]),
    ...reglage("animations","Animations des jeux",[["oui","Activées"],["non","Désactivées"]]));
}
function pageCompte(){
  const u = moiMeme();
  const c = carte(el("h2",{textContent:"Mon compte"}),
    note("Votre numéro d’utilisateur"), el("strong",{className:"numero", textContent:u.code}),
    ...(u.codeInsp ? [note("Votre numéro d’inspecteur"), el("strong",{className:"numero", textContent:u.codeInsp})] : []),
    AVEC_COMPTES && Compte.session ? "" : note("Vos données restent sur cet appareil. Personne d’autre ne les voit."), AVEC_COMPTES ? "" : note("E-mail, mot de passe, rôles et inspecteur : disponibles quand les comptes en ligne seront activés."));
  if (BETA) c.append(effacer
    ? el("div",{className:"ligne"}, el("strong",{textContent:"Effacer toutes vos séries et vos résultats ? C’est définitif."}),
        bouton("Oui, tout effacer", async () => {
          const ids = E.series.map(x => "serie" + x.id);
          E.series = []; E.purge = Date.now(); delete E.jeu; delete E.records; delete E.pointsJeux; delete E.recordSecret; Object.assign(moiMeme(), {relance:false, arret:false, hab:null, record:0, closes:[]}); effacer = false; message = "Vos données sont effacées.";
          for (const id of ids){ delete connu[id]; try { await col?.doc(id).delete(); } catch { message = "Une série n’a pas pu être effacée."; rendre(); } }
        }), bouton("Annuler", () => effacer = false, "p"))
    : bouton("Effacer mes données", () => effacer = true));
  const fichier = el("input",{id:"restaurer", type:"file", accept:".json,application/json", onchange: async () => {
    try {
      const d = JSON.parse(await fichier.files[0].text());
      const valide = Array.isArray(d.series) && d.users?.[0]?.code && d.reglages &&
        d.series.every(x => Array.isArray(x.mots) && x.jours && ["resultats","examens","inspections"].every(k => Array.isArray(x[k])));
      if (!valide) throw new Error();
      // La sauvegarde remplace tout, y compris la copie en ligne : elle est datée d'aujourd'hui.
      d.qui = E.qui; d.purge = Date.now(); d.series.forEach(x => x.nee = d.purge + 1);
      E = d; migrer(); localStorage.setItem(CLE, JSON.stringify(E)); if (AVEC_COMPTES) Compte.restaurer(); location.reload();
    } catch { message = "Ce fichier n’est pas une sauvegarde valide."; rendre(); }
  }});
  c.append(bouton("Sauvegarder mes données", sauvegarder),
    el("label",{htmlFor:"restaurer", textContent:"Restaurer une sauvegarde (remplace les données actuelles)"}), fichier);
  return c;
}
function avancer(minutes){
  const t = E.minute + minutes, jours = Math.floor(t / 1440);
  E.jour += jours; E.minute = t % 1440;
  if (jours){ ouvert = resultat = montre = null; }
}
function barreRoles(){     // toujours visible dans la version de test
  const role = el("select",{id:"role", onchange:e => { E.role = e.target.value; page = "accueil"; ouvert = resultat = montre = null; message=""; garder(); rendre(); }},
    ...Object.entries(ROLES).map(([v,t]) => el("option",{value:v,textContent:t})));
  role.value = E.role;
  return carte(el("label",{htmlFor:"role", textContent:"Rôle simulé"}), role,
    E.role === "user" ? choisir("moi", "Utilisateur simulé", E.users.map(u => [u.id, `Utilisateur n° ${u.code}${u.codeInsp ? " (inspecteur)" : ""}`]), E.moi, v => { E.moi = v; page = "accueil"; ouvert = resultat = montre = null; }) : null,
    null,
    el("strong",{id:"horloge", textContent:`Jour ${E.jour} · ${hhmm(E.minute)}`}),
    el("div",{className:"ligne"}, bouton("+1 heure", () => avancer(60)), bouton("+1 jour", () => avancer(1440)), bouton("+7 jours", () => avancer(7*1440))));
}
function pageOutils(){
  return carte(el("h2",{textContent:"Outils de test"}), note("Efface toutes les données simulées."),
    bouton("Recommencer", () => { E = {...neuf(), minute:8*60, reglages:E.reglages}; ouvert = resultat = montre = null; page = "accueil"; }));
}
const mesSeries = () => [...E.series].reverse().filter(s =>
  E.role === "user" ? s.uid === E.moi : true);
function pageHistorique(){
  const finies = mesSeries().filter(terminee);
  if (!finies.length) return [note("Aucune série terminée pour le moment.")];
  return finies.map(s => {
    const final = s.resultats.find(r => r.type === "examen");
    return carte(el("h2",{textContent:`Série ${s.id}`}), E.role === "user" ? null : note(nomDe(s)),
      suiteMots(s),
      final ? el("strong",{textContent:`Test final : ${final.note}/20, ${mention(final.note)}`}) : null,
      el("strong",{textContent:`${enPoints(pointsSerie(s))} points`}),
      bilan(s),
      s.perdue ? note(phase(s)) : null,
      el("details",{}, el("summary",{textContent:`Tous les essais (${s.resultats.length})`}),
        ...s.resultats.map(r => note(`Jour de série ${r.jour - s.debut + 1} · ${libelle(r.type)} · ${r.note}/20`))),
      avis(s));
  });
}
const jourResultat = (s,r) => r.js ?? r.jour - s.debut + 1;
const moyenne = l => l.length ? l.reduce((t,r) => t + r.note, 0) / l.length : null;
function evolution(s){
  const avant = E.series.filter(x => x.uid === s.uid && x.type === s.type && x.id < s.id && x.resultats.length).pop();
  const jours = Math.max(1, ...s.resultats.map(r => jourResultat(s,r)));
  const periodes = [["3 premiers jours",3],["7 premiers jours",7],[`${jours} premiers jours`,jours],["Toute la série",Infinity]]
    .filter(([,n], i) => i === 3 || (i === 2 ? n !== 3 && n !== 7 : n <= jours));
  return el("div",{}, el("strong",{textContent:"Évolution"}),
    note(avant ? `Comparaison avec la série ${avant.id}, sur la même période.` : "Pas de série précédente du même type à comparer."),
    ...periodes.map(([nom,n]) => {
      const note1 = x => moyenne(x.resultats.filter(r => jourResultat(x,r) <= n));
      const a = note1(s), b = avant ? note1(avant) : null;
      let texte = `${nom} : ${a === null ? "–" : a.toFixed(1) + "/20"}`;
      if (a !== null && b !== null){
        const e = a - b;
        texte += ` (avant ${b.toFixed(1)}, ${e > 0.05 ? "▲ mieux, +" + e.toFixed(1) : e < -0.05 ? "▼ moins bien, " + e.toFixed(1) : "= stable"})`;
      }
      return el("p",{textContent:texte});
    }));
}
function pageStatistiques(){
  const l = mesSeries();
  if (!l.length) return [note("Aucune série pour le moment.")];
  return l.map(s => carte(el("h2",{textContent:`Série ${s.id}`}), E.role === "user" ? null : note(nomDe(s)), statistiques(s),
    E.role !== "user" && s.resultats.length ? evolution(s) : null));
}
function guide(){
  return carte(el("h2",{textContent:"Comment ça marche"}),
    el("p",{textContent:"1. Créez une série et mémorisez les mots en 30 secondes."}),
    el("p",{textContent:"2. Revenez dans la journée : des exercices vous attendront."}),
    el("p",{textContent:"3. Ne manquez pas de jours pour garder votre série."}),
    bouton("J’ai compris", () => E.reglages.guide = "vu", "p"));
}
function rendre(){
  if (pret){ actualiser(); cloturerPoints(); }
  appliquer();
  const pages = {accueil:"Mes séries", jeux:"Jeux", historique:"Historique", statistiques:"Statistiques", affichage:"Affichage", compte:"Mon compte", ...(BETA ? {} : {outils:"Outils de test"})};
  if (AVEC_COMPTES) Compte.menu(pages); else if (page === "personnes" || page === "gestion") page = "accueil";
  const barre = el("header",{className:"barre"}, el("h1",{textContent:"Mots"}),
    el("button",{type:"button", id:"menu", textContent:"☰ Menu", ariaExpanded:String(menuOuvert), onclick:() => { menuOuvert = !menuOuvert; rendre(); }}));
  const menu = menuOuvert && el("nav",{className:"carte"}, ...Object.entries(pages).map(([v,t]) =>
    bouton(t, () => { page = v; menuOuvert = false; effacer = false; }, v === page ? "p" : "")));
  const blocs = [barre, menu,
    !BETA && barreRoles(),
    probleme && note(probleme),
    message && bulle()];
  const series = l => [...l].reverse().map(x => ecranSerie(x));
  if (!pret) blocs.push(note("Chargement de vos séries…"));
  else if (E.role === "user" && moiMeme().ferme) blocs.push(note("Ce compte a été clôturé. Contactez un administrateur."));
  else if (AVEC_COMPTES && page === "personnes") blocs.push(...Compte.personnes());
  else if (AVEC_COMPTES && page === "gestion") blocs.push(...Compte.gestion());
  else if (page === "jeux"){ blocs.push(zoneJeu); dessinerJeu(); }
  else if (page === "historique") blocs.push(...pageHistorique());
  else if (page === "statistiques") blocs.push(...pageStatistiques());
  else if (page === "affichage") blocs.push(pageAffichage());
  else if (page === "compte"){ if (AVEC_COMPTES) blocs.push(Compte.demande(), Compte.carte()); blocs.push(pageCompte()); if (!BETA && E.role === "user") blocs.push(prochesDuCompte()); }
  else if (page === "outils") blocs.push(pageOutils());
  else if (E.role === "user"){
    const enCours = mesSeries().filter(x => !terminee(x) || resultat?.sid === x.id || (x.type === "constante" && !x.rangee && !x.avis));
    blocs.push(AVEC_COMPTES ? Compte.demande() : null, bienvenue(), carteInstaller(), carteSauvegarde(), E.reglages.guide ? null : guide(), jauge(), secret ? zoneSecret : null, ...enCours.map(x => ecranSerie(x)), enPause() ? zoneJeu : null, creation());
    if (enPause()) dessinerJeu();
  } else blocs.push(...gestion(), ...mesSeries().filter(x => !terminee(x)).map(x => ecranSerie(x)));
  // L'écran est redessiné en entier : on remet le curseur au même endroit.
  const avant = document.activeElement, dedans = avant?.closest?.("#app") ? avant : null;
  const curseur = dedans && [dedans.id, dedans.tagName, dedans.getAttribute("aria-label") || dedans.textContent, dedans.selectionStart, dedans.selectionEnd];
  document.getElementById("app").replaceChildren(...blocs.filter(Boolean));
  const cible = viser ? document.getElementById(viser) : curseur && (curseur[0] ? document.getElementById(curseur[0])
    : [...document.querySelectorAll("#app " + curseur[1])].find(n => (n.getAttribute("aria-label") || n.textContent) === curseur[2]));
  if (cible){
    cible.focus({preventScroll:!viser});
    if (!viser && curseur[3] != null) try { cible.setSelectionRange(curseur[3], curseur[4]); } catch {}
  }
  viser = null;
  garder();
  if (AVEC_COMPTES) Compte.changement?.();
}
function changerDeJour(){
  if (BETA && E.jour !== aujourdhui()){ E.jour = aujourdhui(); ouvert = resultat = montre = null; rendre(); }
}
setInterval(changerDeJour, 30000);
setInterval(() => { if (BETA && E.minute !== maintenant() && !ouvert && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)){ E.minute = maintenant(); rendre(); } }, 30000);
document.addEventListener("visibilitychange", changerDeJour);
setInterval(() => {
  if (montre === null) return;
  if (!restant()){ montre = null; return rendre(); }
  const d = document.querySelector(".decompte");
  if (d) d.textContent = `Masqués dans ${restant()} s`;
  const t = document.querySelector(".temps");
  if (t) t.value = restant();
}, 250);
setInterval(() => {
  if (resultat){
    if (!secondes(resultat.fin)){ resultat = null; return rendre(); }
    const d = document.querySelector(".fermeture");
    if (d) d.textContent = `Fermeture dans ${secondes(resultat.fin)} s`;
  }
  const g = E.jeu;
  if (g?.fini){
    g.finA ??= Date.now() + DUREE*1000;
    if (!secondes(g.finA)){ delete E.jeu; garder(); if (zoneJeu.isConnected) dessinerJeu(); }
    else { const d = zoneJeu.querySelector(".finjeu"); if (d) d.textContent = `Fermeture dans ${secondes(g.finA)} s`; }
  }
}, 250);
// Deux onglets ouverts : chacun reprend ce que l'autre vient d'enregistrer.
addEventListener("storage", e => {
  if (e.key !== CLE || !e.newValue) return;
  let d;
  try { d = JSON.parse(e.newValue); } catch { return; }
  if (d.qui !== E.qui) return location.reload();      // un autre compte est ouvert dans l'autre onglet : on ne mélange rien
  E = d;
  if (BETA){ E.jour = aujourdhui(); E.minute = maintenant(); }
  rendre();
});
function noterSauvegarde(){ try { localStorage.setItem("mots-sauvegarde", Date.now()); } catch {} }
function sauvegarder(){
  const a = el("a",{href:URL.createObjectURL(new Blob([JSON.stringify({...E, qui:undefined})],{type:"application/json"})), download:`mots-sauvegarde-${new Date().toISOString().slice(0,10)}.json`});
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  noterSauvegarde();
}
function carteSauvegarde(){
  if (!E.series.length) return null;
  let derniere = 0; try { derniere = Number(localStorage.getItem("mots-sauvegarde")); } catch { return null; }
  if (!derniere){ noterSauvegarde(); return null; }        // le premier mois commence avec la première série
  if (Date.now() - derniere < 30*86400000) return null;
  return carte(el("h2",{textContent:"Sauvegarde du mois"}), note("Enregistrez une copie de vos séries, au cas où vous perdriez cet appareil."),
    bouton("Sauvegarder mes données", sauvegarder, "p"), bouton("Le mois prochain", noterSauvegarde));
}
let demandeInstall = null, aideInstall = false;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); demandeInstall = e; rendre(); });
addEventListener("appinstalled", () => { demandeInstall = null; try { localStorage.setItem("mots-installer", "non"); } catch {} rendre(); });
function carteInstaller(){
  if (location.protocol === "file:" || matchMedia("(display-mode: standalone)").matches || navigator.standalone) return null;
  try { if (localStorage.getItem("mots-installer") === "non") return null; } catch {}
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const etapes = iOS
    ? ["1. Ouvrez cette page dans Safari.", "2. Touchez le bouton Partager (le carré avec une flèche).", "3. Choisissez « Sur l’écran d’accueil », puis « Ajouter ».",
       "Installez avant de créer vos séries : l’application installée ne reprend pas celles de Safari."]
    : ["1. Ouvrez le menu du navigateur.", "2. Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil »."];
  return carte(el("h2",{textContent:"Mots sur votre téléphone"}), note("Une icône sur l’écran d’accueil, utilisable sans internet."),
    el("button",{type:"button", id:"installer", className:"p", textContent:"Installer l’application", onclick:async () => {
      if (demandeInstall){ const d = demandeInstall; demandeInstall = null; d.prompt(); await d.userChoice; } else aideInstall = true;
      rendre();
    }}),
    ...(aideInstall ? etapes.map(t => note(t)) : []),
    bouton("Masquer", () => { try { localStorage.setItem("mots-installer", "non"); } catch {} }));
}
// Comptes et synchronisation avec Firebase (actifs seulement si config.js est rempli).
const AVEC_COMPTES = !!FIREBASE;
const Compte = {session:null, etat:"", charge:null, mode:"", question:null, bloque:false};
if (AVEC_COMPTES){
  const CLE_SYNC = CLE + "-sync";
  let auth, base, profil = null;
  // E.qui : propriétaire des données, enregistré avec elles pour ne jamais les attribuer à quelqu'un d'autre.
  // sync : {qui, vu, envoyer, compte} : version vue en ligne, reste-t-il à envoyer, un compte est-il ouvert ici.
  const lireSync = () => { try { return JSON.parse(localStorage.getItem(CLE_SYNC)) || {}; } catch { return {}; } };
  let sync = lireSync();
  if (sync.qui !== E.qui) sync = {compte:sync.compte, qui:E.qui, vu:0, envoyer:!!E.qui};
  let derniereFiche = "", attente = null, envoi = null, pret = false;

  const garderSync = () => { try { localStorage.setItem(CLE_SYNC, JSON.stringify(sync)); } catch {} };
  const garderTout = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch {} garderSync(); };      // les données d'abord
  const contenuDe = e => { const {jour, minute, qui, ...reste} = e; return reste; };
  const texteLocal = () => JSON.stringify(contenuDe(E));
  const doc = (collection, id) => base.collection(collection).doc(id);
  const delai = (p, ms = 15000) => Promise.race([p, new Promise((_, non) => setTimeout(() => non(new Error("delai")), ms))]);
  const vierge = () => { const {theme, style, couleurs, taille, animations, guide, icone} = E.reglages; return {...neuf(), reglages:{theme, style, couleurs, taille, animations, guide, icone}, jour:E.jour, minute:E.minute}; };
  const installer = (contenu, qui) => { E = {...vierge(), ...contenu, jour:E.jour, minute:E.minute, qui}; if (!qui) delete E.qui; migrer(); reglerCles(); };
  let dernier = sync.envoyer ? "" : texteLocal();      // dernier contenu identique à la version en ligne

  // Firebase n'est téléchargé que si l'on ouvre « Mon compte » ou si un compte a déjà servi ici.
  Compte.demarrer = () => Compte.charge ??= (async () => {
    for (const f of ["firebase-app.js","firebase-auth.js","firebase-firestore.js"]) await new Promise((oui, non) =>
      document.head.append(Object.assign(document.createElement("script"), {src:f, onload:oui, onerror:non})));
    firebase.initializeApp(FIREBASE);
    auth = firebase.auth(); base = firebase.firestore();
    if (FIREBASE.emulateur && location.hostname === "localhost"){
      auth.useEmulator("http://127.0.0.1:9099", {disableWarnings:true}); base.useEmulator("127.0.0.1", 8080);
    }
    auth.languageCode = LANGUE;
    auth.onAuthStateChanged(async u => {
      // Adresse non confirmée : pas connecté, sauf dispense accordée par le créateur.
      let ok = !!u?.emailVerified;
      if (u && !ok) ok = await estDispense(u.uid);
      if (u && auth.currentUser !== u) return;          // déconnecté entre-temps
      const session = ok ? u : null;
      const nouveau = session?.uid !== Compte.session?.uid;
      Compte.session = session;
      if (nouveau){ arreter(); profil = null; Compte.sansProfil = false; invitations = codeRequis = contact = cree = null; Compte.aChanger = false; }
      if (!session){ pret = false; Compte.question = null; }
      if (!!session !== !!sync.compte){ sync.compte = !!session; garderSync(); }
      if (nouveau && session) recevoir(); else rendre();
    });
    Compte.pret = true; rendre();
  })().catch(() => { Compte.charge = null; Compte.etat = "Synchronisation impossible. Vérifiez votre connexion."; rendre(); });

  // ----- Fusion de deux copies : aucun essai n'est perdu -----
  const cleDe = s => s.cle || `${s.type}-${s.debut}-${s.mots.join(" ")}`;
  const unir = (a, b, cle) => [...new Map([...(a || []), ...(b || [])].map(x => [cle(x), x])).values()];
  const joursJeux = (a, b) => {       // par jour : la liste la plus complète des deux appareils
    const r = {...a};
    for (const [j, l] of Object.entries(b || {})) if (!r[j] || l.length > r[j].length) r[j] = l;
    return r;
  };
  function fusionSerie(a, b){
    const [x, y] = a.aDecouvrir !== b.aDecouvrir ? (a.aDecouvrir ? [b, a] : [a, b])
      : (a.resultats.length >= b.resultats.length ? [a, b] : [b, a]);
    const actifs = unir(x.actifs, y.actifs, d => d), jours = {...y.jours, ...x.jours};
    for (const j of Object.keys(jours)) if (x.jours[j] && y.jours[j])
      jours[j] = {...x.jours[j], faits:Math.max(x.jours[j].faits, y.jours[j].faits), auto:x.jours[j].auto || y.jours[j].auto};
    const absences = unir(x.absences, y.absences, d => d).filter(d => !actifs.includes(d)).sort((m,n) => m - n);
    const m = {...x, jours, actifs, absences,
      resultats: unir(x.resultats, y.resultats, r => [r.jour, r.type, r.note, JSON.stringify(r.detail)].join("|")).sort((m,n) => m.jour - n.jour),
      joursActifs:Math.max(x.joursActifs || 0, y.joursActifs || 0, actifs.length),
      vues:Math.max(x.vues, y.vues), demandes:Math.max(x.demandes, y.demandes),
      dernier:Math.max(x.dernier, y.dernier), controle:Math.max(x.controle, y.controle),
      examens:x.examens.length ? x.examens : y.examens, avis:x.avis || y.avis || null, rangee:!!(x.rangee || y.rangee),
      inspections:(x.inspections.length >= y.inspections.length ? x : y).inspections.map((i, n) => ({...i, fait:!!(x.inspections[n]?.fait || y.inspections[n]?.fait)}))};
    if (x.pj || y.pj) m.pj = joursJeux(x.pj, y.pj);
    if (m.type === "constante") m.perdue = absences.length >= MAX_ABSENCES;
    return m;
  }
  function fusionner(ici, enLigne){
    const purge = Math.max(ici.purge || 0, enLigne.purge || 0);       // effacement demandé : ce qui est plus ancien ne revient pas
    const ecartees = new Set([...(ici.supprimees || []), ...(enLigne.supprimees || [])]);
    const gardees = l => (l || []).filter(s => (!purge || (s.nee || 0) > purge) && !ecartees.has(cleDe(s)));
    let series = gardees(enLigne.series).map(s => ({...s}));
    for (const s of gardees(ici.series)){
      const i = series.findIndex(x => cleDe(x) === cleDe(s));
      if (i >= 0) series[i] = {...fusionSerie(series[i], s), id:series[i].id};
      else series.push({...s, id: series.some(x => x.id === s.id) ? Math.max(...series.map(x => x.id), ...ici.series.map(x => x.id)) + 1 : s.id});
    }
    // Deux appareils ont pu préparer chacun la série du jour : une seule reste.
    const jour = series.filter(x => x.type === "hebdo" && !terminee(x)), aOuvrir = jour.filter(x => x.aDecouvrir).sort((a,b) => cleDe(a) < cleDe(b) ? -1 : 1);
    const enTrop = jour.some(x => !x.aDecouvrir) ? aOuvrir : aOuvrir.slice(1);
    series = series.filter(x => !enTrop.includes(x)).sort((a,b) => a.id - b.id);
    const u = {...ici.users[0], id:1, code:enLigne.users[0].code}, v = enLigne.users[0];
    if (u.hab && v.hab){
      const present1 = d => series.some(x => x.type === "hebdo" && present(x, d));
      u.hab = {depuis:Math.min(u.hab.depuis, v.hab.depuis), controle:Math.max(u.hab.controle, v.hab.controle),
        absences:unir(u.hab.absences, v.hab.absences, d => d).filter(d => !present1(d)).sort((a,b) => a - b)};
      if (u.arret && u.hab.absences.length <= ABSENCES_HEBDO){ u.arret = false; u.relance = true; }
    } else if (!u.hab && v.hab) Object.assign(u, {hab:v.hab, relance:v.relance, arret:v.arret});
    const records = {...enLigne.records};
    for (const [k, n] of Object.entries(ici.records || {})) records[k] = Math.min(n, records[k] ?? Infinity);
    // Refus des statistiques : le choix le plus récent gagne ; dans le doute, c'est non.
    const r1 = ici.reglages || {}, r2 = enLigne.reglages || {}, d1 = r1.statsLe || 0, d2 = r2.statsLe || 0;
    const choix = d1 > d2 ? r1 : d2 > d1 ? r2 : r1.stats === "non" ? r1 : r2;
    const reglages = {...r2, ...r1, stats:choix.stats, statsLe:choix.statsLe};
    const pointsJeux = joursJeux(enLigne.pointsJeux, ici.pointsJeux);
    // Record et séries déjà comptées : on garde le meilleur et la réunion, sauf après un effacement.
    const avant = x => purge && (x.purge || 0) < purge;
    const uu = [avant(ici) ? {} : ici.users[0], avant(enLigne) ? {} : v];
    u.record = Math.max(0, ...uu.map(x => x.record || 0));
    u.closes = [...new Set(uu.flatMap(x => x.closes || []))];
    const recordSecret = Math.max(avant(ici) ? 0 : ici.recordSecret || 0, avant(enLigne) ? 0 : enLigne.recordSecret || 0);
    return {...vierge(), ...enLigne, ...ici, pointsJeux, recordSecret, reglages, supprimees:[...ecartees], surpriseVue:Object.fromEntries(Object.keys({...enLigne.surpriseVue, ...ici.surpriseVue}).map(k => [k, Math.max(ici.surpriseVue?.[k] || 0, enLigne.surpriseVue?.[k] || 0)])), series:series.map(s => ({...s, uid:1})), users:[u], moi:1, purge, records,
      dernierId:Math.max(0, ici.dernierId || 0, enLigne.dernierId || 0, ...series.map(s => s.id)), jour:E.jour, minute:E.minute};
  }

  // Fiche sans nom pour les statistiques : des moyennes, aucune date, aucun mot.
  function fiche(c){
    const notes = {}, evolution = {}, moy = l => Math.round(l.reduce((a,b) => a+b, 0) / l.length * 100) / 100;
    const liste = c.series.filter(x => x.type === "constante" || x.type === "hebdo"), series = {};
    for (const x of liste){
      const t = series[x.type] ??= {n:0, arretees:0, test:0};
      t.n++; if (x.perdue) t.arretees++; if (x.examens?.length) t.test++;
      for (const r of x.resultats || []){
        if (typeof r.note !== "number" || !(r.js >= 1)) continue;
        const genre = ["surprise","auto","examen"].includes(r.type) ? r.type : String(r.type).startsWith("Inspection à la demande") ? "inspection" : "test_surprise";
        (notes[x.type+"|"+genre] ??= []).push(r.note);
        const e = evolution[x.type+"|"+(r.js <= 7 ? 1 : r.js <= 30 ? 2 : 3)] ??= {n:[], f:[]};
        e.n.push(r.note); e.f.push(nbFautes(r));
      }
    }
    const avis = k => [...new Set(liste.map(x => x.avis?.[k]).filter(Boolean))];
    return {series, avis:{ressenti:avis("ressenti"), difficulte:avis("difficulte")},
      notes:Object.fromEntries(Object.entries(notes).map(([k,l]) => [k, moy(l)])),
      evolution:Object.fromEntries(Object.entries(evolution).map(([k,e]) => [k, {note:moy(e.n), fautes:moy(e.f)}]))};
  }

  // Vrai seulement si tout ce qui est sur l'appareil est bien en ligne.
  const envoyer = () => envoi ??= (async () => {
    clearTimeout(attente); attente = null;
    if (!Compte.session || !pret) return false;
    if (!sync.envoyer && texteLocal() === dernier) return true;
    const id = Compte.session.uid, local = contenuDe(E), texte = JSON.stringify(local);
    let melange = null, maj = 0, texteFiche = "";
    try {
      // Une transaction relit la version en ligne : si un autre appareil a écrit entre-temps, on fusionne.
      await delai(base.runTransaction(async t => {
        const d = (await t.get(doc("donnees", id))).data();
        melange = d && d.maj !== sync.vu ? contenuDe(fusionner(local, JSON.parse(d.contenu))) : null;
        const c = melange || local, f = c.reglages?.stats === "non" || !c.series.length ? null : fiche(c), ficheId = d?.fiche || chiffres(24);
        maj = Math.max(Date.now(), (d?.maj || 0) + 1); texteFiche = JSON.stringify(f);
        t.set(doc("donnees", id), {contenu:JSON.stringify(c), maj, fiche:ficheId});
        if (f){ if (texteFiche !== derniereFiche) t.set(doc("fiches", ficheId), f); }
        else if (d) t.delete(doc("fiches", ficheId));
      }));
    } catch { Compte.etat = "Synchronisation impossible. Vérifiez votre connexion."; planifier(60000); return false; }
    if (Compte.session?.uid !== id) return false;
    derniereFiche = texteFiche; sync.vu = maj; Compte.etat = ""; Compte.bloque = false;
    const inchange = texteLocal() === texte;
    if (melange) installer(inchange ? melange : fusionner(contenuDe(E), melange), id);
    sync.envoyer = !inchange; dernier = inchange ? texteLocal() : "";
    garderTout();
    if (!inchange) planifier(3000);
    partager();
    return inchange;
  })().finally(() => { envoi = null; });
  const reglerCles = () => { if (!E.series.some(x => x.id === ouvert?.sid)) ouvert = null; if (!E.series.some(x => x.id === montre)) montre = null; };
  function planifier(ms){ attente ??= setTimeout(async () => { attente = null; await envoyer(); if (page === "compte" || Compte.etat) rendre(); }, ms); }

  // Appelé à chaque enregistrement local : au plus un envoi toutes les 10 secondes (quota gratuit).
  Compte.changement = () => {
    if (!E.qui || texteLocal() === dernier) return;       // appareil sans compte, ou rien de nouveau
    if (!sync.envoyer){ sync.envoyer = true; garderSync(); }
    if (pret) planifier(10000);
  };
  async function recevoir(){
    if (!Compte.session || envoi || Compte.question) return;
    const id = Compte.session.uid;
    let d;
    try {
      if (!profil){
        profil = (await delai(doc("users", id).get())).data();
        if (!profil){
          try { profil = await creerProfil(id, lireCode()); }
          catch (e){
            if (e.code !== "permission-denied") throw e;
            Compte.sansProfil = true;
            Compte.etat = lireCode() ? "Ce code d’invitation n’est pas valable." : "Un code d’invitation est nécessaire pour ce compte.";
            return rendre();
          }
        }
        Compte.sansProfil = false; garderCode("");
      }
      Compte.numero = profil.numero; Compte.role = profil.role;
      Compte.aChanger = !!profil.temporaire && !profil.ferme;
      if (Compte.aChanger){ Compte.etat = ""; return rendre(); }        // rien n'est synchronisé avant le nouveau mot de passe
      if (profil.ferme){ Compte.etat = "Ce compte a été clôturé. Contactez un administrateur."; Compte.role = "utilisateur"; return rendre(); }
      {
        const n = doc("numeros", profil.numero);
        if (!(await delai(n.get())).exists) await delai(n.set({uid:id})).catch(() => {});
      }
      if (!ecoutes.length) ecouter();
      d = (await delai(doc("donnees", id).get())).data();
    } catch { Compte.etat = "Synchronisation impossible. Vérifiez votre connexion."; return rendre(); }
    if (Compte.session?.uid !== id) return;
    // Les données d'une autre personne restées sur l'appareil sont mises de côté, jamais envoyées ici.
    if (E.qui && E.qui !== id){
      try { if (sync.envoyer) localStorage.setItem(CLE + "-" + E.qui, JSON.stringify(contenuDe(E))); } catch {}
      vider(); sync.compte = true;
    }
    if (!E.qui && E.series.length){ Compte.question = d || {}; return rendre(); }      // séries faites sans compte : on demande
    adopter(id, d);
  }
  function adopter(id, d){
    try {
      const cote = JSON.parse(localStorage.getItem(CLE + "-" + id));
      if (cote){ installer(E.series.length ? fusionner(contenuDe(E), cote) : cote, id); sync.envoyer = true; garderTout(); localStorage.removeItem(CLE + "-" + id); }
    } catch {}
    const aFusionner = sync.envoyer || E.series.length && !E.qui;
    if (!d) sync = {compte:true, qui:id, vu:0, envoyer:true};
    else if (d.maj !== sync.vu || sync.qui !== id){
      const distant = JSON.parse(d.contenu);
      installer(aFusionner ? fusionner(contenuDe(E), distant) : distant, id);
      sync = {compte:true, qui:id, vu:d.maj, envoyer:!!aFusionner};
    }
    E.qui = id; pret = true; dernier = sync.envoyer ? "" : texteLocal();
    garderTout(); Compte.etat = ""; rendre();
    appliquerOrdres(); surprise(); partager(); planifier(3000);
  }
  function vider(){
    arreter(); E = vierge(); delete E.supprimees; delete E.surpriseVue; sync = {}; pret = false; dernier = derniereFiche = "";
    for (const k of Object.keys(brouillon)) delete brouillon[k];
    clearTimeout(attente); attente = null; ouvert = resultat = montre = null; Compte.bloque = false; garderTout();
  }
  // Une sauvegarde restaurée remplace aussi la copie en ligne.
  Compte.restaurer = () => { if (E.qui){ sync.envoyer = true; garderSync(); } };
  // Un autre onglet du même compte vient d'envoyer : on reprend son état.
  addEventListener("storage", e => { if (e.key !== CLE_SYNC) return; const s = lireSync(); if (s.qui !== sync.qui) return; sync = s; if (!s.envoyer) dernier = texteLocal(); });

  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") recevoir(); else if (attente) envoyer(); });
  addEventListener("online", () => { if (pret) envoyer(); else recevoir(); });

  function erreur(e){
    const t = e?.code || "";
    if (/invalid-credential|invalid-login|wrong-password|user-not-found|invalid-email/.test(t)) return "E-mail ou mot de passe incorrect.";
    if (/email-already-in-use/.test(t)) return "Si cette adresse a déjà un compte, connectez-vous ou utilisez « Mot de passe oublié ».";
    if (/too-many-requests/.test(t)) return "Trop d’essais. Réessayez plus tard.";
    return "Cela n’a pas marché. Réessayez.";
  }
  const champ = (id, type, titre, auto) => [el("label",{htmlFor:id, textContent:titre}),
    el("input",{id, type, autocomplete:auto, required:true, value:Compte.saisie?.[id] || "",
      oninput:e => (Compte.saisie ??= {})[id] = e.target.value})];
  let occupe = false;
  const lancer = async action => {
    if (occupe) return;
    occupe = true; message = "";
    try { await delai(action(), 30000); } catch (e){ message = erreur(e); }
    occupe = false; rendre();
  };
  // ----- Invitations -----
  const CLE_CODE = "mots-invitation";
  const net = c => c.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,10);
  const lireCode = () => { try { return localStorage.getItem(CLE_CODE) || ""; } catch { return ""; } };
  const garderCode = c => { try { c ? localStorage.setItem(CLE_CODE, net(c)) : localStorage.removeItem(CLE_CODE); } catch {} };
  let invitations = null, codeRequis = null, contact = null;
  async function creerProfil(id, code){
    const p = {numero:chiffres(15), role:"utilisateur", ferme:false, age15:true};
    if (!code){ await delai(doc("users", id).set(p)); return p; }
    const invitation = doc("invitations", code), i = (await delai(invitation.get())).data();
    if (!i || i.pris) throw {code:"permission-denied"};
    Object.assign(p, {role:i.role, invitation:code});
    const lot = base.batch(); lot.set(doc("users", id), p); lot.update(invitation, {pris:id});
    await delai(lot.commit()); return p;
  }
  const rolesInvitables = () => ["utilisateur", ...(Compte.role === "createur" ? ["analyste","admin","superadmin"] : Compte.role === "superadmin" ? ["analyste","admin"] : [])];
  async function creerCode(role){
    const lettres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";       // sans O, 0, I, 1
    const code = Array.from(crypto.getRandomValues(new Uint8Array(10)), o => lettres[o % 32]).join("");
    await doc("invitations", code).set({par:Compte.session.uid, role, le:firebase.firestore.FieldValue.serverTimestamp()});
    invitations = null;
  }
  async function chargerCodes(){
    const l = await base.collection("invitations").where("par","==",Compte.session.uid).get();
    invitations = l.docs.map(d => ({code:d.id, ...d.data()})).filter(i => !i.pris && (!i.le || Date.now() - i.le.toMillis() < 30*86400000));
    rendre();
  }
  function inviter(){
    if (!pret) return "";
    if (!invitations) chargerCodes().catch(() => { invitations = []; rendre(); });
    const [l, role] = liste("g-invite", "Rôle donné par le code", rolesInvitables().map(r => [r, NOMS_ROLES[r]]));
    return carte(el("h2",{textContent:"Inviter quelqu’un"}), note("Un code sert une seule fois, pendant 30 jours."),
      ...(rolesInvitables().length > 1 ? [l, role] : []),
      bouton("Créer un code d’invitation", () => lancer(() => creerCode(rolesInvitables().length > 1 ? role.value : "utilisateur")), "p"),
      ...(invitations || []).map(i => el("div",{className:"compte"}, brut(el("strong",{className:"numero code", textContent:i.code})), note(NOMS_ROLES[i.role]),
        el("button",{type:"button", textContent:"Copier", onclick:() => navigator.clipboard?.writeText(i.code).then(() => { message = "Code copié."; rendre(); }, () => {})}),
        bouton("Annuler ce code", () => lancer(async () => { await doc("invitations", i.code).delete(); invitations = null; })))));
  }
  // Le créateur décide si un code est obligatoire.
  function reglageCode(){
    if (codeRequis === null) doc("reglages", "inscription").get().then(d => { codeRequis = !!d.data()?.code; rendre(); }, () => {});
    return el("button",{type:"button", id:"g-code", textContent: codeRequis ? "Code obligatoire pour créer un compte : oui" : "Code obligatoire pour créer un compte : non",
      onclick:() => lancer(async () => { await doc("reglages", "inscription").set({code:!codeRequis}); codeRequis = !codeRequis; })});
  }
  function demandeCode(){
    const [l, code] = champ("code","text","Code d’invitation","off");
    code.maxLength = 14; code.required = false;
    const reessayer = c => { garderCode(c); Compte.sansProfil = false; Compte.etat = ""; rendre(); recevoir(); };
    return carte(el("h2",{textContent:"Compte en ligne"}), brut(el("strong",{textContent:Compte.session.email})), note(Compte.etat), l, code,
      el("button",{type:"button", className:"p", textContent:"Valider le code", onclick:() => reessayer(code.value)}),
      bouton("Continuer sans code", () => reessayer("")),
      bouton("Se déconnecter", () => auth.signOut()));
  }
  // ----- Comptes créés par le créateur -----
  let cree = null;
  async function creerCompte(email, role, dispense){
    const lettres = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const mdp = Array.from(crypto.getRandomValues(new Uint32Array(14)), n => lettres[n % lettres.length]).join("");
    // Une seconde connexion à part : la session du créateur ne change pas.
    let second = firebase.apps.find(x => x.name === "second");
    if (!second){
      second = firebase.initializeApp(FIREBASE, "second");
      if (FIREBASE.emulateur && location.hostname === "localhost") second.auth().useEmulator("http://127.0.0.1:9099", {disableWarnings:true});
      await second.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
    }
    second.auth().languageCode = LANGUE;
    let user;
    try { ({user} = await second.auth().createUserWithEmailAndPassword(email, mdp)); }
    catch (e){ if (e.code === "auth/email-already-in-use") return dire("Ce compte existe déjà : rien n’a été changé."); throw e; }
    const numero = chiffres(15), lot = base.batch();
    lot.set(doc("users", user.uid), {numero, role, ferme:false, age15:true, temporaire:true, ...(dispense ? {dispense:true} : {})});
    trace(lot, numero, "cree", "constante", 0);
    try { await lot.commit(); } catch (e){ await user.delete(); throw e; }
    let envoye = true; if (!dispense) try { await user.sendEmailVerification(); } catch { envoye = false; }
    await second.auth().signOut();
    cree = {email, mdp}; comptes = traces = null; delete brouillon["g-mail"];
    dire(envoye ? "Compte créé." : "Compte créé, mais l’e-mail de confirmation n’est pas parti. Il partira à la première connexion.");
  }
  function ouvrirCompte(){
    const [le, email] = saisir("g-mail", "Adresse e-mail", {type:"email", autocomplete:"off"});
    const [lr, role] = liste("g-nouveau", "Rôle", ["utilisateur","analyste","admin","superadmin"].map(r => [r, NOMS_ROLES[r]]));
    const age = el("input",{id:"g-age", type:"checkbox"}), sans = el("input",{id:"g-sans", type:"checkbox"});
    return carte(el("h2",{textContent:"Créer un compte pour quelqu’un"}), le, email, lr, role,
      el("div",{className:"accord"}, age, el("label",{htmlFor:"g-age", textContent:"Cette personne a 15 ans ou plus et me l’a demandé."})),
      el("div",{className:"accord"}, sans, el("label",{htmlFor:"g-sans", textContent:"La dispenser de confirmer son e-mail."})),
      bouton("Créer avec un mot de passe temporaire", tenter(async () => {
        const adresse = valeur("g-mail").trim();
        if (!/^\S+@\S+\.\S+$/.test(adresse)) return dire("Écrivez d’abord votre adresse e-mail.");
        if (!age.checked) return dire("Cochez la case sur l’âge.");
        await creerCompte(adresse, role.value, sans.checked);
      }), "p"),
      ...(cree ? [note("Mot de passe temporaire, affiché une seule fois. Donnez-le à la personne."), brut(el("strong",{textContent:cree.email})),
        brut(el("strong",{id:"g-temp", className:"numero", textContent:cree.mdp})),
        bouton("Effacer de l’écran", () => { cree = null; })] : []));
  }
  // Dispense d'e-mail pour une personne déjà inscrite, à partir de son code de dépannage.
  async function dispenser(){
    const id = valeur("g-dep");
    if (!/^[A-Za-z0-9]{20,40}$/.test(id)) return dire("Ce code de dépannage n’est pas valable.");
    if (!document.getElementById("g-dep-age")?.checked) return dire("Cochez la case sur l’âge.");
    const ref = doc("users", id), ancien = (await ref.get()).data(), lot = base.batch();
    const numero = ancien?.numero || chiffres(15);
    if (ancien) lot.update(ref, {dispense:true});
    else lot.set(ref, {numero, role:"utilisateur", ferme:false, age15:true, dispense:true});
    trace(lot, numero, "dispense", "constante", 0);
    await lot.commit();
    comptes = traces = null; delete brouillon["g-dep"];
    dire("C’est fait : la personne peut se connecter sans confirmer son e-mail.");
  }
  function carteDispense(){
    const [l, code] = saisir("g-dep", "Code de dépannage de la personne", {type:"text", autocomplete:"off", maxLength:40});
    return carte(el("h2",{textContent:"E-mail non reçu"}), note("La personne voit ce code après avoir essayé de se connecter."), l, code,
      el("div",{className:"accord"}, el("input",{id:"g-dep-age", type:"checkbox"}), el("label",{htmlFor:"g-dep-age", textContent:"Je connais cette personne et elle a 15 ans ou plus."})),
      bouton("La dispenser de confirmer son e-mail", tenter(dispenser), "p"));
  }
  function nouveauMotDePasse(){
    const [l, mdp] = champ("neuf","password","Nouveau mot de passe (10 caractères minimum)","new-password");
    mdp.minLength = 10;
    const accord = el("input",{id:"accord", type:"checkbox", required:true});
    return carte(el("h2",{textContent:"Choisissez votre mot de passe"}), brut(el("strong",{textContent:Compte.session.email})),
      el("form",{className:"pile", onsubmit:e => { e.preventDefault(); lancer(async () => {
        if (mdp.value === Compte.ancien){ message = "Choisissez un mot de passe différent."; return; }
        try { await Compte.session.updatePassword(mdp.value); }
        catch (x){ if (x.code !== "auth/requires-recent-login") throw x; message = "Déconnectez-vous, reconnectez-vous, puis recommencez."; return; }
        await doc("users", Compte.session.uid).update({temporaire:false});
        profil.temporaire = false; Compte.aChanger = false; delete Compte.saisie; delete Compte.ancien; recevoir();
      }); }}, l, mdp,
        el("div",{className:"accord"}, accord, el("label",{htmlFor:"accord", textContent:"J’accepte la politique de confidentialité."})),
        el("button",{className:"p", textContent:"Enregistrer mon mot de passe"})),
      bouton("Se déconnecter", () => auth.signOut()));
  }
  async function inscrire(email, mdp){
    garderCode(Compte.saisie?.code || "");
    const {user} = await auth.createUserWithEmailAndPassword(email, mdp);
    message = "Ouvrez le lien reçu par e-mail pour confirmer.";
    try { await user.sendEmailVerification(); } catch { message = "Compte créé, mais l’e-mail n’est pas parti. Connectez-vous pour le recevoir."; }
    Compte.depannage = user.uid; await lireContact();
    await auth.signOut();
    delete Compte.saisie; Compte.mode = "";
  }
  async function estDispense(id){
    try { return (await delai(doc("users", id).get())).data()?.dispense === true; }
    catch { return !!sync.compte && sync.qui === id; }      // hors ligne : on garde le compte déjà ouvert ici
  }
  // Adresse de dernier recours : saisie par le créateur, lisible seulement après une inscription, jamais écrite dans le site.
  async function lireContact(){
    try { Compte.contact = (await delai(doc("reglages", "contact").get())).data()?.mail || ""; } catch { Compte.contact = ""; }
  }
  const lienContact = () => `mailto:${encodeURIComponent(Compte.contact).replace("%40","@")}?subject=${encodeURIComponent("Mots : e-mail de confirmation non reçu")}&body=${encodeURIComponent("Code de dépannage : " + Compte.depannage)}`;
  function reglageContact(){
    if (contact === null) doc("reglages", "contact").get().then(d => { contact = d.data()?.mail || ""; rendre(); }, () => {});
    const [l, champ] = saisir("g-contact", "Mon adresse pour les demandes de dernier recours (facultatif)", {type:"email", autocomplete:"off", placeholder:contact || ""});
    return carte(el("h2",{textContent:"Dernier recours par e-mail"}),
      note("Les personnes qui s’inscrivent et ne reçoivent pas leur e-mail peuvent vous écrire. Elles voient alors cette adresse."),
      ...(contact ? [brut(el("strong",{textContent:contact}))] : []), l, champ,
      bouton("Enregistrer cette adresse", tenter(async () => {
        const mail = valeur("g-contact");
        if (!/^\S+@\S+\.\S+$/.test(mail)) return dire("Écrivez d’abord votre adresse e-mail.");
        await doc("reglages", "contact").set({mail}); contact = mail; delete brouillon["g-contact"]; dire("C’est fait.");
      }), "p"),
      ...(contact ? [bouton("Retirer l’adresse", tenter(async () => { await doc("reglages", "contact").set({mail:""}); contact = ""; dire("C’est fait."); }))] : []));
  }
  async function connecter(email, mdp){
    const {user} = await auth.signInWithEmailAndPassword(email, mdp);
    if (user.emailVerified || await estDispense(user.uid)){ Compte.ancien = mdp; Compte.depannage = ""; delete Compte.saisie; return; }   // en mémoire seulement
    Compte.depannage = user.uid; await lireContact();
    message = "Confirmez d’abord votre adresse : un nouveau lien vient d’être envoyé.";
    try { await user.sendEmailVerification(); } catch { message = "Confirmez d’abord votre adresse avec le lien reçu par e-mail."; }
    await auth.signOut();
  }

  Compte.commenter = async (texte, ressenti, difficulte) => {
    const t = new Date();
    try {
      // Dans une transaction, l'échec est immédiat hors connexion : jamais d'envoi différé à l'insu de la personne.
      await delai(base.runTransaction(async x => { x.set(base.collection("commentaires").doc(), {texte:texte.slice(0,500), ressenti, difficulte, langue:LANGUE, statut:"nouveau",
        jour:firebase.firestore.Timestamp.fromMillis(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()))}); }));
      message = "Commentaire envoyé, merci.";
    } catch { message = "Commentaire non envoyé. Il reste dans votre historique."; }
    rendre();
  };

  // Question posée une fois, quand l'appareil contient des séries faites sans compte.
  Compte.demande = () => Compte.question && Compte.session ? carte(el("h2",{textContent:"Cet appareil contient déjà des séries."}),
    el("p",{textContent:"Voulez-vous les ajouter à votre compte ?"}),
    bouton("Oui, les ajouter", () => repondre(true), "p"), bouton("Non, les effacer d’ici", () => repondre(false))) : null;
  function repondre(oui){
    const d = Compte.question; Compte.question = null;
    if (!oui) E = vierge();
    adopter(Compte.session.uid, d.maj ? d : undefined);
  }

  Compte.carte = () => {
    if (!Compte.pret){
      if (!Compte.etat) Compte.demarrer();
      return carte(el("h2",{textContent:"Compte en ligne"}), note(Compte.etat || "Chargement…"), Compte.etat ? bouton("Réessayer", () => { Compte.etat = ""; }) : "");
    }
    if (Compte.session && Compte.sansProfil) return demandeCode();
    if (Compte.session && Compte.aChanger) return nouveauMotDePasse();
    if (Compte.session){
      return el("div",{className:"pile"}, carte(el("h2",{textContent:"Compte en ligne"}), brut(el("strong",{textContent:Compte.session.email})),
        note(Compte.etat || (sync.envoyer || !pret ? "Synchronisation en cours…" : "Vos séries sont synchronisées entre vos appareils.")),
        ...(Compte.numero ? [note(`Votre rôle : ${NOMS_ROLES[Compte.role]}`)] : []),
        ...(Compte.numero ? [note("Numéro de compte en ligne"), el("strong",{className:"numero", textContent:Compte.numero})] : []),
        bouton(E.reglages.stats === "non" ? "Statistiques sans nom : désactivées" : "Statistiques sans nom : activées",
          () => Object.assign(E.reglages, {stats:E.reglages.stats === "non" ? "oui" : "non", statsLe:Date.now()})),
        ...reglagesCompte(),
        Compte.role === "analyste" ? el("a",{href:"analyse.html", textContent:"Analyse et commentaires"}) : "",
        bouton("Se déconnecter", async () => {
          if (!pret && !Compte.question) await recevoir();
          // Rien n'est effacé tant que tout n'est pas en ligne.
          if (!Compte.question && !await envoyer() && !await envoyer()){ Compte.bloque = true; message = "Vos derniers changements ne sont pas encore enregistrés en ligne."; return rendre(); }
          if (Compte.question){ message = "Répondez d’abord à la question sur vos séries."; return rendre(); }
          vider(); await auth.signOut(); rendre();
        }),
        ...(Compte.bloque ? confirmer("sortie", "Se déconnecter sans enregistrer", async () => { vider(); await auth.signOut(); rendre(); }) : []),
        ...confirmer("compte", "Supprimer mon compte en ligne", () => {
          // Firebase exige une connexion récente : vérifié avant d'effacer quoi que ce soit.
          if (Date.now() - new Date(Compte.session.metadata.lastSignInTime) > 4*60000){ message = "Pour supprimer, déconnectez-vous puis reconnectez-vous."; return; }
          clearTimeout(attente); attente = null;
          lancer(async () => {
            const u = Compte.session, d = (await doc("donnees", u.uid).get()).data(), lot = base.batch();
            if (d){ lot.delete(doc("fiches", d.fiche)); lot.delete(doc("donnees", u.uid)); }
            const n = doc("numeros", Compte.numero); if ((await n.get()).exists) lot.delete(n);
            if (lien){ lot.delete(doc("suivis", u.uid)); lot.delete(places(lien.insp).doc(lien.place)); }
            for (const p of (await places(u.uid).get()).docs){
              const s = await base.collection("suivis").where("insp","==",u.uid).where("place","==",p.id).get();
              s.docs.forEach(x => lot.delete(x.ref)); lot.delete(p.ref);
            }
            for (const champ of ["par","pris"]) (await base.collection("invitations").where(champ,"==",u.uid).get()).docs.forEach(x => lot.delete(x.ref));
            lot.delete(doc("partages", u.uid));
            lot.delete(doc("users", u.uid)); pret = false; await lot.commit();
            await u.delete(); vider(); message = "Compte supprimé.";
          });
        })), inviter(), prochesEnLigne());
    }
    const inscription = Compte.mode === "inscription";
    const [le, email] = champ("email","email","Adresse e-mail","email");
    const [lm, mdp] = champ("mdp","password", inscription ? "Mot de passe (10 caractères minimum)" : "Mot de passe", inscription ? "new-password" : "current-password");
    if (inscription) mdp.minLength = 10;
    const accord = el("input",{id:"accord", type:"checkbox", required:true, checked:!!Compte.saisie?.accord, onchange:e => (Compte.saisie ??= {}).accord = e.target.checked});
    const [lc, code] = champ("code","text","Code d’invitation (si vous en avez un)","off");
    code.required = false; code.maxLength = 14;
    let refuse = false; try { refuse = !!sessionStorage.getItem("mots-age"); } catch {}
    if (inscription && refuse) return carte(el("h2",{textContent:"Créer un compte"}),
      note("Avant 15 ans, pas de compte en ligne. Vous pouvez utiliser l’application sans compte."),
      bouton("J’ai déjà un compte", () => Compte.mode = ""));
    const [ln, naissance] = champ("naissance","date","Date de naissance (non conservée)","bday");
    naissance.max = new Date().toISOString().slice(0,10);
    const quinzeAns = () => { const [a,m,j] = naissance.value.split("-").map(Number), t = new Date();
      return new Date(a + 15, m - 1, j) <= t; };
    return carte(el("h2",{textContent: inscription ? "Créer un compte" : "Se connecter"}),
      el("form",{className:"pile", onsubmit:e => { e.preventDefault();
        if (inscription && !quinzeAns()){ try { sessionStorage.setItem("mots-age","non"); } catch {} delete Compte.saisie; rendre(); return; }
        lancer(() => (inscription ? inscrire : connecter)(email.value.trim(), mdp.value));
      }}, inscription ? ln : "", inscription ? naissance : "", le, email, lm, mdp, inscription ? lc : "", inscription ? code : "",
        inscription ? el("div",{className:"accord"}, accord, el("label",{htmlFor:"accord", textContent:"J’accepte la politique de confidentialité."})) : "",
        el("button",{className:"p", textContent: inscription ? "Créer mon compte" : "Se connecter"})),
      bouton(inscription ? "J’ai déjà un compte" : "Créer un compte", () => Compte.mode = inscription ? "" : "inscription"),
      inscription ? "" : bouton("Renvoyer l’e-mail de confirmation", () => {
        if (!email.value || !mdp.value){ message = "Écrivez d’abord votre adresse et votre mot de passe."; return; }
        lancer(() => connecter(email.value.trim(), mdp.value));
      }),
      ...(Compte.depannage ? [note("E-mail non reçu ? Envoyez ce code au créateur, il peut vous dispenser de la confirmation :"),
        brut(el("strong",{id:"g-moncode", className:"numero", textContent:Compte.depannage})),
        el("button",{type:"button", textContent:"Copier", onclick:() => navigator.clipboard?.writeText(Compte.depannage).then(() => { message = "Code copié."; rendre(); }, () => {})}),
        ...(Compte.contact ? [el("a",{href:lienContact(), id:"g-ecrire", textContent:"Dernier recours : écrire au créateur"})] : [])] : []),
      inscription ? "" : bouton("Mot de passe oublié", () => {
        if (!email.value){ message = "Écrivez d’abord votre adresse e-mail."; return; }
        lancer(async () => { await auth.sendPasswordResetEmail(email.value.trim()); message = "Si un compte existe, un lien vient d’être envoyé."; });
      }));
  };
  // ===== Réglages du compte, commandes des rôles, inspection entre proches (inséré dans compte.js) =====
  const CHEFS = ["admin","superadmin","createur"], HAUTS = ["superadmin","createur"];
  const NOMS_ROLES = {utilisateur:"Utilisateur", analyste:"Analyste", admin:"Administrateur", superadmin:"Super administrateur", createur:"Créateur"};
  const GENRES = {constante:"Série continue", hebdo:"Série hebdomadaire"};
  const ACTIONS = {duree:"jour réglé", raz:"série réinitialisée", sup:"série supprimée", fermer:"compte clôturé", rouvrir:"compte rouvert", role:"rôle changé", cree:"compte créé", mots:"mots imposés", dispense:"dispense d’e-mail"};
  let lien = null, ecoutes = [], suivies = null, comptes = null, traces = null, partageEnvoye = "", ordresEnCours = false;
  const dire = t => { message = t; rendre(); };
  const saisir = (id, titre, props={}) => [el("label",{htmlFor:id, textContent:titre}), retenir(el("input",{id, ...props}), id)];
  const liste = (id, titre, options) => [el("label",{htmlFor:id, textContent:titre}), retenir(el("select",{id}, ...options.map(([v,t]) => el("option",{value:v, textContent:t}))), id)];
  const valeur = id => (document.getElementById(id)?.value || "").trim();
  const oublier = (...ids) => ids.forEach(i => delete brouillon[i]);

  // ----- Mon adresse et mon mot de passe -----
  async function reprouver(mdp){
    const u = Compte.session;
    await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, mdp));
    return u;
  }
  function reglagesCompte(){
    const [l1, ancien] = saisir("actuel", "Mot de passe actuel", {type:"password", autocomplete:"current-password", required:true});
    const [l2, neuf2] = saisir("nouveau-mdp", "Nouveau mot de passe (10 caractères minimum)", {type:"password", autocomplete:"new-password", required:true, minLength:10});
    const [l3, confirme] = saisir("actuel-2", "Mot de passe actuel", {type:"password", autocomplete:"current-password", required:true});
    const [l4, adresse] = saisir("nouvel-email", "Nouvelle adresse e-mail", {type:"email", autocomplete:"email", required:true});
    return [
      el("details",{id:"d-mdp", open:!!brouillon.dmdp, ontoggle:e => brouillon.dmdp = e.target.open}, el("summary",{textContent:"Changer mon mot de passe"}),
        el("form",{className:"pile", onsubmit:e => { e.preventDefault(); lancer(async () => {
          await (await reprouver(ancien.value)).updatePassword(neuf2.value);
          oublier("actuel","nouveau-mdp","dmdp"); message = "Mot de passe changé.";
        }); }}, l1, ancien, l2, neuf2, el("button",{className:"p", textContent:"Enregistrer le mot de passe"}))),
      el("details",{id:"d-mail", open:!!brouillon.dmail, ontoggle:e => brouillon.dmail = e.target.open}, el("summary",{textContent:"Changer mon adresse e-mail"}),
        el("form",{className:"pile", onsubmit:e => { e.preventDefault(); lancer(async () => {
          await (await reprouver(confirme.value)).verifyBeforeUpdateEmail(adresse.value.trim());
          oublier("actuel-2","nouvel-email","dmail"); message = "Ouvrez le lien envoyé à la nouvelle adresse, puis reconnectez-vous.";
        }); }}, l3, confirme, l4, adresse, el("button",{className:"p", textContent:"Changer l’adresse"})))
    ];
  }

  // ----- Ordres d'un responsable, appliqués par l'appareil de la personne visée -----
  const lireMots = l => (Array.isArray(l) ? l : []).filter(m => typeof m === "string").map(m => m.trim().slice(0,30)).filter(Boolean);
  function executer(o, id){
    if (o.action === "mots"){
      const mots = lireMots(o.mots).slice(0,10), cle = "o-" + id;
      if (!mots.length || E.series.some(x => x.cle === cle) || E.supprimees?.includes(cle)) return true;
      const enCours = E.series.filter(x => x.uid === E.moi && x.type === o.genre && !terminee(x));
      if (enCours.length && !o.remplacer) return false;        // l'ordre attend que la série en cours soit finie
      E.supprimees = [...(E.supprimees || []), ...enCours.map(cleDe)];
      E.series = E.series.filter(x => !enCours.includes(x));
      Object.assign(nouvelleSerie(E.moi, o.genre, mots.length, true), {mots, cle, impose:true, depart:o.genre === "constante" ? o.depart || 1 : 1});
      return true;
    }
    const s = [...E.series].reverse().find(x => x.type === o.genre);
    if (!s) return;
    const avant = cleDe(s), apres = avant + "-" + id;
    if (s.cle === apres || E.supprimees?.includes(avant)) return;
    E.supprimees = [...(E.supprimees || []), avant];        // l'ancienne version ne doit pas revenir d'un autre appareil
    if (o.action === "sup") E.series = E.series.filter(x => x !== s);
    else {
      Object.assign(s, {cle:apres, nee:Date.now()});
      if (o.action === "raz") Object.assign(s, {debut:E.jour, dernier:E.jour, controle:E.jour, absences:[], actifs:[], joursActifs:0, perdue:false, aDecouvrir:false, jours:{}, vues:0, demandes:0, resultats:[], examens:[], inspections:[], avis:null, rangee:false, leger:false});
      if (o.action === "duree") Object.assign(s, {debut:E.jour - o.jour + 1, dernier:E.jour, controle:E.jour, jours:{}});
    }
    reglerCles();
  }
  async function appliquerOrdres(){
    if (!pret || ordresEnCours || !Compte.ordres?.length) return;
    ordresEnCours = true;
    const faits = Compte.ordres.filter(d => executer(d.data(), d.id) !== false);
    if (faits.length){
      message = "Un responsable a modifié l’une de vos séries.";
      rendre();
      if (await envoyer()){ Compte.ordres = Compte.ordres.filter(d => !faits.includes(d)); await Promise.all(faits.map(d => d.ref.delete().catch(() => {}))); }
    }
    ordresEnCours = false;
  }

  // ----- Inspection entre proches -----
  const places = insp => base.collection("places").doc(insp).collection("p");
  function surprise(){
    if (!pret || !lien?.accepte || !(lien.surprise > (E.surpriseVue?.[lien.code] || 0))) return;     // compté par inspecteur
    E.surpriseVue = {...E.surpriseVue, [lien.code]:lien.surprise};
    const s = [...E.series].reverse().find(x => x.type === lien.genre && !terminee(x) && !x.aDecouvrir);
    if (s) s.inspections.push({libelle:`Test surprise de l’inspecteur n° ${lien.code}`, fait:false});
    rendre();
  }
  // Résumé montré à l'inspecteur : la série en cours, ses notes et la comparaison. Pas l'historique.
  async function partager(){
    if (!pret || !lien?.accepte) return;
    const series = E.series.filter(x => !terminee(x) && !x.aDecouvrir).map(s => {
      const avant = E.series.filter(x => x.type === s.type && x.id < s.id && x.resultats.length).pop();
      const n = Math.max(1, ...s.resultats.map(r => jourResultat(s,r)));
      const m = x => x ? moyenne(x.resultats.filter(r => jourResultat(x,r) <= n)) : null;
      return {type:s.type, jour:jourDe(s), absences:s.absences.length, mots:s.mots, note:m(s), avant:m(avant),
        essais:s.resultats.slice(-30).map(r => ({j:jourResultat(s,r), t:r.type, n:r.note}))};
    });
    const contenu = JSON.stringify(series);
    if (contenu === partageEnvoye) return;
    try { await doc("partages", Compte.session.uid).set({contenu, maj:Date.now()}); partageEnvoye = contenu; } catch {}
  }
  function ecouter(){
    const id = Compte.session.uid;
    ecoutes = [
      doc("suivis", id).onSnapshot(d => { lien = d.exists ? d.data() : null; partageEnvoye = ""; surprise(); partager(); rendre(); }, () => {}),
      base.collection("ordres").where("cible","==",id).onSnapshot(q => { Compte.ordres = q.docs; appliquerOrdres(); }, () => {})
    ];
  }
  function arreter(){ ecoutes.forEach(f => f()); ecoutes = []; lien = suivies = comptes = traces = null; Compte.ordres = []; partageEnvoye = ""; Compte.role = Compte.numero = null; }

  async function uidDe(numero){
    if (!/^[0-9]{15}$/.test(numero)) return null;
    return (await doc("numeros", numero).get()).data()?.uid || null;
  }
  async function demander(){
    const uid = await uidDe(valeur("proche"));
    if (!uid || uid === Compte.session.uid) return dire("Aucun autre compte avec ce numéro.");
    const moi = Compte.session.uid, u = E.users[0];
    u.codeInsp ??= chiffres(20);
    const prises = (await places(moi).get()).docs;
    if (prises.some(d => d.data().suivi === uid)) return dire("Demande déjà envoyée à cette personne.");
    const libre = Array.from({length:MAX_SUIVIS}, (_,i) => String(i)).find(i => !prises.some(d => d.id === i));
    if (libre === undefined) return dire(`Vous suivez déjà ${MAX_SUIVIS} personnes, c’est le maximum.`);
    const lot = base.batch();
    lot.set(places(moi).doc(libre), {suivi:uid});
    lot.set(doc("suivis", uid), {insp:moi, code:u.codeInsp, place:libre, accepte:false, surprise:0, genre:"constante"});
    try { await lot.commit(); } catch { return dire("Demande refusée : cette personne a déjà un inspecteur ou une demande en attente."); }
    oublier("proche"); suivies = null; garder(); dire("Demande envoyée. Votre proche doit l’accepter.");
  }
  async function rompre(uid, insp, place){
    const lot = base.batch();
    lot.delete(doc("suivis", uid)); lot.delete(places(insp).doc(place));
    await lot.commit();
    if (uid === Compte.session.uid) await doc("partages", uid).delete().catch(() => {});
    suivies = null; rendre();
  }
  const tenter = action => () => { action().catch(() => dire("Cela n’a pas marché. Réessayez.")); };
  function prochesEnLigne(){
    const c = [el("h2",{textContent:"Inspection entre proches"})];
    if (lien && !lien.accepte) c.push(el("p",{textContent:`L’inspecteur n° ${lien.code} demande à vous suivre. Il verra vos mots et vos résultats.`}),
      el("div",{className:"ligne"}, bouton("Accepter", tenter(() => doc("suivis", Compte.session.uid).update({accepte:true})), "p"),
        bouton("Refuser", tenter(() => rompre(Compte.session.uid, lien.insp, lien.place)))));
    if (lien?.accepte) c.push(note(`Votre inspecteur : n° ${lien.code}`), bouton("Retirer mon inspecteur", tenter(() => rompre(Compte.session.uid, lien.insp, lien.place))));
    const [l, champ] = saisir("proche", "Numéro de compte (15 chiffres) du proche à suivre", {inputMode:"numeric", maxLength:15, autocomplete:"off"});
    c.push(l, champ, bouton("Envoyer la demande", tenter(demander)));
    return carte(...c);
  }
  async function chargerSuivies(){
    const q = await base.collection("suivis").where("insp","==",Compte.session.uid).get();
    suivies = await Promise.all(q.docs.map(async d => {
      const x = {uid:d.id, ...d.data(), series:[]};
      if (x.accepte) try { x.series = JSON.parse((await doc("partages", d.id).get()).data()?.contenu || "[]"); } catch {}
      return x;
    }));
    rendre();
  }
  Compte.personnes = () => {
    if (!suivies){ chargerSuivies().catch(() => { suivies = []; dire("Chargement impossible. Vérifiez votre connexion."); }); return [note("Chargement…")]; }
    const rafraichir = bouton("Actualiser", () => suivies = null);
    if (!suivies.length) return [note("Vous ne suivez personne. Envoyez une demande depuis Mon compte."), rafraichir];
    return [note(`${suivies.length} personne(s) suivie(s) sur ${MAX_SUIVIS}`), rafraichir, ...suivies.map((p,i) => {
      const c = carte(el("h2",{textContent:`Proche n° ${i+1}`}));
      if (!p.accepte) c.append(note("En attente de son accord."));
      else if (!p.series.length) c.append(note("Aucune série en cours."));
      else for (const s of p.series){
        const ecart = s.note !== null && s.avant !== null ? s.note - s.avant : null;
        c.append(el("strong",{textContent:GENRES[s.type]}), note(`Jour de série ${s.jour}`), note(`Absences : ${s.absences}`), suiteMots(s),
          note(s.note === null ? "Pas encore de résultat." : `Moyenne : ${s.note.toFixed(1)}/20`),
          ecart === null ? "" : note(ecart > 0.05 ? `Mieux qu’à la série précédente : +${ecart.toFixed(1)}` : ecart < -0.05 ? `Moins bien qu’à la série précédente : ${ecart.toFixed(1)}` : "Stable par rapport à la série précédente."),
          el("details",{}, el("summary",{textContent:`Tous les essais (${s.essais.length})`}), ...s.essais.map(r => note(`Jour de série ${r.j} · ${libelle(r.t)} · ${r.n}/20`))),
          bouton("Déclencher un test surprise", tenter(async () => {
            await doc("suivis", p.uid).update({surprise:firebase.firestore.FieldValue.increment(1), genre:s.type});
            dire("Test surprise envoyé.");
          })));
      }
      c.append(...confirmer("suivi"+p.uid, "Ne plus suivre", tenter(() => rompre(p.uid, Compte.session.uid, p.place))));
      return c;
    })];
  };

  // ----- Commandes des responsables -----
  function trace(lot, cible, action, genre="constante", jour=0){
    const t = base.collection("traces").doc();
    lot.set(t, {par:Compte.numero, cible, action, genre, jour, le:firebase.firestore.FieldValue.serverTimestamp()});
    return t.id;
  }
  async function agir(action){
    const numero = valeur("g-numero"), genre = valeur("g-genre") || "constante";
    const uid = await uidDe(numero);
    if (!uid) return dire("Aucun compte avec ce numéro.");
    const lot = base.batch();
    if (action === "role" || action === "fermer" || action === "rouvrir")
      lot.update(doc("users", uid), action === "role" ? {role:valeur("g-role")} : {ferme:action === "fermer"});
    const jour = action === "duree" ? Number(valeur("g-jour")) : 0;
    if (action === "duree" && !(Number.isInteger(jour) && jour >= 1 && jour <= 365)) return dire("Entrez un jour entre 1 et 365.");
    const mots = action === "mots" ? lireMots(valeur("g-mots").split(/[,;\n]/)) : [];
    if (action === "mots" && (!mots.length || mots.length > 10)) return dire("Écrivez de 1 à 10 mots, séparés par des virgules.");
    const depart = Number(valeur("g-depart") || 1), remplacer = !!document.getElementById("g-remplacer")?.checked;
    if (action === "mots" && !(Number.isInteger(depart) && depart >= 1 && depart <= 50)) return dire("Entrez un jour entre 1 et 50.");
    const id = trace(lot, numero, action, genre, jour);
    if (action === "mots"){ lot.set(doc("ordres", id), {cible:uid, action, genre, jour, mots, remplacer, depart}); delete brouillon["g-mots"]; delete brouillon["g-depart"]; }
    if (["duree","raz","sup"].includes(action)) lot.set(doc("ordres", id), {cible:uid, action, genre, jour});
    try { await lot.commit(); } catch { return dire("Action refusée."); }
    comptes = traces = null;
    dire(["duree","raz","sup","mots"].includes(action) ? "Ordre envoyé. Il s’appliquera à la prochaine ouverture du compte." : "C’est fait.");
  }
  async function chargerListes(){
    const [u, t] = await Promise.all([base.collection("users").limit(200).get(), base.collection("traces").orderBy("le","desc").limit(50).get()]);
    comptes = u.docs.map(d => d.data()); traces = t.docs.map(d => d.data()); rendre();
  }
  Compte.gestion = () => {
    const haut = HAUTS.includes(Compte.role);
    const [l1, numero] = saisir("g-numero", "Numéro de compte (15 chiffres)", {inputMode:"numeric", maxLength:15, autocomplete:"off"});
    const [l2, genre] = liste("g-genre", "Série concernée", Object.entries(GENRES));
    const [l3, jour] = saisir("g-jour", "La série en est au jour :", {type:"number", min:1, max:365});
    const c = carte(el("h2",{textContent:"Gestion"}), note(`Votre rôle : ${NOMS_ROLES[Compte.role]}`), l1, numero, l2, genre, l3, jour,
      bouton("Régler la durée", tenter(() => agir("duree")), "p"));
    if (haut){
      c.append(...confirmer("g-raz", "Réinitialiser sa série", tenter(() => agir("raz"))), ...confirmer("g-sup", "Supprimer sa série", tenter(() => agir("sup"))));
      const roles = ["utilisateur","analyste","admin", ...(Compte.role === "createur" ? ["superadmin"] : [])];
      const [l4, role] = liste("g-role", "Rôle", roles.map(r => [r, NOMS_ROLES[r]]));
      c.append(l4, role, bouton("Donner ce rôle", tenter(() => agir("role"))),
        ...confirmer("g-fermer", "Clôturer ce compte", tenter(() => agir("fermer"))), bouton("Rouvrir ce compte", tenter(() => agir("rouvrir"))));
    }
    if (Compte.role === "createur"){
      const [lm, mots] = saisir("g-mots", "Mots imposés (1 à 10, séparés par des virgules)", {type:"text", autocomplete:"off", maxLength:320});
      const [ld, depart] = saisir("g-depart", "Commencer au jour (série continue, facultatif)", {type:"number", min:1, max:50});
      c.append(lm, mots, ld, depart,
        el("div",{className:"accord"}, retenir(el("input",{id:"g-remplacer", type:"checkbox"}), "g-remplacer"), el("label",{htmlFor:"g-remplacer", textContent:"Remplacer la série en cours (elle sera effacée)"})),
        bouton("Imposer ces mots", tenter(() => agir("mots")), "p"), note("Sans cette case, les mots attendent la fin de la série en cours."), reglageCode());
    }
    const blocs = Compte.role === "createur" ? [c, ouvrirCompte(), carteDispense(), reglageContact()] : [c];
    if (haut){
      if (!comptes){ chargerListes().catch(() => { comptes = []; traces = []; dire("Chargement impossible. Vérifiez votre connexion."); }); blocs.push(note("Chargement…")); }
      else blocs.push(
        carte(el("h2",{textContent:"Comptes"}), ...comptes.map(u => el("div",{className:"compte"}, el("strong",{className:"numero", textContent:u.numero}),
          note(NOMS_ROLES[u.role] || u.role), u.ferme ? note("Compte clôturé.") : "",
          bouton("Choisir ce compte", () => { brouillon["g-numero"] = u.numero; viser = "g-numero"; })))),
        carte(el("h2",{textContent:"Traces"}), ...(traces.length ? traces.map(t => el("div",{className:"compte"},
          note(t.le?.toDate().toLocaleString(LANGUE) || ""), el("strong",{textContent:ACTIONS[t.action] || t.action}),
          note(`Compte n° ${t.cible}`), note(`par le n° ${t.par}`))) : [note("Aucune trace.")])));
    }
    if (haut && Compte.role !== "admin") blocs.push(carte(el("a",{href:"analyse.html", textContent:"Analyse et commentaires"})));
    return blocs;
  };
  Compte.menu = pages => {
    if (Compte.session && E.users[0].codeInsp) pages.personnes = "Mes personnes";
    if (Compte.session && CHEFS.includes(Compte.role)) pages.gestion = "Gestion";
    if (!pages[page] && (page === "personnes" || page === "gestion")) page = "accueil";
  };
  if (sync.compte) Compte.demarrer();
}
relier();
for (const [code, nom] of Object.entries({"fr": "Français", "en": "English", "es": "Español", "de": "Deutsch", "it": "Italiano", "pt": "Português"})) $langue.append(new Option(nom, code));
$langue.value = LANGUE;
$langue.onchange = () => { try { localStorage.setItem("mots-langue", $langue.value); } catch {} location.reload(); };
document.getElementById("partager").onclick = async () => {
  const url = location.href.split("#")[0];
  try {
    if (navigator.share) await navigator.share({title:"Mots", url});
    else { await navigator.clipboard.writeText(url); message = "Lien copié."; rendre(); }
  } catch {}
};
navigator.storage?.persist?.();     // demande à garder les données
if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
rendre();
