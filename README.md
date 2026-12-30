# Remédios do Zé

Cronograma de remédios de uma calopsita, dia a dia, com marcação de cada dose. Funciona no celular e no computador, abre sem internet e pode ser instalado na tela inicial.

## Colocar no ar

1. Crie um repositório público no GitHub.
2. Envie tudo o que está nesta pasta (o `index.html` precisa ficar na raiz, não dentro de outra pasta).
3. Em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)`.
4. O site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Deixar celular e computador iguais

1. No site, abra **Ajustes** e toque em **Crie uma chave no GitHub**.
2. Deixe marcada só a permissão `gist`, escolha validade de 90 dias e crie a chave.
3. Cole a chave no site, em cada aparelho.

As marcações ficam em um Gist secreto da sua conta, no arquivo `remedios-do-ze.json`. "Secreto" quer dizer fora das buscas: quem tiver o link do Gist consegue ler.

**Nunca coloque a chave nem as receitas nos arquivos do repositório.** O repositório é público.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura das telas |
| `css/estilo.css` | Cores e aparência |
| `js/dados.js` | Remédios, doses e horário inicial |
| `js/armazenamento.js` | Salva as marcações no aparelho |
| `js/sincronizar.js` | Mantém os aparelhos iguais pelo GitHub |
| `js/app.js` | Telas e botões |
| `sw.js` | Faz o site abrir sem internet |
| `manifest.webmanifest` e `icones/` | Instalação na tela inicial |
| `fontes/` | Letras usadas no site |

Este site só organiza os horários. Dúvidas sobre dose são com a veterinária.
