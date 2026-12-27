// Portada: el próximo partido, la jornada, el puesto y los goles del equipo que se sigue.
import { S, N, CASA, nom, nomT, marcan, puesto, plural, fCorta, pron, frases, jornada, tarjetas } from '../liga.js';
import { esc, panel, enlace, duelo, cuandoTxt, reparto, porDias, suyo, lista, fila, frasesHtml, conRes, datosGol, insignia, cifras, icono } from '../piezas.js';
import { lineaPuesto, golAgol } from '../graficos.js';
import { tablaCorta, botonVista } from './tabla.js';
import { suyosGol, deMina } from './goleadores.js';
import { ganchos } from '../ui.js';

export function noticias(l) {
  return `<div class="lista">${l.map(x => `<a class="noticia" href="${esc(x.u)}" target="_blank" rel="noopener"><span>${fCorta(x.f)}</span><b>${esc(x.t)}</b></a>`).join('')}</div><p class="nota">Titulares de futbolasturiano.es.</p>`;
}
// Resumen en una frase del camino hecho
export function camino(i) {
  const e = S.evo[i], v = e.map(x => x.pos), u = v[v.length - 1], mn = Math.min(...v), mx = Math.max(...v);
  if (v.length < 4) return `${u}.º tras ${plural(v.length, 'jornada', 'jornadas')}`;
  if (mn === mx) return `${u}.º desde el principio`;
  const jm = e[v.indexOf(mn)].j, jp = e[v.lastIndexOf(mx)].j;
  if (u === mn) return `En su mejor puesto: ${u}.º`;
  if (u === mx) return `En su peor puesto: ${u}.º`;
  return jm < jp ? `Fue ${mn}.º en la J${jm}, cayó al ${mx}.º y ahora es ${u}.º` : `Del ${mx}.º en la J${jp} al ${u}.º de hoy`;
}
export function inicio() {
  const i = S.yo, f = S.fila[i], p = S.prox, h = S.hist[i], T = tarjetas(i), u = S.ult;
  const cab = p ? duelo(p, { h1: `<h1 class="sr">Próximo partido: ${nom(p.a)} – ${nom(p.b)}</h1>`, dentro: `<p class="cuando">${cuandoTxt(p)}</p>${reparto(p, pron(p), true)}<div class="bots"><a class="bot" style="flex:1" href="#partido-${p.id}">Ver el partido</a><button class="bot sec" data-comparte="partido" data-id="${p.id}" aria-label="Compartir el partido" title="Compartir">${icono('comparte')}</button></div>` })
    : insignia(i, `<h1>${nomT(i)}, ${puesto(f.pos)}</h1><p>La liga ha terminado: ${plural(f.pts, 'punto', 'puntos')} en ${f.pj} partidos.</p>`);
  const pend = N.orden(S.partidos.filter(x => !N.jugado(x) && x.j <= (p?.j ?? 0))), apl = pend.some(x => x.j < p?.j);
  const html = `${cab}${i !== CASA ? `<div class="marco"><div class="ancho" style="padding-block:0 14px;text-align:center"><button class="enlace" data-sigue="${CASA}" style="min-height:44px">Volver a la portada de La Caridad</button></div></div>` : ''}
<div class="cuerpo dos mezcla">
  <div class="col">
    ${pend.length ? panel(apl ? 'Próximos partidos' : `Jornada ${p.j}`, porDias(pend), { mas: enlace(`#partidos-j${p.j}`, `Jornada ${p.j}`), cl: 'o3' }) : ''}
    ${panel(camino(i), `<div data-graf="puesto"></div><p class="nota">Verde, ganado; amarillo, empatado; rojo, perdido. La banda verde son los cinco primeros.</p>${lista(h.slice(-5).reverse(), g => suyo(g.p, i))}`, { mas: enlace(`#equipo-${i}`, 'Ficha'), cl: 'o4' })}
    ${panel(`${f.gf} goles a favor y ${f.gc} en contra`, `<div class="rueda" data-graf="gg"></div><p class="nota">Cada bola es un gol: llenas, los que marca; huecas, los que encaja. En medio, el rival.</p>${marcan(i).length ? `<h3>Quién los marca</h3>${suyosGol(marcan(i).slice(0, 4))}${deMina()}` : ''}`, { mas: enlace(marcan(i).length ? '#goleadores' : '#goles', marcan(i).length ? 'Goleadores' : 'Goles'), cl: 'o6' })}
  </div>
  <div class="col">
    ${panel('Clasificación', tablaCorta(i) + botonVista(), { mas: enlace('#tabla', 'Completa'), cl: 'o1' })}
    ${panel(`Resultados de la jornada ${u}`, lista(jornada(u).filter(N.jugado), x => fila(x)), { mas: enlace(`#partidos-j${u}`, 'Ver más'), cl: 'o5' })}
    ${panel('En qué se distingue', frasesHtml(frases(i).slice(0, 5)), { cl: 'o7' })}
    ${T ? panel('Tarjetas del equipo', `${cifras([[T.am, T.am === 1 ? 'amarilla' : 'amarillas'], [T.dob + T.roj, T.dob + T.roj === 1 ? 'expulsión' : 'expulsiones'], [T.bajas, T.bajas === 1 ? 'sancionado ahora' : 'sancionados ahora'], [T.aper, 'a una amarilla de la sanción']], 2)}${ganchos.inicio?.(i) || ''}`, { mas: enlace('#tarjetas', 'Todo el grupo'), cl: 'o8' }) : ''}
    ${S.noticias.length ? panel('Noticias', noticias(S.noticias.slice(0, 5)), { cl: 'o9' }) : ''}
  </div>
</div>`;
  return { titulo: 'Inicio', nav: 'inicio', html, graf: { puesto: lineaPuesto(conRes(i)), gg: golAgol(datosGol(i)) } };
}
