# Comparação entre a versão original do dsh-context e a versão adaptada do bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento responde a uma única pergunta: em comparação com a versão original do dsh-context, o que exatamente esta versão portada alterou, por quê e onde verificar após as alterações. A proposta do projeto está em [PROJECT_pt.md](./PROJECT_pt.md), o mecanismo de funcionamento em [OPERATIONS_pt.md](./OPERATIONS_pt.md), a identidade e a licença do upstream em [UPSTREAM_pt.md](./UPSTREAM_pt.md), as causas dos limites em [EDGE-CASES_pt.md](./EDGE-CASES_pt.md) e os limites entre repositório e pacote portátil em [PUBLISHING_pt.md](./PUBLISHING_pt.md).

Data da revisão: 2026-12-05. O objeto de comparação é o snapshot do código-fonte `upstream/` do projeto dsh-context (incluindo os arquivos de interação da linha do tempo com atualização controlada), bem como o código-fonte atual do bdy-context e os produtos em `dist/web`.

## 2026-12-05 Alterações substanciais

Esta seção registra as alterações de 12.5 conforme implementadas no pacote portátil atual `bdy-context-v0.90.1.zip`, para que cada item possa ser verificado no código ao comparar com o upstream. A versão do projeto continua 0.90.1 e o pacote de skill é 0.90.5.

| Alteração | Implementação no pacote | Efeito para o usuário |
| --- | --- | --- |
| Base de créditos do CodeBuddy | `bin/lib/transcript.mjs` soma `providerData.rawUsage.credit` de todas as chamadas de modelo em cada turno; `original_credit` da cota gratuita é registrado como 0 conforme o detalhe oficial de consumo | Uma sessão de 21,9 M de tokens passa de 36,20 para 578,15 créditos, igual a plans-usage; o WorkBuddy continua lendo `session_usage.credit_json` diretamente, então os dois produtos usam a mesma base |
| Última mensagem do CodeBuddy | O mesmo arquivo reconhece o texto do usuário após a tag de fechamento `system-reminder` e emite `lastUser` | Os cartões de sessão voltam a mostrar a última pergunta real |
| Verificação de atualizações | `bin/lib/update-check.mjs` lê primeiro a fonte própria `cub3d-editor.cn/bdy-context/`, recai para GitHub releases/latest, repete em caso de timeout de API e degrada para a página de releases | Qualquer uma das fontes permite detectar novas versões; o acesso doméstico não depende mais do GitHub |
| Codificação do script de keepalive | `bin/lib/autostart.mjs` grava `keepalive.vbs` como UTF-16LE com BOM e decodifica a saída de `schtasks` como GBK para reconhecer acesso negado | Caminhos em chinês não geram mais 80070002 pela decodificação ANSI do WSH; falhas de permissão ficam legíveis |
| Console e permissões | Os cinco `.bat` usam CRLF e `chcp 65001`, verificam direitos de administrador ao iniciar e solicitam elevação; `bin/lib/browser-cookie.mjs` adiciona `windowsHide` aos processos filhos | Sem mais texto chinês corrompido, razões claras quando o registro de tarefa falha e sem pop-ups repetidos do PowerShell |
| Adaptação de nomes de processo | `bin/lib/live-credits.py` examina `WorkBuddy-app.exe`, `WorkBuddy.exe` e `CodeBuddy CN` | Após a renomeação do processo desktop, os créditos continuam vindo da API real |
| Alinhamento da interrogação | `.lc-stat-q` em `upstream/client/styles/stats.css` é deslocado 1px para baixo | O círculo da interrogação fica centralizado verticalmente com o texto (microajuste de interface, não listado no TIMELINE) |
| Cache de detalhes | `collect --full` em `bin/cli.mjs` força a reconstrução do cache de detalhes | Dados corrigidos podem ser reproduzidos imediatamente, sem ficar ocultos por cache antigo |
| Entradas de download | Pacote portátil e pacote de skill `bdy-context-skill-bootstrap-v0.90.5.zip` como dois anexos com duas entradas de download | Ambos os pacotes podem ser baixados da página inicial do repositório, GitHub Pages e site oficial |

Em resumo: o bdy-context preserva a estrutura da interface e os nomes de classe do dsh-context, mas substitui o host, a fonte de dados, a semântica de custos, a interação com o sistema e a cadeia de manutenção ativa por implementações locais para Windows + WorkBuddy / CodeBuddy. Os arquivos de código-fonte upstream permanecem intactos em disco; as alterações efetivas em tempo de execução vêm de `app/`, `bin/`, `shims/` e das transformações em tempo de construção.

