const $ = id => document.getElementById(id);
const TITRES = {series:"Séries", notes:"Notes moyennes sur 20", evolution:"Évolution au fil des jours", avis:"Avis"};
let donnees = null;
const el = (t, texte) => Object.assign(document.createElement(t), {textContent: texte ?? ""});
function afficher(){
  const zone = $("resultats"); zone.replaceChildren();
  if (!donnees) return zone.append(el("p","Pas encore de chiffres."));
  if (donnees.insuffisant) return zone.append(el("p","Pas encore assez de participants (5 au minimum)."));
  zone.append(el("p","Participants : " + donnees.participants));
  for (const [cle, titre] of Object.entries(TITRES)){
    const l = donnees[cle]; zone.append(el("h2", titre));
    if (!l.length){ zone.append(el("p","Pas assez de données.")); continue; }
    const colonnes = Object.keys(l[0]).filter(c => c !== "ordre"), table = el("table"), tete = el("tr"), boite = el("div");
    colonnes.forEach(c => tete.append(el("th", c.replace(/_/g," ")))); table.append(tete);
    l.forEach(x => { const tr = el("tr"); colonnes.forEach(c => tr.append(el("td", x[c]))); table.append(tr); });
    boite.className = "t"; boite.append(table); zone.append(boite);
  }
}
let liste = [], supprimeur = false;
const RANG = {"Mal":0, "Moyennement":1, "Bien":2, "Très bien":3};
function montrer(){
  const q = $("chercher").value.trim().toLowerCase();
  const l = liste.filter(c => c.texte.toLowerCase().includes(q) && ["statut","ressenti","difficulte","langue"].every(k => !$("f-"+k).value || c[k] === $("f-"+k).value));
  l.sort((a,b) => $("tri").value === "ancien" ? a.rang - b.rang : $("tri").value === "ressenti" ? (RANG[a.ressenti] ?? 4) - (RANG[b.ressenti] ?? 4) || b.rang - a.rang : b.rang - a.rang);
  $("nombre").textContent = l.length + " commentaire(s)";
  $("liste").replaceChildren(...l.map(c => {
    const bloc = el("article");
    bloc.append(el("p", [c.jour, c.langue, c.ressenti, c.difficulte, c.statut].filter(Boolean).join(" · ")), el("blockquote", c.texte));
    for (const [titre, statut] of [["Nouveau","nouveau"],["Traité","traité"],["Archiver","archivé"]]){
      if (statut === c.statut) continue;
      const b = el("button", titre); b.onclick = () => agir(col => col.doc(c.id).update({statut})); bloc.append(b, " ");
    }
    if (supprimeur){ const b = el("button","Supprimer"); b.onclick = () => { if (confirm("Supprimer ce commentaire ?")) agir(col => col.doc(c.id).delete()); }; bloc.append(b); }
    return bloc;
  }));
}
let agir = async () => {};
for (const id of ["chercher","f-statut","f-ressenti","f-difficulte","f-langue","tri"]) $(id).oninput = montrer;
for (const [bouton, voir] of [["o-stats","statistiques"],["o-com","commentaires"]]) $(bouton).onclick = () => {
  for (const [b, v] of [["o-stats","statistiques"],["o-com","commentaires"]]){ $(v).hidden = v !== voir; $(b).setAttribute("aria-pressed", v === voir); }
};
// Regroupe les fiches sans nom : une ligne n'apparaît que si elle porte sur 5 personnes au moins.
function regrouper(fiches){
  if (fiches.length < 5) return {insuffisant:true};
  const groupes = {series:{}, notes:{}, evolution:{}, avis:{}};
  const ajouter = (t, cle, v) => (groupes[t][cle] ??= []).push(v);
  const nombre = v => typeof v === "number" && v >= 0 && v <= 5000, m = l => Math.round(l.reduce((a,b) => a+b, 0) / l.length * 100) / 100;
  const TYPES = ["constante","hebdo"];
  for (const f of fiches){
    for (const t of TYPES){ const x = f.series?.[t];
      if (nombre(x?.n) && x.n && nombre(x.arretees) && nombre(x.test)) ajouter("series", t, x); }
    for (const t of TYPES){
      for (const g of ["surprise","auto","examen","inspection","test_surprise"]) if (nombre(f.notes?.[t+"|"+g])) ajouter("notes", t+"|"+g, f.notes[t+"|"+g]);
      for (const p of [1,2,3]){ const e = f.evolution?.[t+"|"+p]; if (nombre(e?.note) && nombre(e?.fautes)) ajouter("evolution", t+"|"+p, e); }
    }
    for (const [q, possibles] of [["ressenti",["Très bien","Bien","Moyennement","Mal"]],["difficulte",["Trop facile","Bien dosée","Trop difficile"]]])
      for (const r of possibles) if (Array.isArray(f.avis?.[q]) && f.avis[q].includes(r)) ajouter("avis", q+"|"+r, 1);
  }
  const lignes = (t, faire) => Object.entries(groupes[t]).filter(([,l]) => l.length >= 5).sort().map(([k,l]) => faire(k.split("|"), l));
  const somme = (l, c) => l.reduce((a,x) => a + x[c], 0);
  return {participants:fiches.length,
    series: lignes("series", ([s], l) => ({serie:s, series:somme(l,"n"), personnes:l.length, arretees:somme(l,"arretees"), avec_test_final:somme(l,"test")})),
    notes: lignes("notes", ([serie, genre], l) => ({serie, genre, personnes:l.length, note_moyenne:m(l)})),
    evolution: lignes("evolution", ([serie, p], l) => ({serie, periode:["semaine 1","jours 8 à 30","après le jour 30"][p-1], personnes:l.length, note_moyenne:m(l.map(e => e.note)), fautes_moyennes:m(l.map(e => e.fautes))})),
    avis: lignes("avis", ([q, r], l) => ({question:q === "difficulte" ? "difficulté" : q, reponse:r, personnes:l.length}))};
}
if (!FIREBASE) $("message").textContent = "Les comptes ne sont pas encore activés.";
else {
  firebase.initializeApp(FIREBASE);
  const auth = firebase.auth(), base = firebase.firestore();
  if (FIREBASE.emulateur && location.hostname === "localhost"){
    auth.useEmulator("http://127.0.0.1:9099", {disableWarnings:true}); base.useEmulator("127.0.0.1", 8080);
  }
  async function lire(){
    try {
      const r = await base.collection("commentaires").orderBy("jour","desc").limit(1000).get();
      liste = r.docs.map((d,i) => ({...d.data(), id:d.id, rang:r.size-i, jour:d.data().jour.toDate().toISOString().slice(0,10)}));
      montrer();
    } catch { $("message").textContent = "Commentaires indisponibles."; }
  }
  agir = async (action) => {
    try { await action(base.collection("commentaires")); $("message").textContent = ""; lire(); }
    catch { $("message").textContent = "Action refusée."; }
  };
  const DROITS = ["analyste","superadmin","createur"], refus = e => /permission-denied/.test(e?.code || "");
  async function charger(){
    const u = auth.currentUser;
    $("tableau").hidden = true;
    if (!u){ $("message").textContent = "Connectez-vous d’abord dans l’application : Menu, Mon compte."; return; }
    try {
      const profil = base.collection("users").doc(u.uid);
      let role = (await profil.get()).data()?.role;
      // Le fondateur (adresse inscrite dans les règles) devient créateur à sa première visite ; refusé à tous les autres.
      if (role && !DROITS.includes(role)) try { await profil.update({role:"createur"}); role = "createur"; } catch (e){ if (!refus(e)) throw e; }
      if (!DROITS.includes(role)){ $("message").textContent = role ? "Accès réservé aux analystes." : "Connectez-vous d’abord une fois dans l’application."; return; }
      if (role === "createur" && !$("role").querySelector("[value=superadmin]")) $("role").add(new Option("Super administrateur", "superadmin"));
      supprimeur = role !== "analyste";
      const stats = base.collection("stats").doc("groupees");
      if (supprimeur){
        donnees = regrouper((await base.collection("fiches").get()).docs.map(d => d.data()));
        await stats.set({donnees:JSON.stringify(donnees), jour:firebase.firestore.FieldValue.serverTimestamp()});
      }
      const d = (await stats.get()).data();
      if (!supprimeur) donnees = d ? JSON.parse(d.donnees) : null;
      $("date").textContent = d ? "Chiffres du " + d.jour.toDate().toLocaleDateString("fr-FR") : "";
    } catch (e){ $("message").textContent = refus(e) ? "Accès réservé aux analystes." : "Chargement impossible. Vérifiez votre connexion, puis rechargez la page."; return; }
    $("message").textContent = ""; $("tableau").hidden = false; $("nommer").hidden = !supprimeur; afficher(); await lire();
    // Conservation : les commentaires de plus de 2 ans sont effacés au passage du créateur ou d'un super administrateur.
    if (supprimeur) try {
      const limite = new Date(); limite.setFullYear(limite.getFullYear() - 2);
      const vieux = await base.collection("commentaires").where("jour","<",limite).limit(200).get();
      await Promise.all(vieux.docs.map(d => d.ref.delete()));
    } catch {}
  }
  auth.onAuthStateChanged(charger);
  $("nommer").onsubmit = async e => { e.preventDefault();
    try {
      const r = await base.collection("users").where("numero","==",$("numero").value).limit(2).get();
      if (r.size !== 1) throw new Error();        // inconnu, ou numéro copié par quelqu'un : on refuse
      await r.docs[0].ref.update({role:$("role").value});
      $("message").textContent = "Rôle enregistré.";
    } catch { $("message").textContent = "Action refusée ou numéro inconnu."; } };
  $("actualiser").onclick = charger;
  $("csv").onclick = () => {
    if (!donnees || donnees.insuffisant) return;
    const lignes = ["tableau;champ;valeur;ligne"];
    for (const cle of Object.keys(TITRES)) donnees[cle].forEach((x,i) => Object.entries(x).forEach(([c,v]) => lignes.push([cle,c,v,i+1].join(";"))));
    const a = Object.assign(el("a"), {href:URL.createObjectURL(new Blob(["\ufeff" + lignes.join("\n")], {type:"text/csv"})), download:"mots-statistiques.csv"});
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
