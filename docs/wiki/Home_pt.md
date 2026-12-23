# Wiki do Painel de Contexto
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

O Painel de Contexto é um painel de contexto local para WorkBuddy / WorkBuddy Code no Windows, uma portabilidade do projeto dsh-context de bowenliang123. O nome público é "Painel de Contexto", e a interface exibe as traduções correspondentes em oito idiomas: chinês simplificado, inglês, japonês, espanhol, francês, alemão, russo e português. O codinome bdy-context é um identificador técnico, mantido em inglês em qualquer idioma, usado como nome da habilidade, nome do diretório e nome do comando. A versão atual é v0.99.0, sincronizada com os lançamentos do upstream dsh-context; este projeto não é uma versão oficial do dsh-context e não representa endosso do upstream.

## Acessos rápidos

| Acesso | Endereço |
| --- | --- |
| Site oficial | https://cub3d-editor.cn/bdy-context/ |
| Repositório | https://github.com/yushichadao/bdy-context |
| Download do pacote portátil | https://github.com/yushichadao/bdy-context/releases/latest |
| Segurança e privacidade | https://github.com/yushichadao/bdy-context/security |

## Navegação da Wiki

- [Início rápido](https://github.com/yushichadao/bdy-context/wiki/Quick-Start): download, instalação, abertura do painel, parada e manutenção ativa.
- [Capacidades do painel](https://github.com/yushichadao/bdy-context/wiki/Features): seis tipos de cartões, alternância de host, tratamento de sessões e sub-Agents.
- [Créditos e Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens): as duas bases de estimativa local e uso real, origem do saldo e chave de desativação.
- [Perguntas frequentes](https://github.com/yushichadao/bdy-context/wiki/FAQ): escopo de suporte, limites de dados, número da versão, atualizações e solução de problemas.
- [Segurança e privacidade](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy): escopo de leitura, implementações sensíveis e canal de relatórios de vulnerabilidade.
- [Desenvolvimento e publicação](https://github.com/yushichadao/bdy-context/wiki/Development): build a partir do código-fonte, restrições do transform, releases e limites em relação ao upstream.
- [Links relacionados](https://github.com/yushichadao/bdy-context/wiki/Links): site oficial, repositório, releases, projeto upstream e licença.

## O que ele faz

Ele converte as sessões JSONL geradas localmente pelas duas ferramentas em um painel legível, respondendo a três perguntas: o que o Agent está carregando, de onde vem esse conteúdo e como ele está sendo usado. A análise, as estatísticas e a exibição acontecem todas no local; a única requisição de saída é a leitura do saldo da própria conta conectada.
- Em 23.12 a versão foi sincronizada com v0.99.0 do upstream e WorkBuddy Code passou a ser o nome público; números sequenciais nos nomes temporários de `writeAtomic` eliminaram a corrida rename ENOENT nas gravações concorrentes de detalhes. As chaves técnicas fixas (pastas, processos, variáveis de ambiente e caminhos de log) permanecem compatíveis.

## Escopo de suporte

Apenas WorkBuddy / WorkBuddy Code na área de trabalho do Windows. Não há suporte para macOS, Linux nem para implantação puramente em navegador; a implantação web também não tem a capacidade de abrir arquivos com programas do sistema local.
