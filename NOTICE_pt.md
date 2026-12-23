# Painel de Contexto (bdy-context)

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

Este arquivo é a nota de atribuição e modificação exigida pela Apache-2.0: titularidade do upstream, quais alterações esta versão adaptada faz, os runtimes de terceiros distribuídos com o pacote e suas licenças. Para a proposta do projeto, veja README_pt.md; para os limites completos, COMPLIANCE_pt.md; para as verificações de lançamento, docs/PUBLISHING_pt.md.

Este produto contém o código-fonte do projeto dsh-context desenvolvido por bowenliang123 e sua implementação derivada
(https://github.com/bowenliang123/dsh-context), licenciado sob a Apache License 2.0.
O texto integral da licença upstream é preservado integralmente em upstream/LICENSE.

O código-fonte do cliente upstream, os tipos compartilhados, os dicionários de idioma e o CSS são preservados integralmente em `upstream/`,
e as diferenças de interface vêm das transformações em tempo de construção, do shell do host e da camada de adaptação da fonte de dados, não de
edições diretas nos arquivos upstream. `upstream/` atualmente tem 217 arquivos de código-fonte (incluindo os arquivos de interação da linha do tempo com atualização controlada); veja
docs/PUBLISHING_pt.md para o hash da árvore e o método de verificação.

O Painel de Contexto é uma portação do projeto dsh-context, mantida por yushichadao, para visualização local de contexto no
WorkBuddy / WorkBuddy Code no Windows. O alvo da portação é o projeto dsh-context em si, não
um snapshot completo de qualquer versão upstream específica; o nome público do produto é "Painel de Contexto", a interface exibe a tradução
correspondente em oito idiomas, o número da versão é sincronizado com os lançamentos do dsh-context upstream e o valor atual segue `package.json`; "bdy-context"
é o codinome, mantido em inglês em todos os idiomas, usado como nome interno da habilidade, nome de diretório e nome de comando.

Alterações nesta versão adaptada:

- Pacotes privados de UI e de caminhos de workspace são substituídos em tempo de construção por substitutos mínimos em `shims/`; as instruções de import e os arquivos de código-fonte em `upstream/` não são alterados.
- `bin/collect.mjs` mapeia as sessões JSONL do WorkBuddy / WorkBuddy Code para o formato de dados Timeline do upstream; nomes de sessão, atribuição de sub-Agents, cwd real, números sequenciais de comandos e arquivos e consumo de créditos são adaptados nesta camada. Os diretórios-raiz de sessão são descobertos uniformemente por `bin/lib/transcript.mjs`, seguindo os diretórios salvos pelo produto e lembrando localizações históricas no `.bdy-roots.json` local.
- `app/main.jsx` e `app/shell.css` fornecem um shell de host independente que monta o ContextView, FleetView e OverviewPanel do upstream; a página de trilha foi removida. Diferenças de paginação, viewports fixos, alinhamento de cartões, abertura de arquivos pelo sistema e layout da página de configurações são complementadas pela camada de host.
- `app/api-shim.js` responde às rotas HTTP do upstream dentro da página, e `bin/cli.mjs` fornece adicionalmente rotas locais como live, collect, ping, media, detail e open; resultados vazios preservam o estado real e nenhum dado é fabricado.
- `app/host-vars.css` incorpora variáveis de design, de modo que a operação independente não exige DeepSeek Harness.
- `adapters/` fornece habilidades e comandos nativos para WorkBuddy / WorkBuddy Code.
- `bin/` fornece o coletor, a CLI, o guardião e a manutenção ativa por tarefa agendada do Windows; a tarefa agendada é registrada por `bin/lib/autostart.mjs`, e falhas de registro imprimem o motivo sem afetar a abertura manual.
- `vite.config.mjs` lê o número da versão de `package.json` em tempo de construção, alinhando o nome do produto em chinês a "Painel de Contexto + versão atual", usando as traduções correspondentes nos outros idiomas da interface e mantendo o codinome bdy-context em inglês em todos os idiomas; também aponta a exibição de hora,
  fuso horário, redação, paginador e links de projeto do cartão de informações do plug-in para yushichadao/bdy-context,
  e reescreve a redação do rodapé de Token nos oito idiomas segundo a semântica local. A atribuição ao autor original e o link do projeto upstream permanecem na
  página de configurações do plug-in, neste arquivo e em upstream/LICENSE, atendendo aos requisitos de atribuição da Apache-2.0.

A imagem da baleia-garota do upstream é preservada junto com a obra upstream Apache-2.0 e não é apresentada como marca ou
mascote original deste projeto. Este projeto não usa a imagem buddy da Tencent.

O pacote portátil inclui os seguintes runtimes de terceiros, somente para executar este painel localmente:

- Runtime Node.js 22: `bin/runtime/node.exe`, licença em `bin/runtime/NODE-LICENSE` (MIT e várias licenças de terceiros).
- Runtime Python 3.14 reduzido: `bin/runtime/python/`, contendo apenas a biblioteca padrão e as extensões usadas por `live-credits.py`, licença em `bin/runtime/python/LICENSE.txt` (Python Software Foundation License).
- pywin32: `bin/runtime/python/site-packages/win32/`, usado para ler o estado de login no processo do aplicativo desktop; licença em `bin/runtime/python/site-packages/win32/License.txt`.

Esses runtimes não são modificados, não incorporam dados do usuário e não incluem no pacote sessões, snapshots de créditos ou credenciais de ninguém.

Esta versão adaptada também é publicada sob a Apache License 2.0, texto integral em:
http://www.apache.org/licenses/LICENSE-2.0
