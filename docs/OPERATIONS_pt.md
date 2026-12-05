# Manual de operação

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento descreve, com base no código real, os mecanismos de inicialização, manutenção ativa, parada, solução de problemas, coleta, credenciais de créditos e abertura pelo sistema, sendo a única fonte autoritativa sobre esses temas. As capacidades do produto estão em [README_pt.md](../README_pt.md), as diferenças em relação à versão original em [DIFFERENCES_pt.md](./DIFFERENCES_pt.md) e as causas dos limites em [EDGE-CASES_pt.md](./EDGE-CASES_pt.md).


## 2026-12-05 Alterações

- Verificação de atualizações: `bin/lib/update-check.mjs` lê primeiro a versão na página de download própria `cub3d-editor.cn/bdy-context/` e recai para GitHub releases/latest se indisponível; timeouts de API são repetidos antes de degradar para a página de releases. Uma falha ainda oferece um caminho de atualização manual.
- Keepalive e permissões: os cinco `.bat` usam CRLF e `chcp 65001`, verificam direitos de administrador ao iniciar e solicitam elevação, informando claramente acesso negado; `bin/lib/autostart.mjs` grava `keepalive.vbs` como UTF-16LE com BOM e decodifica `schtasks` como GBK, então caminhos chineses não geram mais 80070002; o processo filho de decifração de Cookie adiciona `windowsHide` e para de abrir o PowerShell repetidamente.
- Créditos e sessões: sessões do CodeBuddy somam o gasto real de `rawUsage.credit` com `original_credit` da cota gratuita registrado como 0; mensagens do usuário reconhecem o texto após a tag de fechamento `system-reminder` e restauram a prévia da última mensagem; `bin/lib/live-credits.py` examina `WorkBuddy-app.exe`, `WorkBuddy.exe` e `CodeBuddy CN`. Dados corrigidos são reproduzidos imediatamente com `collect --full`.

## Permissões

No Windows, os cinco scripts `.bat` exigem direitos de administrador porque a manutenção ativa registra uma tarefa agendada. Ao dar dois cliques, o script verifica o privilégio e solicita elevação; confirme o aviso do UAC. Se recusar, `install` e `keepalive on` retornam acesso negado, mas o painel continua abrindo manualmente com `open`. A saída GBK do `schtasks.exe` no Windows em chinês é decodificada e normalizada, em vez de aparecer ilegível.

## Inicialização

### Abertura com um clique

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

No Windows, é possível dar dois cliques diretamente em `打开看板.bat`. `open` executa as seguintes etapas em ordem:

1. Exclui `.bdy-stopped`, limpando a intenção de parada deixada pelo último `stop`.
2. Executa sincronamente uma coleta e um build apenas quando `app/data/live-index.json` ou `dist/web/index.html` estão ausentes; se já existirem produtos pré-construídos, não reconstrói.
3. Verificação de reutilização: a porta no arquivo de estado é a mesma, o pid registrado está ativo e `/ping` nessa porta retorna `service==='bdy-context'`. Se os três critérios forem atendidos, abre o navegador e retorna.
4. Caso contrário, o sistema atribui uma porta livre e inicia `_serve-daemon` de forma destacada, com `stdio:'ignore'` e `unref()`.
5. Faz sondagem a cada 200 ms durante 8 segundos; se expirar, sugere usar `serve --port` para ver o erro.
6. Grava `.bdy-server.json`, abre o navegador padrão do sistema e garante que o guardião esteja presente.

O pacote de lançamento contém apenas dados fictícios vazios. A primeira abertura coleta as sessões e os créditos locais; snapshots locais existentes são reutilizados diretamente, e durante a execução do serviço são feitas atualizações incrementais conforme as mudanças nos transcripts.

### Lista de comandos

