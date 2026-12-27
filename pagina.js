{
  // Hoofdstukken komen uit video/hoofdstukken.vtt. Elke cue heeft de id van een scène uit script.json.
  // Deze tabel zegt bij welke kop op de pagina een scène hoort, op het nummer vooraan; die kop krijgt dan een videolink.
  const hoort = { "02": "maten", "03": "kopen", "07": "gat", "08": "beton", "09": "paalhouder-beton", "10": "paal", "11": "dragers", "12": "dakplanken", "13": "zijwanden-maken", "14": "kat-maken", "15": "paalhouder", "16": "touw-onder", "17": "paal-zetten", "18": "dragers-monteren", "19": "vloer", "20": "achterregel", "21": "dak", "22": "schilderen", "23": "kat-zetten", "24": "controle", "25": "onderhoud" };
  const video = document.getElementById('film'), lijst = document.getElementById('hoofdstukken');
  document.getElementById('hs').open = innerWidth > 860;
  const sec = s => s.trim().split(':').reduce((a, b) => a * 60 + parseFloat(b), 0);
  const klok = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const ga = s => { video.currentTime = s + .05; video.scrollIntoView({ block: 'center' }); video.play().catch(() => {}); };
  fetch('video/hoofdstukken.vtt').then(r => { if (!r.ok) throw 0; return r.text(); }).then(tekst => {
    const cues = tekst.replace(/\r/g, '').split('\n\n').map(b => b.split('\n')).filter(r => r.some(x => x.includes('-->')));
    if (!cues.length) return;
    lijst.replaceChildren(...cues.map(r => {
      const i = r.findIndex(x => x.includes('-->')), s = sec(r[i].split('-->')[0]), id = r[i - 1]?.trim();
      const li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('time');
      b.type = 'button'; t.textContent = klok(s); b.append(t, r.slice(i + 1).join(' ')); b.onclick = () => ga(s); li.append(b);
      const kop = id && document.getElementById(hoort[id.slice(0, 2)] ?? id)?.querySelector('h2,h3');
      if (kop) { const a = document.createElement('a'); a.href = '#film'; a.className = 'videotijd'; a.textContent = 'in de video: ' + klok(s); a.onclick = e => { e.preventDefault(); ga(s); }; kop.append(' ', a); }
      return li;
    }));
  }).catch(() => {});

  // Ontbrekende beelden worden een duidelijk leeg vak
  document.querySelectorAll('.beeld img').forEach(i => {
    const leeg = () => { const f = i.closest('figure'); f.dataset.bestand = i.getAttribute('src'); f.classList.add('ontbreekt'); };
    i.complete && !i.naturalWidth && i.src ? leeg() : i.addEventListener('error', leeg);
  });

  // Vinkjes blijven bewaard in deze browser
  const sleutel = 'krabpaal-boodschappen', vakjes = [...document.querySelectorAll('.lijst input')], stand = document.getElementById('stand');
  let aan = [];
  try { aan = JSON.parse(localStorage.getItem(sleutel)) || []; } catch {}
  const tel = () => stand.textContent = vakjes.filter(v => v.checked).length + ' van ' + vakjes.length + ' in huis';
  const bewaar = () => { tel(); try { localStorage.setItem(sleutel, JSON.stringify(vakjes.filter(v => v.checked).map(v => v.id))); } catch {} };
  vakjes.forEach(v => { v.checked = aan.includes(v.id); v.addEventListener('change', bewaar); });
  tel();
  document.getElementById('wis').onclick = () => { vakjes.forEach(v => v.checked = false); bewaar(); };
  document.getElementById('kopieer').onclick = async e => {
    const tekst = [...document.querySelectorAll('.groep')].map(g => g.querySelector('h3').textContent + '\n' +
      [...g.querySelectorAll('li')].map(l => (l.querySelector('input').checked ? '[x] ' : '[ ] ') + l.querySelector('b').textContent + '  ' + l.querySelector('.wat').textContent).join('\n')).join('\n\n');
    try { await navigator.clipboard.writeText(tekst); e.target.textContent = 'Gekopieerd'; } catch { e.target.textContent = 'Kopiëren lukt hier niet'; }
    setTimeout(() => e.target.textContent = 'Kopieer de lijst', 2500);
  };
}
