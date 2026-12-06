const en={
  "Sprache":"Language","Rechnen. Kritzeln. Punkten.":"Solve it. Sketch it. Score.",
  "Punktestand":"Score","Punkte":"Points","Rechnen · Zeichnen · Spielen":"Math · Drawing · Play",
  "Bereit zum Kritzeln?":"Ready to doodle?","Löse zehn Aufgaben und zeichne die Antworten direkt auf dem Bildschirm.":"Solve ten math problems and draw your answers right on the screen.",
  "Rechenmodus":"Game mode","Plus & Minus":"Addition & Subtraction","Mal & Geteilt":"Multiplication & Division","Gemischt":"Mixed",
  "Schwierigkeit":"Difficulty","Leicht":"Easy","Mittel":"Medium","Schwer":"Hard","Mit Timer spielen":"Play with a timer",
  "Die Zeit läuft bis zur letzten abgegebenen Antwort.":"The timer stops when you submit your last answer.",
  "Spielername für die Rangliste":"Leaderboard name","z. B. Zahlenfuchs":"e.g. NumberFox","Speichern":"Save",
  "3–20 Zeichen: A–Z, Zahlen, _ oder -. Der Name bleibt in diesem Browser gespeichert und erscheint bei einem Ranglisteneintrag.":"Use 3–20 characters: A–Z, numbers, _ or -. Your name is saved in this browser and appears on the leaderboard with your time.",
  "Vorhandenen Spielernamen übernehmen":"Transfer an existing player name","Profil für GitHub Pages übernehmen":"Transfer your profile to GitHub Pages",
  "Runde starten":"Start round","Rangliste":"Leaderboard","Nur Runden mit Timer und 10 richtigen Antworten zählen. Pro Name und Kategorie zählt die Bestzeit.":"Only timed rounds with 10 correct answers count. Each player's best time is shown per category.",
  "Aufgabe 1 von 10":"Question 1 of 10","Spiel":"Game","Startmenü":"Main menu","Aufgabe {n} von {total}":"Question {n} of {total}","Spielzeit":"Round time",
  "Male deine Antwort. Eine Ziffer pro Feld.":"Draw your answer, one digit per box.","Zeichenfarbe":"Pen color","Farbe":"Color",
  "Alles löschen":"Clear all","Prüfen":"Check answer","Mit Finger oder Maus malen. Erkannte Ziffern kannst du unten korrigieren.":"Draw with your finger or mouse. You can correct the detected digits below.",
  "Runde geschafft!":"Round complete!","Nochmal spielen":"Play again","Antworten ansehen":"Review answers","Für eine Person · Deine Zeichnung bleibt auf deinem Gerät":"Single player · Your drawings stay on your device",
  "Tinte":"Ink","Blau":"Blue","Pink":"Pink","Grün":"Green","Orange":"Orange","Hier malen":"Draw here","Falls nötig":"If needed","Zeichenfeld {n}":"Drawing box {n}",
  "Ziffer {n} auswählen oder korrigieren":"Select or correct digit {n}","Leer":"Empty","Nicht erkannt":"Not recognized","Letzten Strich in Feld {n} rückgängig machen":"Undo last stroke in box {n}",
  "Löschen":"Clear","Feld {n} löschen":"Clear box {n}","Bitte prüfe, ob die Ziffer stimmt.":"Double-check the detected digit.",
  "Die Rangliste ist gerade nicht erreichbar.":"The leaderboard is unavailable right now.","Die Online-Rangliste ist gerade nicht verfügbar.":"The online leaderboard is unavailable right now.",
  "✓ Gespeichert als {name}":"✓ Saved as {name}","Kein bestehendes Profil in diesem Browser gefunden.":"No existing profile was found in this browser.",
  "Rangliste wird geladen …":"Loading the leaderboard…","Noch keine Bestzeiten in dieser Kategorie.":"No times in this category yet.","Ranglistenrunde wird vorbereitet …":"Getting your ranked round ready…",
  "Ohne Timer kannst du trotzdem spielen.":"You can still play without the timer.","Diese Runde beenden und ins Startmenü zurückkehren?":"End this round and return to the main menu?",
  "10 von 10 geschafft":"10 of 10 completed","{score} von {total} richtig.":"{score} out of {total} correct.","Deine Zeit: {time}":"Your time: {time}",
  "Für die Rangliste brauchst du 10 richtige Antworten.":"You need 10 correct answers to make the leaderboard.",
  "Diese Zeit ist nur für dich. Mit gespeichertem Namen spielst du um einen Ranglisteneintrag.":"This time is just for you. Save a player name to compete on the leaderboard.","Ranglistenzeit wird geprüft …":"Checking your leaderboard time…",
  "Deine Antwort: {answer}":"Your answer: {answer}","Offizielle Zeit: {time}":"Official time: {time}","Neue Bestzeit!":"New personal best!","Deine bisherige Bestzeit bleibt stehen.":"Your previous best time still stands.",
  "Eine Ziffer ist nicht eindeutig. Male sie neu oder wähle sie unten aus.":"A digit could not be recognized. Redraw it or select it below.","Male erst eine Ziffer.":"Draw a digit first.",
  "Beginne links und lass kein Feld dazwischen frei.":"Start on the left and don't leave any gaps.","Richtig! +1 Punkt":"Correct! +1 point","Diesmal nicht. Die Lösung ist {answer}.":"Not quite. The answer is {answer}.",
  "Ergebnis":"Results","Weiter":"Next","Kopfrechnen trifft Kritzelspaß. Zeichne deine Antwort mit Finger oder Maus.":"Practice mental math and draw your answers with your finger or mouse.",
  "3–20 Zeichen: Buchstaben A–Z, Zahlen, _ oder -.":"Use 3–20 characters: A–Z, numbers, _ or -.","Anfrage nicht erlaubt.":"This request is not allowed.",
  "Die Profilübernahme ist abgelaufen. Bitte öffne den Profil-Link erneut.":"The profile transfer has expired. Open the transfer link again.",
  "Diese Ranglistenrunde ist nicht mehr aktiv.":"This ranked round is no longer active.","Diese Ranglistenrunde wurde abgebrochen.":"This ranked round was cancelled.",
  "Dieser Name ist schon vergeben.":"This name is already taken.","Für die Rangliste müssen alle zehn Antworten stimmen.":"All ten answers must be correct to make the leaderboard.",
  "Hier ist schon ein Profil gespeichert.":"A profile is already saved here.","Nicht gefunden.":"Not found.",
  "Speichere zuerst deinen Spielernamen.":"Save your player name first.","Ungültige Anfrage.":"Invalid request.","Ungültige Kategorie.":"Invalid category.",
  "Ungültige Profilübernahme.":"Invalid profile transfer.","Ungültige Runde.":"Invalid round."
};
const key="kritzel-mathe-language";
let language="de";
try{
  const saved=localStorage.getItem(key);
  if(saved==="en"||saved==="de")language=saved;
  else if((navigator.language||"").toLowerCase().startsWith("en"))language="en";
}catch{}
const languageUrl=new URL(location.href);
const requested=languageUrl.searchParams.get("lang");
if(requested==="de"||requested==="en"){
  setLanguage(requested);
  languageUrl.searchParams.delete("lang");
  history.replaceState(null,"",languageUrl.pathname+languageUrl.search+languageUrl.hash);
}
export function getLanguage(){return language;}
export function setLanguage(next){
  language=next==="en"?"en":"de";
  try{localStorage.setItem(key,language);}catch{}
}
export function tr(key,values={}){
  return (language==="en"?(en[key]??key):key).replace(/\{(\w+)\}/g,(tag,k)=>Object.hasOwn(values,k)?String(values[k]):tag);
}
export function localize(root=document){
  document.documentElement.lang=language;
  root.querySelectorAll("[data-t]").forEach(n=>{n.textContent=tr(n.dataset.t);});
  for(const [data,attr] of [["tLabel","aria-label"],["tPlaceholder","placeholder"],["tContent","content"]]){
    const field=data.replace(/[A-Z]/g,m=>"-"+m.toLowerCase());
    root.querySelectorAll("[data-"+field+"]").forEach(n=>{n.setAttribute(attr,tr(n.dataset[data]));});
  }
}