## Quadro geral de comparação

| Módulo | Versão original do dsh-context | Versão adaptada do bdy-context | Impacto para o usuário |
| --- | --- | --- | --- |
| Forma de execução | Plug-in dentro do cliente DSH, carregado junto com o host | Serviço Node local mais shell web independente | É obrigatório iniciar `open` ou `serve` antes; um servidor estático só mostra uma casca vazia |
| Ambiente alvo | Cliente DeepSeek Harness | WorkBuddy / CodeBuddy em desktop Windows | Não há suporte para macOS, Linux nem implantação puramente em navegador |
| Fonte de dados | Projeções de sessão, eventos, usage e anexos expostos pelo host DSH | JSONL locais do WorkBuddy / CodeBuddy, mais o banco de dados local do WorkBuddy | A primeira execução precisa coletar dados locais; depois, são feitas atualizações incrementais durante a execução do serviço |
| Diretórios-raiz de sessão | O host fornece a localização das sessões | O programa segue o diretório de configuração do produto, o workspace configurado, o cwd do banco de sessões, a memória histórica local e a configuração explícita | Não depende de IA para adivinhar diretórios nem faz varredura do disco inteiro; localizações antigas continuam sendo verificadas após mudanças de configuração |
| Atribuição de sessões | O host fornece a lista e os títulos das sessões | Títulos e cwd reais lidos dos transcripts; sub-Agents incorporados à sessão pai | Sub-Agents não aparecem separadamente, mas são preservados integralmente na linha do tempo, nas estatísticas e na formação |
| Shell da página | O host fornece seleção de sessão, tema, idioma e janela de configurações | `native-shell` próprio, SessionMenu, navegação avançar/voltar e configurações em página inteira | A interface se parece com a original, mas os pontos de acesso são fornecidos pelo shell deste projeto |
| Entradas da página | O host fornece entradas como contexto, formação e trilha | Contexto, formação e insights; página de trilha removida | A entrada de trilha, que não fazia mais sentido, não é mais mantida |
| Atualização de dados | Orientada por eventos do host | `/api/dsh-context/live` fornece primeiro o índice leve `tier=base`, completa os detalhes em segundo plano e a página consulta a cada 10 segundos | Primeira tela mais rápida, detalhes completados progressivamente |
| Semântica de custos | Saldo DeepSeek, estimativa de preço de modelo e símbolos monetários | Créditos WorkBuddy; saldo por interface somente para leitura e consumo histórico pelo banco local | A saída são créditos, não moeda; se o saldo não puder ser obtido, exibe indisponível |
| Abertura de recursos | Depende da pré-visualização ou do comportamento de links do host | Diretórios no Explorador de Arquivos, texto e código no Bloco de Notas, binários no programa padrão do sistema | Qualquer extensão pode ser aberta, sem a caixa travada de "selecionar programa" |
| Paginação | Predomínio de janela virtual e rolagem do host, sem paginador numérico como o deste projeto | Eventos, atividade de arquivos, categorias do navegador e execução de comandos têm paginação numérica nos dois lados, 50 itens por página | Listas longas podem ser vistas página a página, com altura de rolagem fixa |
| Geometria dos cartões | Altura e estratégia de rolagem dos próprios componentes upstream | Viewport fixo em `vh`, rolagem interna, stretch na mesma linha, paginador colado na base do cartão e 6px entre lista e paginador | Não cria grandes espaços vazios por causa do paginador nem comprime a lista em poucas linhas |
| Exibição de hora | Formato e redação padrão do upstream | Carimbos de data/hora localizados conforme o idioma do navegador; duração ativa em `H:MM:SS` ilimitado, sem contar inatividade acima de 30 minutos | Sessões que atravessam dias ou são muito longas não exibem mais formatos ilegíveis como `94d` ou `2271:29:15` |
| Critério de Token | Fragmentação de toolCalls do upstream | Separado em duas linhas: toolResults e toolCalls | Em sessões com muito uso de agent, fica mais claro quanto cada item ocupa |
| Empilhamento de contexto | Critério de categorização do upstream | Cinco categorias — prompt do sistema, ferramentas e subagentes, mensagens de conversa, conectores e MCP, e habilidades — escaladas pelo método do maior resto | O total da barra empilhada corresponde ao total da janela, e as categorias são mais próximas do host atual |
| Injeção de prompt | `promptPrefix` / `promptSuffix` injetados no harness DSH | WorkBuddy / CodeBuddy não têm interface de host correspondente; a opção foi removida | A configuração relacionada não aparece e não finge estar funcionando |
| Manutenção ativa | Existe junto com o processo do host DSH | Tarefa agendada do Windows `bdy-context-keepalive` mais processo guardião oculto | O serviço não fica anexado à árvore de processos de um terminal ou sessão de IA; falhas de registro apenas imprimem o motivo |
| Forma de build | O código-fonte do plug-in é basicamente o código de execução | Alias e transformações do Vite reescrevem o código e gravam em `dist/web` | Alterar o código upstream não significa alterar a página; é necessário reconstruir e sincronizar os produtos |
| Forma de distribuição | Pacote de distribuição do plug-in upstream | Repositório público mais pacote portátil de Release; o repositório inclui runtimes Node 22 e Python 3.14 reduzido, e o pacote portátil inclui ainda um bundle pré-construído | O uso diário não exige instalar Node, npm, Python ou `node_modules` separadamente |
| Atribuição da licença | Apache-2.0, Copyright 2025 bowenliang123 | Apache-2.0, Copyright 2026 yushichadao, com atribuição e licença upstream preservadas integralmente | Trata-se de versão derivada portada e não implica endosso do upstream |

