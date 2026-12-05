# Sobre o projeto

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento apresenta a proposta, a identidade, as capacidades essenciais, os limites e a visão geral do licenciamento do bdy-context. O mecanismo de funcionamento está em [OPERATIONS_pt.md](./OPERATIONS_pt.md), as diferenças em relação à versão original em [DIFFERENCES_pt.md](./DIFFERENCES_pt.md), as informações do upstream em [UPSTREAM_pt.md](./UPSTREAM_pt.md) e os limites de conformidade em [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).


## 2026-12-05 Atualização de estado

O posicionamento, os limites de capacidade e a atribuição de licença descritos aqui não mudam. As alterações de 12.5 apenas corrigem implementações dentro de capacidades existentes: os créditos do CodeBuddy somam todo `rawUsage.credit` com `original_credit` da cota gratuita registrado como 0, simétrico com a leitura direta de `session_usage.credit_json` do WorkBuddy; a verificação de atualizações adiciona uma fonte própria; os cinco `.bat` exigem administrador e o script de keepalive usa UTF-16LE. A versão continua 0.90.1 e o pacote de skill é 0.90.5. Ver [DIFFERENCES.md](./DIFFERENCES_pt.md) e [EDGE-CASES.md](./EDGE-CASES_pt.md).

## Identidade

| Item | Conteúdo |
| --- | --- |
| Nome público do produto | Painel de Contexto; a interface exibe as traduções correspondentes em oito idiomas |
| Codinome | bdy-context, mantido em inglês em todos os idiomas, usado como nome da habilidade, do diretório e dos comandos |
| Versão | Segue `package.json`, sincronizada com os lançamentos do dsh-context upstream |
| Mantenedor | yushichadao |
| Repositório | https://github.com/yushichadao/bdy-context |
| Licença | Apache License 2.0, Copyright 2026 yushichadao |
| Upstream | Projeto dsh-context de bowenliang123, Apache-2.0 |
| Escopo de suporte | WorkBuddy / CodeBuddy em desktop Windows |

Este projeto é um painel de contexto local que funciona de forma independente e lê diretamente os arquivos de sessão gerados pelo WorkBuddy / CodeBuddy no computador. O pacote portátil inclui os componentes de execução necessários e pode ser aberto logo após a extração, sem exigir a instalação separada de um ambiente de desenvolvimento.

A interface vem do projeto de código aberto dsh-context; a origem e a atribuição estão em [UPSTREAM_pt.md](./UPSTREAM_pt.md).

## Capacidades essenciais

Insights de contexto: estatísticas, gráfico de anel de Token, barra empilhada do contexto atual, tendências, navegador, eventos, atividade de arquivos, execução de comandos, formação e insights.

Adaptação de dados: por padrão, coleta as sessões dos últimos 365 dias, no máximo 600. As solicitações de sub-Agents são incorporadas à sessão pai, e a visão de formação preserva todas as mensagens. Os diretórios-raiz da varredura seguem a configuração do produto e o banco de sessões, sem depender de IA para adivinhar diretórios e sem varredura do disco inteiro.

Critério de créditos: o consumo histórico é atribuído a cada solicitação a partir de registros no banco de dados local; o saldo é obtido pela interface oficial somente para leitura e passa por verificação de mesma pessoa em relação ao consumo local, vinculado à conta e não ao ID da máquina; se não puder ser obtido, exibe indisponível e nunca inventa números.

Localidade: sessões, arquivos, comandos e credenciais são processados apenas no computador local, sem exportação. A única solicitação de saída é a consulta de saldo.

Portátil sem instalação: o pacote Release inclui runtimes Node 22 e Python 3.14 reduzido, coletor, assistente de créditos e painel pré-construído; o repositório de código-fonte permite reconstruir o front-end com npm.

Operação: `open` coleta, inicia o serviço e abre o navegador com um único comando; `stop` para o serviço; `keepalive` gerencia a manutenção ativa por tarefa agendada do Windows. Comandos e solução de problemas estão em [OPERATIONS_pt.md](./OPERATIONS_pt.md).

## Limites de uso

O painel é adequado para WorkBuddy / CodeBuddy em desktop Windows. A primeira abertura requer a leitura das sessões locais; a consulta de saldo vem desativada por padrão e só acessa a interface oficial somente para leitura após ser ativada. A manutenção ativa por tarefa agendada depende das permissões do usuário atual; se o registro falhar, a interface exibe um aviso.

Mais casos limítrofes e suas causas estão em [EDGE-CASES_pt.md](./EDGE-CASES_pt.md).

## Diretórios

| Caminho | Função |
| --- | --- |
| `upstream/` | Snapshot do código-fonte do projeto dsh-context, preservado integralmente, sem edição direta; hash da árvore em [PUBLISHING_pt.md](./PUBLISHING_pt.md) |
| `shims/` | Substitutos mínimos das dependências privadas do upstream e mapeamento de formatos de dados |
| `app/` | Shell do host, injeção de dados, respostas de API dentro da página e variáveis de design |
| `adapters/` | Habilidades e comandos nativos de WorkBuddy / CodeBuddy; `install` copia SKILL.md e os arquivos de comando daqui |
| `commands/` | Fonte dos modelos de comando, com conteúdo diferente de `adapters/codebuddy/commands/`; a instalação real segue o que está em adapters |
| `bin/` | Coletor, CLI, guardião, abertura pelo sistema; `bin/runtime/` contém os runtimes Node e Python internos |
| `dist/web/` | Entrada estática; o bundle é gerado pelo build e fornecido no Release |
| `public/` | Recursos estáticos do logotipo |
| `docs/` | Documentação do projeto, diferenças, limites, operação, upstream e lançamento |
| `landing.html` | Página de apresentação independente, contida em um único arquivo |
| `*.bat` | Abertura, parada, manutenção ativa e instalação com um clique no Windows |
| `session-roots.example.txt` | Exemplo de configuração explícita de diretórios de sessão |
| `LICENSE` / `NOTICE.md` | Licença deste projeto, atribuição ao upstream e nota de alterações |

## Licença e componentes de terceiros

- Este projeto: Apache License 2.0, texto integral em `LICENSE` na raiz.
- dsh-context upstream: Apache License 2.0, Copyright 2025 bowenliang123, texto integral em `upstream/LICENSE`. Atribuição e nota de alterações em [NOTICE_pt.md](../NOTICE_pt.md).
- Runtime Node.js 22: `bin/runtime/node.exe` fornecido com o repositório e o Release; licença em `bin/runtime/NODE-LICENSE`.
- Runtime Python 3.14 reduzido: `bin/runtime/python/` fornecido com o repositório e o Release, contendo apenas a biblioteca padrão e a extensão pywin32 usadas pelo assistente de créditos; licenças em `LICENSE.txt` e `site-packages/win32/License.txt` nesse diretório.
- Dependências de build: React, Vite, Tailwind CSS, Shiki etc. são necessárias apenas ao modificar o front-end e reconstruí-lo; `node_modules` não é distribuído com o pacote portátil.
- Recursos de ícones: as marcas WorkBuddy / CodeBuddy / Tencent Cloud são materiais para exibição local; a baleia-garota do upstream é preservada com a obra upstream e não é considerada marca própria deste projeto. Restrições de imagem e textos em [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).
