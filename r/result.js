// Written by sitegen/share.js: change it there. It sends and keeps nothing.
'use strict';
function read(text) {
  if (typeof text !== 'string' || !/^[0-9]{7}$/.test(text)) return null;
  const levels = { 4: 2, 1: 3 }[text[0]];              // the 48K tape has two levels, the 128K's three
  const level = Number(text[1]), attempts = Number(text.slice(2, 5)), check = Number(text.slice(5));
  if (!levels || level < 1 || level > levels || attempts < 1 || attempts > 256) return null;
  if (Number(text) % 97 !== 1 || check < 2 || check > 98) return null;
  return { machine: text[0] === '4' ? '48K' : '128K', level, attempts, last: level === levels };
}

function words(r) {
  const name = ['', 'PILOT', 'DATA', 'CARRIER'][r.level];
  const about = ['', 'A steady pace of glitches, closing in.', 'The glitches spell a word, eight bits to a letter.',
    'Through the sync gate the reel becomes a pulse, and rides a corridor shaped like a wave.'][r.level];
  const count = r.attempts === 256 ? '256+' : String(r.attempts);   // the game stops counting there
  const unit = r.attempts === 1 ? 'attempt' : 'attempts';
  return {
    heading: 'Level ' + r.level + ' cleared', machine: r.machine, name, count, unit,
    note: (r.attempts === 1 ? 'First time through. ' : '') + about + (r.last ? ' That is the end of the tape.' : ''),
    text: 'PILOT TONE on the ' + r.machine + ' ZX Spectrum: level ' + r.level + ', ' + name + ', cleared in ' + count + ' ' + unit + '.',
  };
}

function show(base) {
  const $ = (id) => document.getElementById(id);
  const put = (id, s) => { $(id).textContent = s; };
  let link = '', text = '';

  function render() {
    const digits = location.hash.slice(1), r = read(digits);
    $('wait').hidden = true;
    $('result').hidden = !r;
    $('noresult').hidden = !!r;
    put('said', '');
    if (!r) {
      document.title = 'No result here - PILOT TONE';
      put('why', digits ? 'The end of that link does not read as a result, so a digit may have gone astray.' : 'This page shows a result from the game, and the link has none in it.');
      return;
    }
    const w = words(r);
    link = base + 'r/#' + digits;
    text = w.text;
    document.title = w.heading + ' - PILOT TONE';
    put('machine', w.machine);
    $('machine').className = 'badge m' + w.machine;
    put('name', w.name);
    put('heading', w.heading);
    put('count', w.count);
    put('unit', w.unit);
    put('note', w.note);
    $('pic').hidden = r.last;
    $('piclast').hidden = !r.last;
    const sheet = typeof navigator.share === 'function';
    $('share').hidden = !sheet;
    $('copy').hidden = sheet;
    $('linkbox').hidden = true;
  }

  $('share').addEventListener('click', () => {
    navigator.share({ title: 'PILOT TONE', text, url: link }).catch((e) => {
      if (e && e.name === 'AbortError') return;          // they changed their mind
      $('copy').hidden = false;
      put('said', 'Sharing did not work here. Copy the link instead.');
    });
  });
  $('copy').addEventListener('click', () => {
    const byHand = () => {
      $('linkbox').hidden = false;
      $('linkbox').value = link;
      $('linkbox').focus();
      $('linkbox').select();
      put('said', 'Copy the link from the box.');
    };
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(text + ' ' + link).then(() => put('said', 'Copied: paste it anywhere.'), byHand);
  });
  $('type').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = $('digits').value.replace(/[\s#]/g, '');
    if (!read(d)) { put('typed', 'Those digits do not read as a result. There are seven, after the # on the Spectrum\'s screen.'); return; }
    put('typed', '');
    location.hash = d;
  });
  window.addEventListener('hashchange', render);
  render();
}

show("https://mikeynma.github.io/pilot-tone/");
