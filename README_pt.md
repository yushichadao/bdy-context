# Painel de Contexto · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![Última versão](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Assista à demonstração de operação real](https://cub3d-editor.cn/bdy-context/#demo)

Um painel de contexto local para WorkBuddy / CodeBuddy no Windows. Ele converte as sessões JSONL geradas localmente por ambas as ferramentas em um painel legível, respondendo a três perguntas: o que o Agent está carregando, de onde vem esse conteúdo e como ele está sendo usado.

A interface está disponível em oito idiomas: chinês simplificado, inglês, japonês, espanhol, francês, alemão, russo e português. A análise das sessões é feita inteiramente no local, sem necessidade de conta, e o conteúdo das sessões não é enviado a servidores externos.


## 2026-12-05 Atualização

- Dois downloads: pacote portátil `bdy-context-v0.90.1.zip` e pacote de skill `bdy-context-skill-bootstrap-v0.90.5.zip`, ambos na página inicial do repositório, GitHub Pages e site oficial. A versão do projeto continua 0.90.1 e o pacote de skill é 0.90.5.
- Base de créditos: o CodeBuddy agora soma `providerData.rawUsage.credit` de todas as chamadas de modelo em cada turno e registra `original_credit` da cota gratuita como 0 conforme o detalhe oficial; uma sessão de 21,9 M de tokens passa de 36,20 para 578,15, simétrica com o WorkBuddy que lê `session_usage.credit_json` diretamente.
- A verificação de atualizações adiciona uma fonte própria e recai para o GitHub se indisponível; os cinco `.bat` devem executar como administrador; o script de keepalive usa agora UTF-16LE, então caminhos chineses não falham mais. Ver [TIMELINE](./docs/TIMELINE_pt.md).

## Conteúdo do painel

| Cartão | Pergunta respondida |
| --- | --- |
| Estatísticas de contexto / Estatísticas de Token | Quanto contexto uma sessão usou e quanto cada item ocupa: prompt do sistema, definições de ferramentas, mensagens do usuário, conteúdo injetado, respostas do assistente e resultados de ferramentas. |
| Contexto atual | O que há na janela do modelo neste momento; a barra empilhada mostra a ocupação de cada item em relação à janela completa. |
| Linha do tempo do contexto | Quanto cada solicitação aumentou a janela e em que etapa ocorreram compactação, poda, injeção de habilidades e troca de modelo. |
| Navegador de contexto | Qual é o conteúdo original de qualquer etapa e se os parâmetros de ferramentas, resultados de ferramentas e respostas do assistente podem ser expandidos para conferência. |
| Eventos / Atividade de arquivos / Execução de comandos | Quais arquivos o Agent leu ou escreveu, quais comandos executou e quais foram os resultados. |
| Formação e insights | Qual é a relação entre o Agent atual, o pai e os sub-Agents; como o contexto muda ao analisar várias sessões em conjunto. |

No painel, é possível alternar entre WorkBuddy, CodeBuddy ou ambos. Os títulos e caminhos das sessões vêm dos registros locais, e os sub-Agents são preservados integralmente na linha do tempo, nas estatísticas e na formação.

O contexto atual prefere o uso real registrado pelo próprio WorkBuddy / CodeBuddy; nas sessões mais novas do CodeBuddy, os tokens de skills são contados em sua própria categoria.

## Início rápido

O pacote portátil funciona imediatamente após a extração, sem necessidade de instalar Node, Python ou npm separadamente. O pacote de lançamento contém apenas dados fictícios vazios, sem o conteúdo de sessão de ninguém.

