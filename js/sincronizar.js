// Mantém os aparelhos iguais usando um Gist secreto na conta do GitHub da pessoa.
// Lê, junta com o que há aqui e grava de volta só se algo mudou.
const Sincronizar = (() => {
  const API = 'https://api.github.com', ARQ = 'remedios-do-ze.json', CHAVE = 'remedios-do-ze-chave', CADA = 20000;
  let gist = null, rodando = false, denovo = false, vez = 0, espera, ouvinte = () => {};
  const estado = { tipo: 'desligado', em: null, erro: '' };
  const chave = () => { try { return localStorage.getItem(CHAVE) || '' } catch { return '' } };
  const mudar = (tipo, erro = '') => { estado.tipo = tipo; estado.erro = erro; if (tipo === 'ok') estado.em = new Date; ouvinte(estado); };

  async function pedir(caminho, metodo = 'GET', corpo) {
    const fim = new AbortController, relogio = setTimeout(() => fim.abort(), 15000);
    try {
      const r = await fetch(API + caminho, {
        method: metodo, cache: 'no-store', signal: fim.signal,
        headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + chave() },
        body: corpo && JSON.stringify(corpo)
      });
      if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
      return await r.json();
    } finally { clearTimeout(relogio); }
  }
  async function achar() {
    let achados = [];
    for (let p = 1; p <= 10; p++) {
      const l = await pedir('/gists?per_page=100&page=' + p);
      achados.push(...l.filter(g => g.files?.[ARQ]));
      if (l.length < 100) break;
    }
    // Se dois aparelhos criaram ao mesmo tempo, todos usam o mais antigo.
    achados.sort((a, b) => a.created_at < b.created_at ? -1 : 1);
    return achados[0]?.id || null;
  }
  async function agora() {
    if (!chave()) return mudar('desligado');
    if (rodando) { denovo = true; return; }
    rodando = true; denovo = false; const minha = vez;
    if (estado.tipo !== 'ok') mudar('ocupado');
    try {
      gist ||= await achar();
      if (minha !== vez) return;
      if (!gist) {
        gist = (await pedir('/gists', 'POST', { description: 'Remédios do Zé: marcações', public: false,
          files: { [ARQ]: { content: Armazenamento.texto(Armazenamento.ler()) } } })).id;
      }
      const g = await pedir('/gists/' + gist);
      if (minha !== vez) return;
      let la;
      try { la = Armazenamento.limpar(JSON.parse(g.files[ARQ].content)); } catch { throw Object.assign(new Error, { status: 'arquivo' }); }
      const aqui = Armazenamento.ler(), tudo = Armazenamento.juntar(aqui, la), t = Armazenamento.texto(tudo);
      if (t !== Armazenamento.texto(aqui)) Armazenamento.gravar(tudo);
      if (t !== Armazenamento.texto(la)) await pedir('/gists/' + gist, 'PATCH', { files: { [ARQ]: { content: t } } });
      if (minha === vez) mudar('ok');
    } catch (e) {
      if (minha !== vez) return;
      if (e.status === 404) gist = null;
      mudar('erro', e.status === 401 ? 'A chave do GitHub é inválida ou venceu. Crie outra em Ajustes.'
        : e.status === 403 || e.status === 404 ? 'O GitHub recusou. Confira se a chave tem a permissão "gist".'
        : e.status === 'arquivo' ? 'O arquivo de marcações no GitHub está danificado.'
        : 'Sem conexão com o GitHub. O outro aparelho pode estar desatualizado.');
    } finally {
      rodando = false;
      if (denovo) depois();
    }
  }
  const depois = () => { clearTimeout(espera); espera = setTimeout(agora, 600); };
  function conectar(k) { localStorage.setItem(CHAVE, k); gist = null; vez++; mudar('ocupado'); rodando ? denovo = true : agora(); }
  function sair() { localStorage.removeItem(CHAVE); gist = null; vez++; mudar('desligado'); }
  function comecar(f) {
    ouvinte = f; agora();
    setInterval(() => { if (!document.hidden && chave()) agora(); }, CADA);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && chave()) agora(); });
    addEventListener('online', () => { if (chave()) agora(); });
  }
  return { comecar, conectar, sair, depois: () => { if (chave()) depois(); }, agora, estado };
})();
