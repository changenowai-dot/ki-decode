{
const $ = s => document.querySelector(s), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- Von kurz zu genau ----------
const MO = {
  regenstadt: ['Stadt', '„Mach mir eine Stadt.“', '„Nachts im Regen. In manchen Fenstern brennt Licht, in anderen nicht. Unten fahren Autos, und die nasse Straße spiegelt alles.“'],
  wanderer: ['Mensch', '„Mach mir eine Figur, die läuft.“', '„Klein vor einer großen Landschaft. Die Sonne steht tief dahinter und zeichnet einen hellen Rand. Die Kamera fährt langsam zurück.“'],
  wal: ['Tier', '„Mach mir ein Tier.“', '„Einen Wal. Er ist schwer und lässt sich Zeit. Das Licht fällt von oben durchs Wasser. Ein Fischschwarm zieht unter ihm vorbei.“'],
  planet: ['Planet', '„Mach mir einen Planeten.“', '„Das Licht kommt nur von einer Seite. Am Rand liegt eine dünne Schicht aus Luft. Die Ringe werfen einen Schatten.“'],
  bergwald: ['Wald', '„Mach mir einen Wald.“', '„Vorne dunkel und scharf, hinten hell und im Dunst. Ganz hinten steht die Sonne. Kein Baum gleicht dem anderen.“'],
};
// nur Motive, deren Clip fertig ist (trägt baue.py ein)
const DA = $('#wahl').dataset.da.split(' '); if (DA.length < 2) $('#wahl').hidden = true;
const mv = $('#mv'), zug = $('#zug'); let soll = 0, frei = false;
const spring = () => { if (!mv.duration || !frei) return; const z = soll * (mv.duration - .05); if (Math.abs(mv.currentTime - z) < .02) return; frei = false; mv.currentTime = z; };
mv.addEventListener('seeked', () => { frei = true; spring(); }); mv.addEventListener('loadeddata', () => { frei = true; spring(); if (nachLaden) { nachLaden(); nachLaden = null; } });
const zeig = () => { soll = zug.value / 1000; zug.style.setProperty('--p', soll * 100 + '%'); $('#s0').style.opacity = Math.max(0, 1 - soll * 3.2); $('#s1').style.opacity = Math.max(0, Math.min(1, soll * 3.2 - 1)); spring(); };
// ganz in den Speicher laden, dann springt das Video ohne Nachladen
let jetzt = '', nachLaden = null; const puffer = {};
const laden = async k => { jetzt = k; mv.removeAttribute('src'); mv.load(); let u = puffer[k];
  try { if (!u) { const a = await fetch(`clips/m_${k}.mp4`); if (!a.ok) throw 0; u = puffer[k] = URL.createObjectURL(await a.blob()); } } catch { u = `clips/m_${k}.mp4`; }
  if (jetzt === k) { mv.preload = 'auto'; mv.src = u; mv.load(); } };
const nimm = k => {
  frei = false; $('#s0').textContent = MO[k][1]; $('#s1').textContent = MO[k][2]; mv.poster = `clips/m_${k}.jpg`; laden(k); zug.value = 0; zeig();
  document.querySelectorAll('#wahl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k));
};
let lauf = 0;
const fahr = () => { cancelAnimationFrame(lauf); if (ruhig) return; let a = 0; const los = () => { lauf = requestAnimationFrame(g); }, g = j => { a = a || j; const u = Math.min(1, Math.max(0, (j - a - 900) / 2800)); zug.value = 1000 * u * u * (3 - 2 * u); zeig(); if (u < 1) lauf = requestAnimationFrame(g); }; if (mv.readyState > 1) los(); else nachLaden = los; };
for (const k of DA) { const b = document.createElement('button'); b.type = 'button'; b.dataset.m = k; b.textContent = MO[k][0]; b.onclick = () => { nimm(k); fahr(); }; $('#wahl').append(b); }
zug.addEventListener('input', () => { cancelAnimationFrame(lauf); nachLaden = null; zeig(); });
$('#s0').textContent = MO[DA[0]][1]; $('#s1').textContent = MO[DA[0]][2]; zeig();
const nah = new IntersectionObserver(e => { if (e[0].isIntersecting) { nah.disconnect(); nimm(DA[0]); } }, { rootMargin: '600px' }); nah.observe($('.bild'));
const start = new IntersectionObserver(e => { if (e[0].isIntersecting) { start.disconnect(); fahr(); } }, { threshold: .5 }); start.observe($('.bild'));

// ---------- Bildwand: Datei, Titel, groß?, Tipp ----------
const WAND = [
  ['loch', 'Ein Stern fällt in ein Schwarzes Loch', 1, 'Beschreib, was mit dem Stern passiert: Er wird zu einem glühenden Faden gezogen. Das Schwarze Loch selbst leuchtet nicht, nur das Gas darum.'],
  ['lotus', 'Lotus am Morgen', 0, 'Sag, wo die Blüte aufgeht und woher das Licht kommt. Wasser braucht Spiegelungen, sonst wirkt es wie eine Fläche.'],
  ['windrad', 'Ein Windrad von innen', 0, 'Nenn die Teile beim Namen und sag, welche Hülle aufgeht. Erst dann weiß die KI, was sich dreht und was stillsteht.'],
  ['kraniche', 'Kraniche über dem Delta', 0, 'Jeder Vogel braucht seinen eigenen Takt. Sonst schlagen alle Flügel gleichzeitig.'],
  ['bergbahn', 'Bergbahn', 0, 'Sag nicht nur, was zu sehen ist, sondern wie es funktioniert: welches Teil zieht und welches sich mitbewegt.'],
  ['wurzeln', 'Was unter dem Wald leuchtet', 1, 'Teil das Bild in oben und unten. Oben Bäume im Dunst, unten die Wurzeln, durch die Licht wandert.'],
  ['auge', 'Ein Auge, das zur Galaxie wird', 0, 'Gib Anfang und Ende vor und bitte um eine Kamerafahrt ohne Schnitt dazwischen.'],
  ['hafen', 'Frachtschiff im Hafen', 0, 'Maßstab macht groß: kleine Container, ein riesiges Schiff und Wasser, das sich langsam bewegt.'],
  ['ringe', 'Wie Ringe entstehen', 0, 'Viele Teilchen, eine gemeinsame Bahn. Sag, wie schnell sie innen und außen kreisen.'],
  ['fluss', 'Ein Fluss von oben', 0, 'Von oben zählen Muster. Beschreib, wie sich der Fluss verzweigt und wo er ins Meer läuft.'],
  ['reis', 'Reisterrassen', 1, 'Stufen geben Tiefe. Jede Terrasse spiegelt ein anderes Stück Himmel.'],
  ['seekabel', 'Kabel am Meeresgrund', 0, 'Unter Wasser wird alles mit der Entfernung blauer und weicher. Genau das musst du dazusagen.'],
  ['bluete', 'Die Wüste nach dem Regen', 0, 'Beschreib den Ablauf: erst trockener Boden, dann Regen, dann Blüten.'],
  ['schleuse', 'Schiff in der Schleuse', 0, 'Bitte um eine Reihenfolge: Tor zu, Wasser steigt, Tor auf.'],
  ['bambus', 'Bambuswald', 0, 'Halme ganz vorne unscharf, in der Mitte scharf, hinten im Nebel.'],
];
const gross = $('#gross'), spiel = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !ruhig) { if (!v.src) v.src = v.dataset.q; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '80px' });
WAND.forEach(([n, t, g, d]) => {
  const b = document.createElement('button'), v = document.createElement('video'), s = document.createElement('span'); b.type = 'button'; if (g) b.className = 'g';
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `clips/${n}.jpg` }); v.dataset.q = `clips/${n}.mp4`; s.textContent = t; b.append(v, s);
  b.onclick = () => { const w = gross.querySelector('video'); w.poster = v.poster; w.src = v.dataset.q; gross.querySelector('h3').textContent = t; gross.querySelector('p').textContent = d; gross.showModal(); w.play().catch(() => {}); };
  $('#kacheln').append(b); spiel.observe(v);
});
gross.addEventListener('close', () => gross.querySelector('video').pause()); gross.addEventListener('click', e => { if (e.target === gross) gross.close(); });
}