## Diferenças na camada de host

O dsh-context depende do host DSH para seleção de sessão, tema, idioma, janela de configurações e navegação. O bdy-context não tem essas capacidades de host e, portanto, as implementa na camada de shell:

| Capacidade | Onde o bdy implementa | Observação |
| --- | --- | --- |
| Barra de marca superior | `app/main.jsx` e `app/shell.css` | Ícone WorkBuddy, nome do produto e subtítulo WorkBuddy / CodeBuddy |
| Três entradas principais | `app/main.jsx` | Alternância entre contexto, formação e insights |
| Menu de sessões | `app/main.jsx` | Altura de linha e posicionamento mantidos internamente |
| Avançar/voltar | `app/main.jsx` | Recupera o histórico de navegação que o host oferecia |
| Página de configurações | `app/main.jsx` | Configurações em página inteira independente, não a janela do dsh |
| Carregamento da primeira tela | `app/main.jsx` | Solicita primeiro o índice leve e depois completa os detalhes, evitando esperar o snapshot completo |

Essa camada é a chave para a operação independente. Sem o serviço local, a página só pode mostrar uma casca vazia; todas as solicitações de dados dependem de `/api/dsh-context/*`.

## Diferenças na camada de dados

O coletor lê os JSONL locais de ambas as ferramentas, analisa eventos, solicitações, chamadas de ferramentas, operações de arquivo e intervalos de tempo e os mapeia para o formato de dados Timeline do upstream. Sessões pai e sub-Agents usam espaços seq contínuos e disjuntos, evitando âncoras duplicadas na linha do tempo.

Os detalhes são carregados sob demanda por sessão. `shims/contentFace.js` mapeia os nós locais para o formato de eventos históricos esperado pelo upstream, permitindo que o navegador de contexto expanda o texto completo, parâmetros de ferramentas, resultados de ferramentas e cabeçalhos de solicitação.

O cache de análise fica em `~/.workbuddy/cache/bdy-context-analysis-v2`, com acréscimo no final conforme o deslocamento em bytes. Sessões não alteradas são atendidas diretamente pelo cache; a varredura completa ocorre apenas com atualização manual forçada, enquanto a rota automática é incremental.

| Item de dados | Versão original dsh | Versão adaptada bdy |
| --- | --- | --- |
| Conteúdo da sessão | Projeção do host DSH | Transcript do WorkBuddy / CodeBuddy |
| Localização da sessão | Fornecida pelo host | Descoberta uniforme a partir de cinco tipos de origem local, com diretórios-raiz históricos em `.bdy-roots.json` |
| Valores das solicitações | usage do host | Valores reconstruídos do transcript e valores informados pelo provedor exibidos separadamente |
| Linha do tempo | Eventos do host | Mapeamento após análise de JSONL locais |
| Atualização incremental | Fluxo de eventos do host | Mudanças nos transcripts disparam atualização incremental |
| Carregamento de detalhes | Fornecidos diretamente pelo host | Carregamento sob demanda por sessão |
| delta | Fonte incremental do host | Retorna null fixamente, fazendo o upstream recorrer à diferença de snapshot local |

A entrada síncrona da descoberta de diretórios-raiz serve ao watcher, e a assíncrona à coleta; ambas compartilham a normalização e a deduplicação em `bin/lib/transcript.mjs`. Não escreva duas versões separadas. No uso comum, não é necessário chamar `collect` manualmente em sessões de IA: a primeira coleta é disparada por `open`, e depois é mantida pelo serviço e pela cadeia de manutenção ativa.