| Comando | Comportamento |
| --- | --- |
| `open` | Coleta, inicia o serviço em segundo plano e abre o navegador com um clique; comando padrão. |
| `serve --port 4178` | Serviço em primeiro plano, execução bloqueante; adequado para pré-visualização em IDE e solução de problemas. |
| `status` | Verificação somente para leitura de serviço, porta, manutenção ativa, horário do snapshot e estado da conferência de créditos; não coleta, não compila, não inicia e não grava arquivos. |
| `collect` | Coleta dados apenas, sem iniciar o serviço nem compilar. |
| `build` | Reconstrói apenas o front-end em `dist/web`. |
| `all` | Coleta e compila, exibindo o caminho da entrada estática. |
| `stop` | Para o serviço em segundo plano, mantendo a tarefa agendada. |
| `install --target both\|workbuddy\|codebuddy\|project` | Instala como habilidade nativa. |
| `uninstall --target both` | Exclui a cópia instalada, os comandos, a tarefa agendada e os arquivos de estado de execução. |
| `keepalive on\|off\|status` | Gerencia a manutenção ativa por tarefa agendada do Windows. |

Parâmetros comuns: `--days 365`, `--limit 600`, `--max-steps 400`, `--session ID`, `--project PATH`, `--port 4178`. No pacote portátil, todos os comandos são executados com `bin/runtime/node.exe`, sem depender do PATH do sistema; o assistente de créditos é executado por `bin/runtime/python/python.exe`.

Comandos desconhecidos não caem mais no ramo `all`; em vez disso, imprimem a lista de comandos válidos e terminam com código de saída 2. A coleta ocorre apenas com a execução explícita de `all` ou `collect`; ao solucionar problemas, prefira `status`.

## Manutenção ativa

A manutenção ativa no Windows usa a tarefa agendada `bdy-context-keepalive`. A tarefa é mantida pelo serviço Task Scheduler, disparada no login e inicia o processo guardião de forma oculta por meio de `wscript`, sem ficar anexada à árvore de processos do terminal ou da sessão de IA. `install` registra a tarefa, `keepalive on` a registra novamente, executa-a uma vez imediatamente e aposenta a antiga entrada de inicialização na pasta "Inicializar"; `keepalive off` exclui a tarefa e para o serviço.

O processo guardião realiza uma verificação a cada 60 segundos: detecção de órfãos, intenção de parada, verificação de saúde por ping, determinação de ocupação externa da porta e, quando necessário, reconstrução do serviço com espera de 8 segundos para confirmação. Ele possui bloqueio de instância única e usa a impressão digital `codeVersion` para detectar mudanças no código em disco; o serviço antigo é reconstruído automaticamente na próxima rodada, sem necessidade de reinício manual.

Se o registro da tarefa agendada falhar, a CLI imprime o motivo. As causas comuns são permissões insuficientes do usuário atual ou políticas da organização que bloqueiam `schtasks.exe` / `wscript.exe`. Nesse caso, o painel ainda pode ser aberto manualmente com `open`, apenas sem inicialização automática no login. Serviço do Agendador de Tarefas desabilitado, usuário não autenticado e bloqueio por software de segurança também tornam a manutenção ativa ineficaz; este projeto não garante permanência absoluta em qualquer computador.

`keepalive status` gera JSON com os campos `scheduledTask`, `scheduledTaskName`, `autostart`, `autostartPath`, `guard`, `guardPid`, `service` e `port`. `bin/keepalive.vbs` é um wrapper de inicialização gerado na instalação e não faz parte do código-fonte. `stop` apenas para o serviço e mantém a tarefa; somente `keepalive off` encerra completamente o guardião persistente.

## Arquivos de estado de execução

| Arquivo | Significado e momento da gravação |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`; gravado por `open` ou após reinício pelo daemon, excluído por `stop`. |
| `.bdy-stopped` | `stop` grava um carimbo de data/hora, `open` o exclui; quando o daemon o lê, permanece silencioso nesta rodada. |
| `.bdy-guard.pid` | O guardião grava seu próprio pid e o limpa ao sair. |
| `.bdy-guard.log` | Registra sucessos e falhas de reinício e ocupação de porta. |
| `.bdy-roots.json` | Diretórios-raiz históricos gravados durante a coleta, limite de 400; `--roots` usado uma única vez não é gravado em disco. |
| `session-roots.txt` | Diretórios de sessão adicionais informados explicitamente pelo usuário, um por linha; linhas que começam com `#` são comentários; formato em `session-roots.example.txt`. |

Todos esses arquivos são excluídos por `.gitignore` e não entram no repositório público. `uninstall` limpa os arquivos de estado do serviço, mas preserva o cache de análise externo à habilidade `~/.workbuddy/cache/bdy-context-analysis-v2`, evitando uma nova análise completa após a reinstalação.

