# Capacidades do painel
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| Cartão | Pergunta respondida |
| --- | --- |
| Estatísticas de contexto / Estatísticas de Token | Quanto contexto uma sessão usou e quanto cada item ocupa: prompt do sistema, definições de ferramentas, mensagens do usuário, conteúdo injetado, respostas do assistente e resultados de ferramentas. |
| Contexto atual | O que há na janela do modelo neste momento; a barra empilhada mostra a ocupação de cada item em relação à janela completa. |
| Linha do tempo do contexto | Quanto cada solicitação aumentou a janela e em que etapa ocorreram compactação, poda, injeção de habilidades e troca de modelo. |
| Navegador de contexto | Qual é o conteúdo original de qualquer etapa e se os parâmetros de ferramentas, resultados de ferramentas e respostas do assistente podem ser expandidos para conferência. |
| Eventos / Atividade de arquivos / Execução de comandos | Quais arquivos o Agent leu ou escreveu, quais comandos executou e quais foram os resultados. |
| Formação e insights | Qual é a relação entre o Agent atual, o pai e os sub-Agents; como o contexto muda ao analisar várias sessões em conjunto. |

## Detalhes de leitura

- No painel, é possível alternar entre WorkBuddy, WorkBuddy Code ou ambos.
- Os títulos e caminhos das sessões vêm dos valores reais do transcript, com as barras invertidas do Windows preservadas integralmente.
- Os sub-Agents não são listados como sessões separadas, mas são preservados integralmente na linha do tempo, nas estatísticas e na formação.
- Listas longas têm 50 itens por página; a janela da lista é fixa conforme a altura da viewport e rola internamente, com o paginador fixado na parte inferior do cartão.
- Os carimbos de data/hora são localizados conforme o idioma do navegador; a duração de atividade usa `H:MM:SS` sem limite, e períodos de inatividade acima de 30 minutos não são contados.
- A linha do tempo permite zoom com a roda do mouse e ajuste à largura.

A origem dos detalhes da interface está em `docs/DIFFERENCES.md` no repositório.

Voltar para a [página inicial da Wiki](Home).