[Baixar o pacote portátil mais recente](https://github.com/yushichadao/bdy-context/releases/latest) (sempre aponta para a versão mais recente), ou consulte a [página de Releases](https://github.com/yushichadao/bdy-context/releases) para versões anteriores.

[Baixar o pacote de skill (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip) (para a loja de skills ou um diretório local de skills; o pacote portátil é baixado e verificado no primeiro uso).

1. Abrir pela IA: coloque o diretório na pasta `skills` do WorkBuddy / CodeBuddy e diga algo como "abrir o painel de contexto".
2. Abrir manualmente: no Windows, dê dois cliques em `打开看板.bat`.
   > Permissões: os cinco arquivos `.bat` devem ser executados como administrador. Os scripts detectam o privilégio e solicitam elevação; confirme o aviso do UAC. Se recusar, a instalação e a tarefa agendada falham, mas o painel ainda pode ser aberto manualmente pela CLI.

Após a inicialização do serviço, o navegador abrirá automaticamente a página local. Na primeira execução, um snapshot das sessões é gerado localmente; nas aberturas seguintes, ele é reutilizado. Se a porta estiver ocupada, outra porta livre será escolhida automaticamente.

## Sessões e créditos

Por padrão, são lidas as sessões dos últimos 365 dias, no máximo 600, e o intervalo pode ser ajustado na inicialização. O painel apenas lê os transcripts locais e não modifica os arquivos de sessão originais.

Os valores de prompt / output registrados nas sessões são exibidos como valores reais; os componentes são reconstruídos por estimativa local. As duas bases são identificadas separadamente e nunca misturadas.

Os créditos têm duas partes: o consumo histórico vem do banco de dados local, atribuído por solicitação; o saldo da conta vem da interface oficial somente para leitura. Quando o saldo não pode ser obtido, a interface indica que está indisponível. Para desativar a leitura automática de credenciais, consulte [SECURITY_pt.md](./SECURITY_pt.md).

Arquivos e diretórios das sessões podem ser abertos com programas locais: diretórios no Explorador de Arquivos, texto e código no Bloco de Notas, e outros arquivos no programa padrão do sistema.

## Navegação de documentos

| Documento | Conteúdo |
| --- | --- |
| [PROJECT_pt.md](./docs/PROJECT_pt.md) | Visão geral da proposta, capacidades, limites e licenciamento do projeto |
| [OPERATIONS_pt.md](./docs/OPERATIONS_pt.md) | Inicialização, manutenção ativa, parada e solução de problemas |
| [DIFFERENCES_pt.md](./docs/DIFFERENCES_pt.md) | Origem da interface e notas de design |
| [EDGE-CASES_pt.md](./docs/EDGE-CASES_pt.md) | Descrição de casos limítrofes |
| [UPSTREAM_pt.md](./docs/UPSTREAM_pt.md) | Projeto upstream e atribuição de licença |
| [PUBLISHING_pt.md](./docs/PUBLISHING_pt.md) | Verificações de lançamento e informações de versão |
| [SECURITY_pt.md](./SECURITY_pt.md) / [COMPLIANCE_pt.md](./COMPLIANCE_pt.md) / [CONTRIBUTING_pt.md](./CONTRIBUTING_pt.md) | Segurança e privacidade, conformidade e como contribuir |
| [NOTICE_pt.md](./NOTICE_pt.md) | Atribuição ao upstream, notas de adaptação e licenças de componentes de terceiros |
| [TIMELINE_pt.md](./docs/TIMELINE_pt.md) | Registro de atualizações: marcos importantes do mais recente ao mais antigo |
| [DEVELOPMENT_pt.md](./docs/DEVELOPMENT_pt.md) | Notas de desenvolvimento: motivos da portabilidade, abordagem técnica e dificuldades encontradas |

O codinome do projeto é bdy-context e o nome público é "Painel de Contexto". A interface vem do projeto de código aberto dsh-context, com direitos autorais de bowenliang123; esta versão adaptada é mantida por yushichadao e também usa a licença Apache-2.0. O texto da licença tem como referência o original em inglês [LICENSE](./LICENSE), e a tradução em chinês está em [LICENSE_zh.md](./LICENSE_zh.md); em caso de divergência, prevalece a versão em inglês. Atribuições e componentes de terceiros estão em [NOTICE_pt.md](./NOTICE_pt.md).

Contribuições por meio de issues e pull requests são bem-vindas: https://github.com/yushichadao/bdy-context