## Coleta de dados

O coletor processa sequencialmente as sessões WorkBuddy JSONL e CodeBuddy no mesmo processo e grava o resultado atomicamente em um arquivo temporário antes de renomeá-lo. Se a análise de um transcript falhar, ele é apenas ignorado, sem interromper a coleta geral.

A descoberta de diretórios-raiz está concentrada em `bin/lib/transcript.mjs`, com cinco tipos de origem compartilhando um único conjunto de normalização e deduplicação: diretório de configuração do produto, workspace configurado, cwd do banco de sessões, memória histórica local e configuração explícita do usuário. Variáveis de ambiente têm prioridade sobre os diretórios padrão; o banco de sessões é aberto somente para leitura e com número limitado de cwds, acrescentando apenas `.workbuddy/sessions`, `.codebuddy/sessions` e `.codebuddy/logs`, sem varredura do disco inteiro. A cada coleta, os diretórios-raiz resolvidos automaticamente são gravados em `.bdy-roots.json`, de modo que localizações antigas continuam sendo verificadas após mudanças de configuração. O produto não registra diretórios de cache antigos; se o usuário tiver alterado a configuração antes de instalar a habilidade e o produto não deixar rastro, o diretório antigo não pode ser recuperado automaticamente. A configuração explícita é gravada em `session-roots.txt`, um diretório por linha, com suporte a `~`; `BDY_CONTEXT_ROOTS` e `--roots` usam `path.delimiter` como separador. `open`, `serve`, `collect` e o guardião em segundo plano leem o mesmo conjunto de diretórios-raiz. Os arquivos de saída são localizados pelo caminho absoluto do transcript, sem configuração de diretório de saída.

O cache de análise acrescenta dados no final conforme o deslocamento em bytes do arquivo de sessão, e sessões não alteradas são atendidas diretamente pelo cache. O serviço faz coleta incremental com base em marcação dirty e limitação de 15 segundos, com monitoramento de arquivos e debounce de 1,5 segundo. O processo filho de coleta tem tempo limite de 180 segundos e detecção de estagnação de etapa. O botão de atualização manual usa `--full` para uma nova varredura completa, não sendo adequado como método de atualização rotineiro.

Na primeira tela, a página obtém primeiro o índice leve `tier=base` de `/live` para montar a interface e depois completa os detalhes em segundo plano. A consulta periódica padrão ocorre a cada 10 segundos. Sem serviço local, a página permanece como casca vazia, sem exibir dados falsos. Os detalhes são carregados sob demanda por sessão a partir de `app/data/details/`; ao alternar para sessões com muitos sub-Agents, um aviso de carregamento explícito aparece antes de os detalhes chegarem.

## Parada

`stop` executa as seguintes etapas em ordem:

1. Envia SIGTERM ao guardião usando `.bdy-guard.pid` e, em seguida, exclui o arquivo pid.
2. Envia SIGTERM ao serviço usando o pid de `.bdy-server.json` e, em seguida, exclui o arquivo de estado.
3. Grava `.bdy-stopped` para manter silencioso qualquer guardião residual até que o próximo `open` o remova.
4. Exibe a porta que foi interrompida.

`stop` não exclui a tarefa agendada, logs, cache nem arquivos estáticos. Para encerrar completamente o guardião persistente, use `keepalive off`; para excluir a cópia instalada, use `uninstall`. `stop` encerra processos apenas pelo pid, sem percorrer a árvore de processos.

## Abertura pelo sistema

Clicar em um arquivo ou diretório no painel solicita o endpoint local `/api/dsh-context/open`:

- Diretórios são entregues a `explorer.exe`, sem usar parâmetro de janela oculta, do contrário a janela do Explorador ficaria invisível.
- Arquivos cujos primeiros 8 KB são detectados como texto vão para `notepad.exe`, abrangendo `.md`, `.ts`, `.jsx`, `.json`, `.css` e outros que talvez não tenham programa associado.
- Arquivos binários ou de mídia vão para o programa padrão do sistema.
- Se o caminho não existir, retorna uma falha explícita, a interface avisa o usuário e não faz redirecionamento silencioso.

