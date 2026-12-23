# Segurança e privacidade

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento se destina aos usuários e explica o escopo de leitura, as implementações sensíveis das quais você deve estar ciente, os limites do serviço local e as formas de reforço da segurança. As linhas vermelhas de conformidade e as restrições de modificação estão em [COMPLIANCE_pt.md](./COMPLIANCE_pt.md); a prioridade das credenciais e o mecanismo de funcionamento estão em [OPERATIONS_pt.md](./docs/OPERATIONS_pt.md).

## Escopo de suporte

A versão suportada é a mais recente marcada no GitHub Releases; o número exato está em `package.json` ou na página de Releases. Versões adaptadas mais antigas não recebem mais correções de segurança. Este projeto se adapta apenas ao WorkBuddy / WorkBuddy Code em desktop Windows.

## Escopo de leitura

O bdy-context é um painel local: a análise e a exibição ocorrem inteiramente no computador. Ele lê apenas três tipos de dados:

1. Arquivos de sessão JSONL gerados localmente pelo WorkBuddy / WorkBuddy Code, somente para leitura, sem modificar o original. Os diretórios-raiz da varredura são resolvidos pelo programa a partir da configuração do produto e do banco de sessões, sem adivinhar diretórios nem varrer o disco inteiro; os diretórios-raiz históricos locais são registrados em `.bdy-roots.json` e a configuração explícita local em `session-roots.txt`. Ambos podem conter caminhos privados e foram excluídos por `.gitignore`.
2. O consumo de créditos da tabela `session_usage` em `~/.workbuddy/workbuddy.db`, aberto somente para leitura.
3. O saldo da conta atualmente conectada na interface oficial de créditos de workbuddy.cn, consultado somente para leitura.

O conteúdo das sessões, caminhos de arquivos, registros de comandos, Cookies e Tokens não são enviados a servidores externos nem gravados fora do projeto. A única solicitação de saída é o item 3. O endereço da interface pode ser substituído por `WORKBUDDY_ENDPOINT`.

## Implementações sensíveis das quais você deve estar ciente

A consulta de saldo requer estado de login. Este projeto oferece duas rotas automáticas que leem dados da própria conta do usuário, no computador local, já autenticada, mas contornam a interface usual de entrada de credenciais:

- Rota do aplicativo desktop: no Windows, o `bin/runtime/python/python.exe` incluído no pacote executa `bin/lib/live-credits.py`, que lê o token de acesso da conta atual da memória do processo WorkBuddy em execução. O token é usado apenas para esta consulta, não é gravado em disco, não é registrado em logs nem enviado externamente, e é atualizado junto com o aplicativo desktop. O fallback para `bin/lib/live-credits.exe` ocorre apenas quando o runtime interno está ausente; essa rota alternativa não fornece identificação da conta.
- Rota do estado de login do navegador: `bin/lib/browser-cookie.mjs` lê apenas o Cookie de login do domínio workbuddy.cn no navegador local, somente para leitura, sem gravar de volta e sem corresponder a outros sites.

Se você não deseja habilitar as rotas automáticas, defina `WORKBUDDY_NO_AUTO_CREDENTIALS=1` e use `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` fornecidos manualmente, ou forneça diretamente `WORKBUDDY_CREDITS_JSON` para ignorar a interface. Se qualquer rota não obtiver dados, a interface exibe "saldo indisponível" e nunca inventa números.

## Serviço local e manutenção ativa

O serviço local escuta apenas o endereço de loopback e não é exposto à rede externa. O ponto de abertura de arquivos do sistema trata apenas caminhos locais clicados pelo usuário, não envia o conteúdo dos caminhos a nenhum servidor e falha explicitamente se o caminho não existir.

A manutenção ativa usa a tarefa agendada do Windows `bdy-context-keepalive`, mantida pelo serviço Task Scheduler, disparada no login, que inicia o processo guardião de forma oculta por meio de `wscript`. Ela apenas inicia o guardião e o serviço desta habilidade, não instala serviços do sistema, não se disfarça de componente do sistema e não permanece ocultamente. `keepalive off` remove a tarefa e para o serviço. O registro da tarefa agendada depende das permissões do usuário atual; se falhar, a CLI imprime o motivo. Políticas corporativas que desabilitam `schtasks.exe` ou `wscript.exe`, serviço do Agendador de Tarefas desabilitado, usuário não autenticado etc. tornam a manutenção ativa ineficaz; este projeto não garante permanência absoluta em qualquer computador.