## Diferenças na camada de interface

A estrutura da interface upstream é preservada: cabeçalho de estatísticas, Token e estatísticas de duração na mesma linha, `lc-cols-main` com linha do tempo à esquerda e navegador à direita, eventos e atividade de arquivos em belowFold e execução de comandos em linha separada. As alterações se concentram nos seguintes pontos:

| Local | Diferença |
| --- | --- |
| Página de trilha | Removida por completo, sem resíduos de entrada no bundle |
| Página de configurações | Convertida em página inteira independente, com logotipo WorkBuddy, PluginConfigCard do upstream e grupo de preferências próprio |
| Atividade de arquivos | Voltou para a mesma linha do belowFold do upstream, sem ser movida para a coluna do navegador |
| Janela de calendário | De portal no body para painel inline ancorado ao lado do gatilho, evitando desvio durante a rolagem |
| Estado intermediário dos detalhes | Transformação em tempo de construção substitui por aviso de carregamento explícito |
| Textos e tooltips | Dicas de hora, fuso horário, textos de pré-visualização da barra lateral e explicações de outras despesas reescritos conforme a semântica local |

A geometria dos cartões é uma camada separada. Eventos, arquivos, comandos, programas e navegador têm cada um altura de viewport fixa, com rolagem interna da própria lista; cartões na mesma linha usam flex stretch para igualar alturas, e o excedente é absorvido pelo viewport da lista. O paginador fica fixo na base do cartão, com apenas 6px entre o fim da lista e o paginador. O alinhamento da base entre a coluna do navegador e a linha do tempo ainda depende de o front-end ler a diferença de `bottom` entre ambos e gravá-la em uma variável CSS; isso deve ser verificado novamente após grandes mudanças na estrutura dos cartões.

## Diferenças na interação com o sistema

O bdy-context trata "abrir um arquivo ou diretório" como capacidade local, e não como capacidade de pré-visualização do front-end:

| Alvo | Tratamento |
| --- | --- |
| Diretório | `explorer.exe` abre a janela do Explorador, sem parâmetro de janela oculta |
| Arquivos de texto e código | `notepad.exe`, incluindo `.md` e outros que talvez não tenham programa associado |
| Extensão sem associação | Os primeiros 8 KB são lidos para detectar o conteúdo; texto puro vai para o Bloco de Notas e binários para o programa padrão do sistema |
| Mídia como imagens e áudio | Vai para o programa padrão do sistema |
| Caminho inexistente | Retorna falha explícita, sem redirecionamento silencioso |
| Endereço de anexo | Decodificação única de `searchParams`, evitando truncamento de caminhos com `&`, `%` e `+` |

Essa camada é uma capacidade de host local que o dsh-context não possui. A implementação está em `/api/dsh-context/open` em `bin/cli.mjs` e `hostBridge.openResource` em `app/main.jsx`.

## Diferenças de manutenção ativa e processos

O dsh-context acompanha o processo do host. O bdy-context usa a tarefa agendada do Windows `bdy-context-keepalive` para a manutenção ativa: disparada no login, inicia o processo guardião de forma oculta por `wscript`, verifica o serviço a cada minuto e o reinicia automaticamente após encerramento forçado ou falha, com autorrecuperação por versão de código e bloqueio de instância única. A antiga entrada de inicialização na pasta "Inicializar" é aposentada automaticamente, evitando guardiões duplicados.

`stop` para apenas o serviço atual e mantém a tarefa agendada; somente `keepalive off` encerra tudo. O registro da tarefa agendada depende das permissões do usuário atual; se falhar, a CLI imprime o motivo e o painel ainda pode ser aberto manualmente. Políticas corporativas que desabilitam `schtasks.exe` ou `wscript.exe`, serviço do Agendador de Tarefas desabilitado, usuário não autenticado e bloqueio por software de segurança tornam a manutenção ativa ineficaz; este projeto não garante permanência absoluta em qualquer computador.

## Diferenças de build e publicação

O snapshot do código-fonte upstream fica em `upstream/` e não é editado diretamente. As alterações de adaptação ficam na camada de host, nos shims, na CLI e nas transformações em tempo de construção:

