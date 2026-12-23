# Projeto upstream: dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento trata apenas do upstream: quem ele é, em que forma está neste repositório, quais obrigações de atribuição assumimos ao distribuir e o que verificar ao atualizar. As diferenças em relação à implementação atual estão em [DIFFERENCES_pt.md](./DIFFERENCES_pt.md), as verificações de lançamento e o valor autoritativo do hash da árvore em [PUBLISHING_pt.md](./PUBLISHING_pt.md), e a lista de atribuição e alterações em [NOTICE_pt.md](../NOTICE_pt.md).


## Identidade

| Item | Conteúdo |
| --- | --- |
| Nome | dsh-context, plug-in de insights de contexto do DeepSeek Harness |
| Critério de versão | Este projeto porta o projeto dsh-context, com número de versão sincronizado com os lançamentos upstream, valor atual conforme `package.json` |
| Autor | bowenliang123 |
| Repositório upstream | https://github.com/bowenliang123/dsh-context |
| Licença | Apache License 2.0 |
| Declaração de direitos autorais | Copyright 2025 bowenliang123 |
| Texto original da licença | `upstream/LICENSE`, preservado integralmente |

## O que faz o projeto de origem

O dsh-context é executado dentro do cliente DeepSeek Harness, montado como plug-in sobre as janelas de sessão, tema, idioma e configurações fornecidas pelo host. A interface contém cartões como estatísticas de contexto, gráfico de anel de Token, barra empilhada do contexto atual, tendências de contexto, navegador de contexto, eventos, atividade de arquivos, execução de comandos, formação e insights; os dados vêm das projeções de sessão expostas pelo host DSH e podem ser injetados no systemPrompt do host por `promptPrefix` / `promptSuffix`.

É exatamente essa camada de interface que o bdy-context reutiliza: cartões, nomes de classe e a maior parte dos textos em chinês do upstream foram preservados; o que mudou foram o host, a fonte de dados e a semântica de custos.

A divulgação no README upstream tem três perguntas como eixo, usa uma tabela de cartões para explicar que pergunta cada entrada responde e termina com um convite para marcar com estrela. Este projeto se inspira apenas nessa estrutura e nessa forma de perguntar, sem copiar recomendações oficiais, classificações, números de downloads ou endossos de terceiros.

## Forma neste repositório

- `upstream/` é constituído pelo snapshot do código-fonte do projeto dsh-context, no qual os arquivos de interação da linha do tempo vêm de atualizações controladas posteriores; exceto esse conjunto de arquivos controlados, tudo é preservado integralmente em disco, sem edição direta. Inclui `client/`, `locale/`, `shared/`, `icon.svg` e `LICENSE`.
- O conjunto tem 217 arquivos de código-fonte e não é byte a byte idêntico a nenhuma tag upstream única. Valor autoritativo do hash da árvore e comando de verificação em [PUBLISHING_pt.md](./PUBLISHING_pt.md).
- Os limites dos pacotes privados upstream são redirecionados pelo alias em `vite.config.mjs` para substitutos mínimos em `shims/`; as demais diferenças de interface e de textos são injetadas em `dist/web` por transformações em tempo de construção, sem gravar de volta em `upstream/`.
- O cartão de informações do plug-in, o hero da página de configurações e [NOTICE_pt.md](../NOTICE_pt.md) preservam a atribuição ao autor original, o link do repositório upstream e a explicação da licença; campos de exibição no frontmatter não são ajustados em alterações comuns.

