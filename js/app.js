// Telas do site.
{
  const $ = i => document.getElementById(i), H = 36e5, ABAS = ['hoje', 'andamento', 'cuidados', 'ajustes'];
  let plano = PLANO_INICIAL, feitas = new Map, todas = [], dia = '', aviso = '', pronto = false;

  // Datas, sempre no horário do aparelho
  const p2 = n => String(n).padStart(2, '0');
  const chaveDia = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const hora = d => d.getHours() + 'h' + (d.getMinutes() ? p2(d.getMinutes()) : '');
  const relogio = d => p2(d.getHours()) + ':' + p2(d.getMinutes());
  const curta = d => p2(d.getDate()) + '/' + p2(d.getMonth() + 1);
  const meioDia = k => new Date(k + 'T12:00');
  const somar = (k, n) => { const d = meioDia(k); d.setDate(d.getDate() + n); return chaveDia(d); };
  const entre = (a, b) => Math.round((meioDia(b) - meioDia(a)) / 864e5);
  const porExtenso = k => { const s = meioDia(k).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };

  function montar() {
    todas = [];
    for (const r of REMEDIOS) {
      const s = new Date(r.grupo === 'inalacao' ? plano.ina : plano.med);
      if (r.grupo === 'separado') s.setHours(s.getHours() + plano.sep);
      if (r.grupo === 'diario' && s.getHours() >= 12) s.setHours(s.getHours() + 12);
      const total = r.dias ? r.dias * 24 / r.cada : Math.max(60, Math.ceil((Date.now() - s) / 864e5) + 8);
      for (let i = 0; i < total; i++) todas.push({ id: r.id + '-' + (i + 1), r, em: new Date(+s + i * r.cada * H) });
    }
    todas.sort((a, b) => a.em - b.em);
  }
  function carregar() {
    try {
      const v = Armazenamento.ler();
      plano = v.plano || PLANO_INICIAL;
      feitas = new Map(Object.entries(v.doses).filter(([, x]) => x.at).map(([id, x]) => [id, new Date(x.at)]));
      pronto = true;
    } catch { pronto = false; aviso = 'Este navegador não deixa salvar as marcações. Saia da janela anônima e abra o site de novo.'; }
    montar();
  }

  function mostrar() {
    const foco = document.activeElement?.id, agora = new Date, hoje = chaveDia(agora);
    const A = chaveDia(todas[0].em), Z = chaveDia(todas.at(-1).em);
    if (!dia) dia = hoje;
    dia = dia < A ? A : dia > Z ? Z : dia;
    const sem = Math.floor(entre(A, dia) / 7), semanas = Math.floor(entre(A, Z) / 7) + 1, porDia = {};
    for (const x of todas) (porDia[chaveDia(x.em)] ??= []).push(x);

    // Próximo horário
    const prox = todas.filter(x => agora - x.em <= H && !feitas.has(x.id));
    if (prox.length) {
      const e = prox[0].em, k = chaveDia(e);
      $('prox-hora').textContent = (k === hoje ? 'Hoje' : k === somar(hoje, 1) ? 'Amanhã' : curta(e)) + ' às ' + hora(e);
      $('prox-lista').textContent = prox.filter(x => +x.em === +e).map(x => x.r.nome.split(' ')[0]).join(', ');
    } else { $('prox-hora').textContent = 'Tudo feito'; $('prox-lista').textContent = ''; }

    // Semana
    $('semana').textContent = `Semana ${sem + 1} de ${semanas}`;
    $('antes').disabled = !sem; $('depois').disabled = sem >= semanas - 1;
    $('dias').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const k = somar(A, sem * 7 + i), l = porDia[k] || [], c = l.filter(x => feitas.has(x.id)).length, d = meioDia(k);
      return `<button id="d${k}" data-dia="${k}" aria-pressed="${k === dia}" ${l.length ? '' : 'disabled'} class="${l.length && c === l.length ? 'cheio ' : ''}${k === hoje ? 'agora' : ''}" aria-label="${porExtenso(k)}, ${c} de ${l.length} feitos"><span>${k === hoje ? 'hoje' : d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span><b>${d.getDate()}</b><span>${l.length ? c + '/' + l.length : '&nbsp;'}</span></button>`;
    }).join('');

    // Dia
    $('titulo-dia').textContent = porExtenso(dia);
    $('ir-hoje').hidden = dia === hoje || hoje < A || hoje > Z;
    $('aviso').textContent = aviso || (dia > hoje ? 'Este dia ainda não chegou. As doses podem ser marcadas no próprio dia.' : '');
    const horas = Map.groupBy ? Map.groupBy(porDia[dia] || [], x => +x.em) : (porDia[dia] || []).reduce((m, x) => m.set(+x.em, [...(m.get(+x.em) || []), x]), new Map);
    $('horarios').innerHTML = [...horas].map(([t, l]) => {
      const e = l[0].em, c = l.filter(x => feitas.has(x.id)).length, trava = !pronto || dia > hoje;
      const cor = l.every(x => x.r.grupo === 'separado') ? 'lilas' : e.getHours() < 12 ? 'manha' : 'noite';
      return `<section class="horario ${cor}"><header><h3>${hora(e)}</h3><span>${c === l.length ? 'Tudo feito' : c + ' de ' + l.length + ' feitos'}</span>${c < l.length && !trava ? `<button class="b" id="t${t}" data-todos="${t}">Marcar todos</button>` : ''}</header>${l.map(x => {
        const q = feitas.get(x.id);
        return `<button class="dose" id="x-${x.id}" data-dose="${x.id}" aria-pressed="${!!q}" ${trava ? 'disabled' : ''}><i><svg viewBox="0 0 18 14" aria-hidden="true"><path d="M2 7l5 5L16 2"/></svg></i><span><b>${x.r.nome}</b><strong>${x.r.dose}</strong>${x.r.como ? `<small>${x.r.como}</small>` : ''}${q ? `<small class="ok">Marcado ${chaveDia(q) === dia ? '' : 'em ' + curta(q) + ' '}às ${relogio(q)}</small>` : agora - x.em > H ? '<small class="tarde">Passou do horário e não foi marcado</small>' : ''}</span></button>`;
      }).join('')}</section>`;
    }).join('');

    // Andamento
    $('barras').innerHTML = REMEDIOS.map(r => {
      const l = todas.filter(x => x.r === r), c = l.filter(x => feitas.has(x.id)).length, u = l.at(-1).em;
      return `<div class="barra"><p><b>${r.nome}</b><span>${c}${r.dias ? ' de ' + l.length : c === 1 ? ' dose' : ' doses'}</span></p>${r.dias ? `<progress max="${l.length}" value="${c}" aria-label="${r.nome}"></progress><small>Última dose: ${curta(u)} às ${hora(u)}</small>` : '<small>Contínuo, até nova recomendação da veterinária</small>'}</div>`;
    }).join('');
    $('f-ok').disabled = !pronto;
    if (foco && document.activeElement?.id !== foco) $(foco)?.focus({ preventScroll: true });
  }

  function marcar(ids, sim) {
    aviso = '';
    try { Armazenamento.marcar(ids, sim); }
    catch { aviso = 'Não consegui salvar neste navegador. Libere espaço ou saia da janela anônima, e marque de novo.'; mostrar(); }
    Sincronizar.depois();
  }
  const preencher = () => { $('f-med').value = plano.med; $('f-ina').value = plano.ina; $('f-sep').value = plano.sep; };

  function aba() {
    const h = location.hash.slice(1), a = ABAS.includes(h) ? h : 'hoje';
    for (const x of ABAS) { $('tela-' + x).hidden = x !== a; const l = document.querySelector(`nav a[href="#${x}"]`); x === a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'); }
    if (a === 'ajustes') preencher();
    scrollTo(0, 0);
  }
  function mostrarSinc(s) {
    const t = { desligado: 'Só neste aparelho. Conectar', ocupado: 'Sincronizando…', ok: 'Sincronizado às ' + (s.em ? relogio(s.em) : ''), erro: 'Não sincronizou. Ver motivo' }[s.tipo];
    $('sinc').textContent = t; $('sinc').className = s.tipo;
    $('s-texto').textContent = s.tipo === 'erro' ? s.erro : s.tipo === 'ok' ? 'Conectado. Este aparelho está igual aos outros que usam a mesma conta.' : s.tipo === 'ocupado' ? 'Conectando ao GitHub…' : 'Ainda não conectado. As marcações ficam só neste aparelho.';
    $('s-form').hidden = s.tipo === 'ok' || s.tipo === 'ocupado'; $('s-sair').hidden = s.tipo === 'desligado';
  }

  // Botões
  $('horarios').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.dose) marcar([b.dataset.dose], !feitas.has(b.dataset.dose));
    else marcar(todas.filter(x => +x.em === +b.dataset.todos && !feitas.has(x.id)).map(x => x.id), true);
  };
  $('dias').onclick = e => { const b = e.target.closest('button'); if (b) { dia = b.dataset.dia; mostrar(); } };
  $('antes').onclick = () => { dia = somar(dia, -7); mostrar(); };
  $('depois').onclick = () => { dia = somar(dia, 7); mostrar(); };
  $('ir-hoje').onclick = () => { dia = chaveDia(new Date); mostrar(); };
  $('f').onsubmit = e => {
    e.preventDefault();
    try {
      dia = ''; Armazenamento.mudarPlano({ med: $('f-med').value, ina: $('f-ina').value, sep: +$('f-sep').value });
      $('f-msg').textContent = 'Horários salvos.'; Sincronizar.depois();
    } catch { $('f-msg').textContent = 'Não consegui salvar os horários.'; }
  };
  $('s-form').onsubmit = e => {
    e.preventDefault(); const k = $('s-chave').value.trim(); if (!k) return;
    try { Sincronizar.conectar(k); $('s-chave').value = ''; } catch { $('s-texto').textContent = 'Este navegador não deixa guardar a chave.'; }
  };
  $('s-sair').onclick = () => Sincronizar.sair();
  $('b-baixar').onclick = () => {
    const u = URL.createObjectURL(new Blob([Armazenamento.texto(Armazenamento.ler())], { type: 'application/json' })), a = document.createElement('a');
    a.href = u; a.download = `backup-remedios-do-ze-${chaveDia(new Date)}.json`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000); $('b-msg').textContent = 'Backup baixado.';
  };
  $('b-abrir').onclick = () => $('b-arquivo').click();
  $('b-arquivo').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (!j || typeof j.doses !== 'object' || !j.doses) throw 0;
      Armazenamento.gravar(Armazenamento.juntar(Armazenamento.ler(), Armazenamento.limpar(j)));
      $('b-msg').textContent = 'Backup restaurado.'; Sincronizar.depois();
    } catch { $('b-msg').textContent = 'Este arquivo não é um backup deste site. Nada foi mudado.'; }
  };

  Armazenamento.aoMudar(() => { carregar(); mostrar(); });
  addEventListener('hashchange', aba);
  carregar(); mostrar(); aba();
  Sincronizar.comecar(mostrarSinc);
  setInterval(() => { if (!document.hidden) mostrar(); }, 60000);
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
