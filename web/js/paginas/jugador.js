// La plantilla de cada equipo y la página de cada jugador. Todo sale de las actas de la federación.
import { S, N, nom, nomT, n1, plural } from '../liga.js';
import { esc, panel, insignia, cifras, frasesHtml, gep } from '../piezas.js';
import { escudo } from '../escudos.js';
import { jugadores } from '../jugadores.js';
import { ui } from '../ui.js';
import { BALON } from './acta.js';

let de = null, J = {};
const todos = () => { if (de !== S.actas) { de = S.actas; J = jugadores(S.actas, S.partidos); } return J; };
const conFicha = i => S.hist[i].filter(m => S.actas?.[m.p.id]?.v >= 3), miles = v => v.toLocaleString('es-ES', { useGrouping: 'always' });
const fuente = i => { const a = conFicha(i).length, b = S.hist[i].length; return `<p class="nota">${a < b ? `Contados ${a} de los ${b} partidos del equipo: ${b - a === 1 ? 'falta el acta de uno' : `faltan las actas de ${b - a}`}. ` : ''}Según las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`; };

const deBanquillo = j => j.pj - j.tit;
const filaJug = j => `<a class="suyo gol juga" href="#jugador-${j.id}"><b class="dor">${j.d || ''}</b><span class="q"><b>${esc(j.n)}</b><span>${j.pj ? `${plural(j.pj, 'partido', 'partidos')}, ${j.tit} de titular` : `${plural(j.conv, 'convocatoria', 'convocatorias')}, sin jugar`}</span></span><span class="r p">${j.min ? `${miles(j.min)} min` : ''}</span></a>`;
export function plantilla(i) {
  if (!S.conActa.size) return ''; if (!S.actas) return panel.o(3)('Plantilla', '<p class="nota" style="min-height:420px">Un momento…</p>');
  const l = Object.values(todos()).filter(j => j.e === i).sort((a, b) => b.min - a.min || b.conv - a.conv || a.n.localeCompare(b.n, 'es')), n = ui.plTodos ? l.length : 11; if (!l.length) return '';
  return panel.o(3)('Plantilla', `<div class="lista">${l.slice(0, n).map(filaJug).join('')}</div>${n < l.length ? `<div class="bots"><button class="bot sec" data-pltodos>Ver los ${l.length}</button></div>` : ''}${fuente(i)}`);
}

function detalles(j) {
  const o = [], t = j.l.filter(m => m.tit), r = k => t.filter(m => m.res === k).length, posibles = 90 * conFicha(j.e).length;
  if (j.pj) o.push([`${Math.round(100 * j.min / posibles)} %`, 'de los minutos de su equipo'], [Math.round(j.min / j.pj), 'minutos de media cuando juega']);
  if (j.g) o.push([Math.round(j.min / j.g), `minutos por gol${j.pen ? `; ${j.pen === j.g ? (j.g === 1 ? 'fue de penalti' : 'todos de penalti') : `${j.pen} de penalti`}` : ''}`]);
  if (j.pp) o.push([j.pp, j.pp === 1 ? 'gol en propia puerta' : 'goles en propia puerta']);
  if (t.length) o.push([r('G'), `${r('G') === 1 ? 'victoria' : 'victorias'} cuando sale de titular, con ${plural(r('E'), 'empate', 'empates')} y ${plural(r('P'), 'derrota', 'derrotas')}`]);
  if (j.pj) o.push([`${j.con}–${j.contra}`, 'goles a favor y en contra de su equipo mientras está en el campo']);
  return o;
}
const hizo = m => !m.r ? 'No jugó' : m.tit ? (m.min >= 90 ? 'Titular, todo el partido' : `Titular, ${plural(m.min, 'minuto', 'minutos')}`) : `Entró en el ${Math.floor(m.r[0])}, ${plural(m.min, 'minuto', 'minutos')}`;
const marcas = m => `${m.g ? `<span class="tan">${BALON}${m.g > 1 ? m.g : ''}<span class="sr">${m.g === 1 ? ' un gol' : ' goles'}</span></span>` : ''}${m.am ? `<i class="tar"></i>${m.am > 1 ? '<i class="tar"></i>' : ''}<span class="sr">amarilla</span>` : ''}${m.ro ? '<i class="tar r"></i><span class="sr">expulsión</span>' : ''}`;

export function jugador(arg) {
  if (!S.actas && S.conActa.size) return { titulo: 'Jugador', nav: 'equipos', html: '<div class="cuerpo"><section class="panel" style="min-height:70vh"><h1>Un momento…</h1></section></div>' };
  const j = todos()[arg]; if (!j) return null; const i = j.e, por = Object.fromEntries(j.l.map(m => [m.p.id, m]));
  // El aviso de sanción sale de los comunicados, que van por nombre: solo si no hay dos iguales en el equipo
  const c = S.castigos.filter(x => x.e === i && x.n === j.n), solo = c.length === 1 && Object.values(J).filter(x => x.e === i && x.n === j.n).length === 1 ? c[0] : null, aviso = solo?.pend ? `Sancionado: ${solo.pend === 1 ? 'le queda' : 'le quedan'} ${plural(solo.pend, 'partido', 'partidos')}.` : solo?.aper ? 'Está a una amarilla de la sanción.' : '';
  const ps = N.orden([...new Map([...conFicha(i).map(m => m.p), ...j.l.map(m => m.p)].map(p => [p.id, p])).values()]).reverse(), fila = p => {
    const m = por[p.id], casa = m ? m.casa : p.a === i, r = casa ? p.b : p.a, gf = casa ? p.x : p.y, gc = casa ? p.y : p.x;
    return `<a class="suyo${m?.r ? '' : ' fuera'}" href="#partido-${p.id}">${gep(gf > gc ? 'G' : gf < gc ? 'P' : 'E')}${escudo(r, 28)}<span class="q"><b>${nomT(r)}</b><span>J${p.j}. ${m ? hizo(m) : 'No convocado'}</span></span><span class="r hizo">${m ? marcas(m) : ''}<span>${p.x}–${p.y}</span></span></a>`;
  };
  const html = `${insignia(i, `<h1>${esc(j.n)}</h1><p><a href="#equipo-${i}">${nomT(i)}</a>${j.d ? `, dorsal ${j.d}` : ''}.</p>${aviso ? `<p><b>${aviso}</b></p>` : ''}`)}
<div class="cuerpo dos"><div class="col">
  ${panel('Esta temporada', `${cifras([[j.conv, j.conv === 1 ? 'vez convocado' : 'veces convocado'], [j.pj, j.pj === 1 ? 'partido jugado' : 'partidos jugados'], [j.tit, 'de titular'], [deBanquillo(j), 'desde el banquillo'], [miles(j.min), 'minutos'], [j.g, j.g === 1 ? 'gol' : 'goles'], [j.am, j.am === 1 ? 'amarilla' : 'amarillas'], [j.ro, j.ro === 1 ? 'expulsión' : 'expulsiones']])}${fuente(i)}`)}
  ${j.pj ? panel('En detalle', frasesHtml(detalles(j))) : ''}
</div><div class="col">
  ${panel('Partido a partido', `<div class="lista">${ps.map(fila).join('')}</div>`)}
</div></div>`;
  return { titulo: `${j.n}, ${nom(i)}`, nav: 'equipos', html };
}