O endereço do anexo passa por uma única decodificação `searchParams`, de modo que caminhos com `&`, `%` e `+` também são restaurados corretamente. Esse recurso funciona apenas no computador local e não está disponível em implantações web.

## Credenciais de créditos

Créditos não são moeda. O consumo histórico vem sempre de `session_usage.credit_json` em `workbuddy.db` local, atribuído a cada solicitação por `conversationRequestId`, sem depender de login. O saldo vem de `POST /billing/meter/get-user-resource-summary`, e a prioridade real de `loadCredits()` é:

1. `WORKBUDDY_CREDITS_JSON`: fornece diretamente os detalhes dos créditos, prioridade máxima.
2. Token em tempo real do aplicativo desktop: no Windows, o runtime Python interno `bin/runtime/python/python.exe` executa `bin/lib/live-credits.py`, que lê o token da conta atual da memória do processo WorkBuddy em execução, usado apenas para esta consulta e sem gravação em disco. O script obtém o uid real de `/console/accounts` para verificação de mesma pessoa, prioriza tokens por `/realms/copilot` + `aud=account` e divide a varredura e as solicitações em dois orçamentos. O fallback para a versão antiga `live-credits.exe` ocorre apenas quando o runtime interno está ausente; essa rota não tem identificação da conta e a interface a trata como "não conferido".
3. Credenciais explícitas: `WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`, ou `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`; contas corporativas podem acrescentar `WORKBUDDY_ENTERPRISE_ID`.
4. Snapshot real de API salvo, adotado apenas se a origem for `api:` e `balanceKnown:true`, com indicação de que não é em tempo real.
5. Consumo real do banco de dados local, com saldo marcado como indisponível.
6. Sem nenhum dado, exibe indisponível.

A verificação de mesma pessoa é feita por conta, e não por máquina: as contas dos dois lados são convertidas em chave SHA-256, mantendo apenas os últimos quatro dígitos; se as chaves divergirem, saldo e consumo local não são apresentados lado a lado. A mesma conta em outra máquina pode reutilizar um snapshot real; contas diferentes na mesma máquina têm a reutilização recusada, e snapshots antigos sem chave são sempre recusados. Uma atualização falha não sobrescreve um snapshot real existente; somente respostas reais da API são gravadas como origem em tempo real.

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` desativa simultaneamente a leitura automática de tokens da memória do processo e de Cookies do navegador. O endereço da interface pode ser substituído por `WORKBUDDY_ENDPOINT`. Essas duas rotas automáticas de credenciais são implementações sensíveis das quais o usuário deve estar ciente; restrições e formas de desativação estão em [SECURITY_pt.md](../SECURITY_pt.md) e [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).

## Solução de problemas

| Sintoma | Tratamento |
| --- | --- |
| Porta ocupada | `open` troca de porta automaticamente; use `status` para consultar a porta real e verifique `.bdy-guard.log` quanto a registros de ocupação externa. |
| Serviço não inicia | Execute `serve --port 4178` no terminal para ver o erro diretamente. |
| Página vazia ou sem sessões | Confirme que a abertura foi feita por `open` ou `serve`, e não por um servidor de arquivos estático; na primeira vez, aguarde a conclusão da coleta. |
| Sessões de um diretório antigo faltando | Verifique se `.bdy-roots.json` contém esse diretório; configurações do produto alteradas antes da instalação da habilidade não são registradas, sendo necessário gravar `session-roots.txt` ou informar `--roots`. |
| Saldo indisponível | Degradação esperada quando não há login ou as credenciais automáticas foram desativadas; é possível fornecê-las manualmente por variáveis de ambiente, sem afetar o consumo histórico. |
| Tarefa agendada não registrada | Veja o motivo impresso pela CLI; com permissões insuficientes ou política de bloqueio, só é possível abrir manualmente. |
| Clique em arquivo sem resposta | Confirme que o caminho existe; texto puro deve ir para o Bloco de Notas e binários para o programa padrão do sistema. |
| Não deseja permanência | `stop` para o serviço, `keepalive off` exclui a tarefa agendada. |

Mais limites históricos, causas e pontos de implementação estão em [EDGE-CASES_pt.md](./EDGE-CASES_pt.md).