| Caminho | Alterado diretamente? | Função |
| --- | --- | --- |
| `upstream/` | Apenas exceção de atualização controlada | Constituído pelo snapshot do código-fonte do dsh-context; os 7 arquivos de interação da linha do tempo são atualizações controladas posteriores; os demais são preservados integralmente em disco para verificação e comparação de upgrades |
| `app/` | Sim | Shell, injeção de dados, respostas de rotas dentro da página e variáveis de tema |
| `shims/` | Sim | Substitutos mínimos de pacotes privados e mapeamento de formatos de dados |
| `bin/` | Sim | Coletor, CLI, guardião, abertura pelo sistema e tarefa agendada |
| `vite.config.mjs` | Sim | Alias e transformações em tempo de construção |
| `dist/web/` | Gerado pelo build | Produto realmente carregado pela página; `index.html` entra no repositório e os assets são fornecidos no pacote portátil |
| `adapters/` e `SKILL.md` | Com cautela | Informações do plug-in e descrição da habilidade não são ajustadas em alterações comuns de UI |
| `app/data/` | Não entra no repositório | Contém apenas snapshots locais; repositório e pacote de lançamento portátil não podem incluir sessões reais |

O snapshot atual tem 217 arquivos de código-fonte upstream (incluindo os arquivos de interação da linha do tempo com atualização controlada). Antes de atualizar o upstream, registre o hash da árvore conforme [PUBLISHING_pt.md](./PUBLISHING_pt.md); após a atualização, recalcule e atualize lá o valor autoritativo.

## Itens conhecidos de não equivalência

1. Os prefixos e sufixos do prompt do sistema não têm efeito. A opção foi removida dos 8 idiomas, as transformações em tempo de construção limpam as chaves correspondentes e os arquivos de código-fonte upstream não foram alterados.
2. `delta` é fixamente null, para recorrer à diferença de snapshot local, e não a um incremento do servidor.
3. A atualização manual forçada faz varredura completa e não é adequada para cliques frequentes; apenas a rota automática é incremental.
4. As transformações em tempo de construção dependem de correspondência por string ou expressão regular; ao atualizar o upstream, verifique as estatísticas de acerto na saída do build, e qualquer item obrigatório sem acerto gera erro e interrupção.
5. O alinhamento da base entre a coluna do navegador e a linha do tempo depende de JS que grava variáveis CSS, exigindo nova verificação após mudanças na estrutura dos cartões.
6. O carregamento sob demanda de detalhes tem estado intermediário, que agora é substituído por aviso explícito por transformação em tempo de construção.
7. O registro da tarefa agendada depende de permissões do Windows; falhas não afetam a abertura manual, mas não garantem permanência.
8. O repositório inclui runtimes Node e Python reduzido internos, mas não inclui `dist/web/assets/` nem snapshots de `app/data/`; apenas o pacote portátil traz o bundle pré-construído.
9. Diretórios de sessão antigos que mudaram antes da instalação da habilidade e dos quais o produto não deixou rastro não podem ser recuperados automaticamente, exigindo configuração explícita do usuário.
10. Créditos não são moeda; os preços dos modelos DeepSeek não podem ser usados para explicar os valores de custo do bdy.
11. A abertura pelo sistema só é válida no computador local e não se alega que implantações web também possam abrir caminhos locais.

## Lista de verificação ao atualizar o upstream

1. Faça backup e registre o hash da árvore de `upstream/`.
2. Após o build, confirme que as três entradas principais, a página de configurações e a página de trilha foram removidas.
3. Confirme que os paginadores de eventos, arquivos, comandos, programas e navegador existem nos cinco pontos, com 50 itens por página, paginador colado na base e lista mantendo rolagem interna.
4. Confirme que a localização de carimbos de data/hora, o formato de duração ativa, os tooltips e os textos de pré-visualização da barra lateral não foram sobrescritos pelo upstream.
5. Confirme o comportamento de abertura de diretórios, Markdown, extensões sem associação, arquivos de mídia e caminhos inexistentes.
6. Confirme que as cinco origens de diretórios-raiz de sessão continuam funcionando e que os diretórios-raiz históricos continuam participando da varredura.
7. Confirme que o estado da tarefa agendada e a autorrecuperação por versão de código continuam válidos.
8. Atualize [NOTICE_pt.md](../NOTICE_pt.md), [UPSTREAM_pt.md](./UPSTREAM_pt.md), este documento e o registro de hash antes de publicar o pacote portátil.

Conclusão: este branch não é "um dsh-context com a fonte de dados trocada", mas sim "um painel local para Windows que reutiliza os recursos de interface do upstream". Para saber se uma alteração foi colocada no lugar errado, basta verificar três pontos: ela foi gravada de volta em `upstream/`? Alterou a descrição do plug-in? Trouxe dados locais para o repositório? Somente se as três respostas forem negativas é que a alteração está na camada correta.
