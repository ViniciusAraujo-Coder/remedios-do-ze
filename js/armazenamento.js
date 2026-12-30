// Guarda as marcações neste aparelho e sabe juntar com as de outro.
// Cada dose é { at: quando foi marcada (ou null se desmarcada), t: quando mudou }.
const Armazenamento = (() => {
  const CHAVE = 'remedios-do-ze', ouvintes = [];
  const ids = new Set(REMEDIOS.map(r => r.id));
  const dataOk = v => typeof v === 'string' && !isNaN(new Date(v));

  // Aceita só o que tem o formato certo: serve para o aparelho, o backup e o GitHub.
  function limpar(v) {
    const r = { doses: {}, plano: null }, limite = Date.now() + 864e5;
    for (const [id, x] of Object.entries(v?.doses || {})) {
      const m = /^([a-z]+)-(\d{1,4})$/.exec(id);
      if (!m || !ids.has(m[1]) || !x || !(x.at === null || dataOk(x.at))) continue;
      const t = Number(x.t) || Date.parse(x.at) || 0;
      r.doses[id] = { at: x.at, t: Math.min(t, limite) };
    }
    const p = v?.plano;
    if (p && dataOk(p.med) && dataOk(p.ina))
      r.plano = { med: p.med, ina: p.ina, sep: Math.min(4, Math.max(0, Number(p.sep) || 0)), t: Math.min(Number(p.t) || 1, limite) };
    return r;
  }
  // A mudança mais recente de cada dose vence.
  function juntar(a, b) {
    const r = { doses: { ...a.doses }, plano: a.plano };
    for (const [id, x] of Object.entries(b.doses)) {
      const y = r.doses[id];
      if (!y || x.t > y.t || (x.t === y.t && x.at && !y.at)) r.doses[id] = x;
    }
    if (b.plano && (!a.plano || b.plano.t > a.plano.t)) r.plano = b.plano;
    return r;
  }
  const texto = v => JSON.stringify({
    doses: Object.fromEntries(Object.keys(v.doses).sort().map(k => [k, { at: v.doses[k].at, t: v.doses[k].t }])),
    plano: v.plano && { med: v.plano.med, ina: v.plano.ina, sep: v.plano.sep, t: v.plano.t }
  }, null, 1);

  const ler = () => limpar(JSON.parse(localStorage.getItem(CHAVE) || '{}'));
  function gravar(v) { localStorage.setItem(CHAVE, texto(v)); ouvintes.forEach(f => f()); }
  function marcar(lista, sim) {
    const v = ler(), t = Date.now(), at = sim ? new Date(t).toISOString() : null;
    for (const id of lista) v.doses[id] = { at, t: Math.max(t, (v.doses[id]?.t || 0) + 1) };
    gravar(v);
  }
  function mudarPlano(p) { const v = ler(); v.plano = { ...p, t: Math.max(Date.now(), (v.plano?.t || 0) + 1) }; gravar(v); }
  addEventListener('storage', e => { if (e.key === CHAVE || e.key === null) ouvintes.forEach(f => f()); });
  return { ler, gravar, marcar, mudarPlano, limpar, juntar, texto, aoMudar: f => ouvintes.push(f) };
})();
