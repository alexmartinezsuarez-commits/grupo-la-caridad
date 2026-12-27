// Las cuentas de cada jugador, sacadas de las actas. Sin página, para poder probarlas.

// Cuánto jugó uno: [minuto en el que entra, minuto en el que sale], o null si no salió del banquillo
function rato(id, titular, A) {
  const en = titular ? 0 : A.c.find(c => c[4] === id)?.[0]; if (en === undefined) return null;
  const sale = A.c.find(c => c[5] === id && c[0] >= en)?.[0] ?? Infinity, roja = A.t.find(t => t[4] === id && t[2] === 'r' && t[0] >= en)?.[0] ?? Infinity;
  return [en, Math.min(sale, roja)];
}
// El descuento no cuenta: un partido entero son 90. A quien entra al final se le pone uno
const minutos = ([en, sa]) => Math.max(1, Math.min(90, Math.floor(sa)) - Math.min(90, Math.floor(en)));

// Todos los jugadores, por su número de ficha: { id, n nombre, e equipo, d dorsal, l: [un partido en el que estuvo convocado], y los totales }
export function jugadores(actas, partidos) {
  const J = {};
  for (const p of partidos) {
    const A = actas?.[p.id]; if (!A || !(A.v >= 3)) continue;
    A.l.forEach((lado, s) => lado.forEach((grupo, k) => { for (const [d, n, id] of grupo) {
      if (!id) continue; const j = J[id] ||= { id, n, l: [], dor: {} }, r = rato(id, !k, A), dentro = g => r && g[0] >= r[0] && g[0] <= r[1], [gf, gc] = s ? [p.y, p.x] : [p.x, p.y];
      if (n.length > j.n.length) j.n = n; j.e = s ? p.b : p.a; if (d) j.dor[d] = (j.dor[d] || 0) + 1; // a veces el acta trae solo el mote: vale el nombre más completo
      const g = A.g || [], suyos = g.filter(x => x[4] === id);
      j.l.push({ p, casa: !s, e: j.e, rival: s ? p.a : p.b, tit: !k, r, min: r ? minutos(r) : 0, g: suyos.filter(x => x[3] !== 'o').length, pen: suyos.filter(x => x[3] === 'p').length, pp: suyos.filter(x => x[3] === 'o').length,
        am: A.t.filter(t => t[4] === id && t[2] === 'a').length, ro: A.t.filter(t => t[4] === id && t[2] === 'r').length, res: gf > gc ? 'G' : gf < gc ? 'P' : 'E', con: g.filter(x => x[1] === s && dentro(x)).length, contra: g.filter(x => x[1] !== s && dentro(x)).length });
    } }));
  }
  for (const j of Object.values(J)) {
    const s = k => j.l.reduce((a, m) => a + m[k], 0); j.l.sort((a, b) => a.p.j - b.p.j); j.e = j.l.at(-1).e; j.d = +(Object.entries(j.dor).sort((a, b) => b[1] - a[1])[0]?.[0] || 0); delete j.dor;
    Object.assign(j, { conv: j.l.length, pj: j.l.filter(m => m.r).length, tit: j.l.filter(m => m.tit).length, min: s('min'), g: s('g'), pen: s('pen'), pp: s('pp'), am: s('am'), ro: s('ro'), con: s('con'), contra: s('contra') });
  }
  return J;
}