## Medidas de reforço

- Defina `WORKBUDDY_NO_AUTO_CREDENTIALS=1` para desativar a leitura automática de credenciais.
- Quando não estiver usando o painel, execute `node bin/cli.mjs stop`; para encerrar completamente o guardião persistente, execute `node bin/cli.mjs keepalive off`.
- Antes de compartilhar o diretório, confirme que não há dados de sessão reais em `app/data/`; o repositório já exclui esses dados por meio de `.gitignore`.
- Ao compilar a partir do código-fonte, verifique se o hash da árvore de `upstream/` não foi alterado, evitando a introdução de código inesperado; o valor autoritativo e o comando de verificação estão em [PUBLISHING_pt.md](./docs/PUBLISHING_pt.md).

## Critérios de triagem dos alertas do CodeQL

O escopo de varredura padrão do CodeQL inclui `bin/runtime/python/` incorporado ao pacote portátil, que é o runtime CPython e a biblioteca padrão distribuídos junto com o pacote. Isso não é código adaptador deste projeto nem faz parte do snapshot `upstream/`. Para esses alertas, a biblioteca padrão interna não é modificada: aplicar patches locais criaria um fork do CPython que seria sobrescrito na próxima atualização do runtime. As atualizações seguem os lançamentos oficiais do CPython.

Os alertas do runtime interno arquivados como falsos positivos contextuais têm suas razões registradas individualmente na justificativa de fechamento de cada alerta, resumidas a seguir:

- Alerta TLS em `http/server.py`: `ssl.create_default_context()` já é o padrão seguro; a regra não reconheceu o contexto passado por meio de `wrap_socket()`.
- Alertas MD5 / SHA-1 / SHA-256 em `urllib/request.py`: implementam os valores de `algorithm` do HTTP Digest segundo RFC 7616, exigidos pelo protocolo, e não são hashes de armazenamento de senhas; o ramo SHA-256 também foi marcado pela regra.
- Alerta MD5 em `poplib.py`: o protocolo APOP (RFC 1939) especifica MD5.
- Alerta de log em texto claro em `imaplib.py`: rastreamento do protocolo sob `__debug__`, não habilitado neste projeto e sem contato com credenciais de conta.
- Alerta de saída em texto claro em `antigravity.py`: módulo de easter egg do CPython, que imprime coordenadas de geohash do xkcd.
- Alertas de arquivo temporário em `asyncio/windows_utils.py` e `multiprocessing/connection.py`: `tempfile.mktemp()` é usado apenas para gerar nomes de pipes nomeados e endereços de socket locais, não cria arquivos temporários e é código original do CPython.

Dois alertas no código do próprio projeto também foram arquivados como falsos positivos contextuais:

- `bin/collect.mjs` usa SHA-1 para calcular o valor de verificação de cache de arquivos de detalhes locais, apenas para decidir se é necessário regravá-los; não envolve dados sensíveis nem depende de resistência a colisões.
- `bin/lib/transcript.mjs` usa `JSON.parse` para decodificar caminhos de mídia local escapados nas sessões, com try/catch externo; o resultado é limitado a caminhos absolutos e extensões de mídia conhecidas, validado por `fs.statSync`, sem ponto de injeção.

Alertas futuros seguem o mesmo critério: primeiro determine se o arquivo pertence ao runtime interno ou ao snapshot `upstream/`; apenas riscos reais no código adaptador deste projeto levam a alterações, registradas na lista de adaptações de [NOTICE_pt.md](./NOTICE_pt.md), sem modificar o código-fonte upstream.

## Como relatar problemas de segurança

Prefira enviar por meio do relato privado de vulnerabilidades do GitHub: https://github.com/yushichadao/bdy-context/security/advisories/new . Por padrão, o relato só é visível aos mantenedores e é adequado para incluir detalhes ainda não divulgados; Issues públicas são apenas para questões não sensíveis. Forneça, na medida do possível, etapas de reprodução, arquivos envolvidos, escopo do impacto e correção sugerida, e não cole Tokens, Cookies, conteúdo de sessões ou caminhos locais reais em Issues públicas.

Os mantenedores priorizam relatos sobre acesso não autorizado a dados de terceiros, exportação de dados, retenção ou vazamento de credenciais, permanência oculta e circumventação da autorização da plataforma.