A identidade do upstream, a atribuição Apache-2.0 e o princípio de manter `upstream/` byte a byte não mudam. Em 12.5 nenhum arquivo novo do upstream foi sincronizado de forma controlada; todas as alterações estão em camadas locais: `bin/lib/transcript.mjs` créditos e última mensagem, `bin/lib/update-check.mjs` dupla fonte, `bin/lib/autostart.mjs` codificação VBS, `bin/lib/browser-cookie.mjs` ocultar janela, `bin/lib/live-credits.py` nomes de processo, `upstream/client/styles/stats.css` interrogação 1px e `bin/cli.mjs` reconstrução forçada. Apenas `stats.css` dentro de `upstream/` recebeu um microajuste de interface; nenhuma versão nova do upstream foi introduzida. Hash da árvore e verificação em [PUBLISHING.md](./PUBLISHING_pt.md). Em 23.12 o número da versão foi sincronizado com v0.99.0 do upstream, mas nenhum arquivo novo do upstream foi sincronizado de forma controlada em `upstream/`; todas as alterações ficam nas camadas locais: WorkBuddy Code passa a ser o nome público (pastas, processos, variáveis de ambiente e caminhos de log permanecem compatíveis), e `bin/collect.mjs` adiciona um número sequencial aos nomes temporários de `writeAtomic` e deduplica os destinos de detalhe, eliminando a interrupção concorrente do snapshot.


## Licença e obrigações de atribuição

A Apache License 2.0 permite modificação e redistribuição, mas impõe alguns requisitos rígidos a obras derivadas:

| Cláusula | Requisito | Como este repositório cumpre |
| --- | --- | --- |
| 4(a) | Distribuir cópia da licença com a obra | `LICENSE` na raiz e `upstream/LICENSE` |
| 4(b) | Arquivos modificados devem ter aviso proeminente das alterações | [NOTICE_pt.md](../NOTICE_pt.md) lista item a item as alterações da camada de adaptação |
| 4(c) | Preservar no código-fonte avisos de direitos autorais, patente, marca e atribuição | `upstream/` preservado integralmente |
| 4(d) | Se o upstream contém NOTICE, obras derivadas devem manter o aviso de atribuição | [NOTICE_pt.md](../NOTICE_pt.md) parafraseia e mantém a atribuição e o endereço do projeto upstream |
| 6 | Não usar a licença para sugerir endosso do upstream | Expressão uniforme: "versão portada do projeto dsh-context" |
| 7 / 8 | Fornecido "no estado em que se encontra", sem garantia e com responsabilidade limitada | Ambos os textos integrais das licenças foram incluídos |

Item preservado adicionalmente: a imagem da baleia-garota do upstream é mantida junto com a obra upstream Apache-2.0 e não é apresentada como marca ou criação original deste projeto. A decisão correspondente está registrada em [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).

## Atualização do upstream

As transformações em tempo de construção dependem de correspondência por string ou expressão regular no código-fonte upstream. Mudanças estruturais após uma atualização podem fazer com que uma regra deixe de acertar — por exemplo, texto não substituído, critério de estatística revertido ou paginador desaparecido. `vite.config.mjs` agora conta os acertos de cada transformação e, ao final do build, compara com a lista obrigatória: acerto zero gera erro imediato; as estatísticas completas são impressas no fim da saída do build e devem ser consultadas primeiro ao atualizar.

Recomendações antes de atualizar:

1. Primeiro faça backup do hash da árvore atual de `upstream/`.
2. Execute `npm run build` uma vez, confirmando que não há zero nas estatísticas de acerto e que o build não reportou erro `[transform-audit]`; novas reescritas devem ser acrescentadas à lista obrigatória.
3. Após o build, compare página a página Context, Fleet, insights, página de configurações e os cinco paginadores, confirmando paginador colado na base e rolagem interna da lista.
4. Confirme que as cinco origens de diretórios-raiz de sessão e a memória de diretórios-raiz históricos não sofreram regressão com a atualização.
5. Atualize [NOTICE_pt.md](../NOTICE_pt.md), [DIFFERENCES_pt.md](./DIFFERENCES_pt.md) e o registro de hash antes de publicar o pacote portátil.

Não edite diretamente o código-fonte em `upstream/` para adaptar ao host; todas as alterações devem ficar na camada de host, nos shims ou nas transformações em tempo de construção.
