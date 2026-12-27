// Lo que pasó en un partido, minuto a minuto, y quién jugó. Sale del acta de la federación.
import { S, nomT, nom } from '../liga.js';
import { esc, panel } from '../piezas.js';
import { escudo } from '../escudos.js';

const min = m => `${Math.floor(m)}${m % 1 ? `+${Math.round(m % 1 * 100)}` : ''}'`;
const BALON = '<svg class="balon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 7.2 4.6 3.3-1.8 5.4H9.2l-1.8-5.4z"/></svg>';
const cab = p => `<div class="cabdos"><span>${escudo(p.a, 26)}${nomT(p.a)}</span><span>${nomT(p.b)}${escudo(p.b, 26)}</span></div>`;
const fuente = A => `<p class="nota">Del acta de la <a href="https://www.asturfutbol.es/pnfg/NPcd/NFG_CmpPartido?cod_primaria=1000120&amp;CodActa=${A.n}&amp;cod_acta=${A.n}" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`;

function hechos(p, A) {
  const m = [0, 0], l = [...(A.g || []).map(([t, s, n, k]) => ({ t, s, o: 0, h: () => { m[s]++; return `<b>${esc(n)}</b>${k === 'p' ? ' <small>de penalti</small>' : k === 'o' ? ' <small>en propia puerta</small>' : ''}`; }, gol: true })), ...A.t.map(([t, s, c, n]) => ({ t, s, o: 1, h: () => `<span><i class="tar ${c}"></i>${n ? `<span class="sr">${c === 'r' ? 'Expulsión de' : 'Amarilla a'} </span>${esc(n)}` : c === 'r' ? 'Expulsión' : 'Amarilla'}</span>` }))];
  const cam = new Map(); for (const [t, s, en, sa] of A.c) { const k = `${t}-${s}`; if (!cam.has(k)) cam.set(k, { t, s, o: 2, v: [] }); cam.get(k).v.push([en, sa]); } // los cambios a la vez, juntos
  for (const c of cam.values()) l.push({ ...c, h: () => c.v.map(([en, sa]) => `<span class="cam"><span class="en"><span class="sr">Entra </span>${esc(en)}</span><span class="sa"><span class="sr">Sale </span>${esc(sa)}</span></span>`).join('') });
  l.sort((x, y) => x.t - y.t || x.o - y.o); let des = false, h = '';
  const pausa = t => `<li class="pausa"><span>${t}</span></li>`;
  for (const x of l) {
    if (!des && Math.floor(x.t) > 45) { des = true; h += pausa(`Descanso${A.g ? `, ${m.join('–')}` : ''}`); }
    const d = x.h(); h += `<li class="s${x.s}${x.gol ? ' gol' : ''}"><span class="m">${min(x.t)}</span><div><span class="sr">${esc(nom(x.s ? p.b : p.a))}: </span>${x.gol ? `<span class="tan">${BALON}${m.join('–')}</span>` : ''}${d}</div></li>`;
  }
  if (!des) h += pausa(`Descanso${A.g ? `, ${m.join('–')}` : ''}`);
  return `<ol class="hechos">${h}${pausa(`Final, ${p.x}–${p.y}`)}</ol>`;
}
const gente = (l, k) => `<div class="onces">${l.map(x => `<ul>${x[k].map(([n, q]) => `<li><b>${n || ''}</b><span>${esc(q)}</span></li>`).join('')}</ul>`).join('')}</div>`;

// Los dos apartados. Mientras llegan las actas se guarda el sitio, para que la página no dé un salto
export function delActa(p) {
  const A = S.actas?.[p.id]; if (!A) return S.conActa?.has(p.id) && !S.actas ? [panel('Minuto a minuto', '<p class="nota" style="min-height:420px">Un momento…</p>', { cl: 'o1' }), ''] : ['', ''];
  return [panel('Minuto a minuto', `${cab(p)}${hechos(p, A)}${A.g ? '' : '<p class="nota">Faltan los goles: los del acta no son los del marcador.</p>'}${fuente(A)}`, { cl: 'o1' }),
    panel('Alineaciones', `${cab(p)}${gente(A.l, 0)}${A.l.some(x => x[1].length) ? `<h3>Suplentes</h3>${gente(A.l, 1)}` : ''}`, { cl: 'o2' })];
}
