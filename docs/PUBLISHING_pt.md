# Preparação do lançamento no GitHub

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento é a única lista de verificação antes do lançamento e a fonte autoritativa do hash da árvore de `upstream/` — outros documentos que mencionam esse valor apontam para cá, evitando números inconsistentes em vários locais. Endereço do repositório: https://github.com/yushichadao/bdy-context; licença Apache-2.0. A identidade e as obrigações de atribuição do upstream estão em [UPSTREAM_pt.md](./UPSTREAM_pt.md), e as linhas vermelhas de conformidade em [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).


## Estado atual

| Item | Estado |
| --- | --- |
| Git | Repositório local inicializado, com histórico contínuo de commits; remoto origin / https://github.com/yushichadao/bdy-context.git |
| Branch | Uso local de main; no lançamento, `git push -u origin main` |
| Versão | Única fonte: `version` em `package.json`; selo da interface e documentação derivam dele, sem números fixos no texto |
| Escopo de suporte | Windows + WorkBuddy / WorkBuddy Code, sem alegação de multiplataforma |
| Dados de sessão | `app/data/` rastreia apenas o shell vazio `sessions.js`, sem live-index, credits ou details |
| Produtos de build | `dist/web/assets/` não entra no repositório e é gerado por `npm run build`; o Release portátil deve incluir o bundle atual |
| Runtimes internos | `bin/runtime/node.exe` e `NODE-LICENSE`, além do runtime Python reduzido em `bin/runtime/python/`, são rastreados no repositório e também fornecidos no Release |
| Snapshot upstream | 217 arquivos de código-fonte (incluindo os arquivos de interação da linha do tempo com atualização controlada), mais `LICENSE`; hash da árvore abaixo |
| Manutenção ativa | Implementada por tarefa agendada do Windows, código concluído; registro real depende de permissões do usuário, sem garantia de permanência absoluta em qualquer computador |

O hash da árvore `upstream/` deste repositório é calculado como "caminho relativo + conteúdo do arquivo": `b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`. Este snapshot é constituído pelo código-fonte do projeto dsh-context, com arquivos de interação da linha do tempo vindos de atualizações controladas posteriores (veja EDGE-CASES_pt.md), portanto não é byte a byte idêntico a nenhuma tag upstream única; os três diretórios de instalação e o pacote portátil devem ser coerentes entre si. Comando de verificação:

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

A saída esperada é `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`.

A versão do projeto continua v0.99.0 e o pacote de skill é 0.99.0. A Release v0.99.0 agora traz dois anexos: o pacote portátil `bdy-context-v0.99.0.zip` (SHA-256 `08324adeb25ac04ae7f85b100771e6351714c782fffd72117d1c6f011cecfe58`) e o pacote de skill `bdy-context-skill-bootstrap-v0.99.0.zip` (SHA-256 `fcb769ca78588ba9e9839dcec06175934deea8f0eafd5cb6e789c513cdac3ca6`). Ambos os downloads aparecem nas duas páginas de destino, nos oito README e no corpo da Release; o hash esperado do instalador está sincronizado com o novo pacote portátil. As alterações substanciais de 12.5 dentro do pacote estão em `bin/lib/transcript.mjs` (base de créditos, última mensagem), `bin/lib/update-check.mjs` (dupla fonte), `bin/lib/autostart.mjs` (codificação VBS), `bin/lib/browser-cookie.mjs` (janela oculta), `bin/lib/live-credits.py` (nomes de processo), `upstream/client/styles/stats.css` (interrogação 1px) e `bin/cli.mjs` (`--full` reconstrução forçada). No mesmo dia também foram corrigidos o mapeamento pai-filho, responsáveis e estados das tarefas da equipe, o carregamento falso com filtro vazio, os títulos de sessão filha, a marca residual e os botões duplicados, e os cartões foram ajustados ao conteúdo. Em 23.12 a versão foi sincronizada com v0.99.0 do upstream, WorkBuddy Code passou a ser o nome público e writeAtomic recebeu um número sequencial nos nomes temporários para eliminar a corrida de rename; os dois pacotes são 0.99.0, com hashes sincronizados nas páginas e no instalador.


## Limites entre repositório e Release

O repositório público deve ser pequeno, limpo e reconstruível, mas incluir os runtimes necessários para o funcionamento sem instalação:

- Rastrear código-fonte, snapshot `upstream/`, `shims/`, `app/`, `bin/`, `adapters/`, `docs/`, `dist/web/index.html` e logotipo estático.
- Rastrear `bin/runtime/node.exe` e `bin/runtime/NODE-LICENSE`, bem como o runtime Python reduzido em `bin/runtime/python/` (`python.exe`, DLLs principais, fechamento da biblioteca padrão, extensão pywin32, `python314._pth`, licenças), permitindo execução direta após baixar o código-fonte, sem instalar Node ou Python separadamente.
- Rastrear cinco scripts em lote do Windows: `打开看板.bat`, `停止看板.bat`, `开启保活.bat`, `关闭保活.bat`, `安装技能.bat`.
- Não rastrear `node_modules/`.
- Não rastrear `app/data/live-index.json`, `base-index.json`, `sessions.json`, `credits.json`, `details/` nem `*.tmp-*`.
- Não rastrear `.bdy-server.json`, `.bdy-guard.pid`, `.bdy-guard.log`, `.bdy-stopped`, `.bdy-roots.json`, `session-roots.txt`, `bin/keepalive.vbs`.
- Não rastrear `dist/web/assets/`, mas manter `dist/web/index.html` e o logotipo estático.

O pacote Release portátil inclui adicionalmente, sobre o conteúdo do repositório:

- `dist/web/assets/` pré-construído, mantendo apenas o JS/CSS principal e o pacote de idioma Shiki referenciados atualmente por `index.html`, sem resíduos de bundles de builds anteriores.
- `app/data/` com dados fictícios vazios, sem snapshots reais de sessões ou créditos de ninguém.

Para reconstruir o front-end a partir do código-fonte:

```bash
npm install
npm run build
```

O build grava apenas em `dist/web/` e não modifica `upstream/`. Alterações no código-fonte do front-end só têm efeito no pacote portátil após uma nova construção.

## Verificações antes do lançamento

### Licença e atribuição

- [ ] `LICENSE` na raiz contém o texto integral Apache-2.0, com linhas de direitos autorais `Copyright 2025 bowenliang123 (dsh-context)` e `Copyright 2026 yushichadao (bdy-context)`.
- [ ] `upstream/LICENSE` permanece integral, contendo `Copyright 2025 bowenliang123`.
- [ ] [NOTICE_pt.md](../NOTICE_pt.md) lista a atribuição ao upstream e as alterações da camada de adaptação.
- [ ] Cartão de informações do plug-in e página de configurações ainda exibem a atribuição ao autor original e o link do repositório upstream; campos de exibição no frontmatter não foram alterados.
- [ ] Textos uniformemente escritos como "versão portada do projeto dsh-context", sem alegar autorização ou endosso oficial.
- [ ] Sem termos superlativos de publicidade e sem usar materiais artísticos do buddy da Tencent sem autorização.

### Versão e produtos

- [ ] Versão atualizada apenas em `version` de `package.json`, com frontmatter de `SKILL.md` e selo da interface coerentes; textos da documentação não fixam versões específicas e permanecem sincronizados com os lançamentos upstream.
- [ ] JS/CSS referenciados por `dist/web/index.html` existem no pacote portátil, e os pacotes de idioma Shiki importados dinamicamente pelo bundle principal também estão completos.
- [ ] `dist/web/assets/` do pacote portátil contém apenas produtos atuais: `index-*.js` / `index-*.css` antigos fora da lista foram removidos.
- [ ] Estatísticas de acerto das transformações em `npm run build` são todas não nulas, lista obrigatória completa e build sem erros.
- [ ] `bin/cli.mjs status` retorna apenas leitura, com mtime do arquivo de índice inalterado; comandos desconhecidos geram erro e saída sem disparar coleta.
- [ ] `bin/runtime/node.exe` e `bin/runtime/python/python.exe` estão no pacote, e o segundo consegue importar `win32api` e `ssl` e executar `live-credits.py` com saída UTF-8 em um ambiente com PATH, PYTHONHOME e PYTHONPATH limpos.
- [ ] Hash da árvore upstream corresponde ao deste documento.
- [ ] `git status --short` não mostra dados de sessão, Token, Cookie, arquivos tmp, `node_modules` nem configuração de diretórios locais.

### Privacidade e limites

- [ ] Nenhum conteúdo de sessão real, detalhe de créditos, Cookie, Token ou banco de dados do navegador está incluído.
- [ ] [SECURITY_pt.md](../SECURITY_pt.md) e [COMPLIANCE_pt.md](../COMPLIANCE_pt.md) descrevem com honestidade as duas rotas automáticas de credenciais e as chaves de desativação.
- [ ] README deixa claro que os dados são processados apenas no computador local e que a única solicitação de saída é a consulta de saldo somente para leitura.
- [ ] Falhas no registro da tarefa agendada imprimem o motivo, sem alegar falsamente que está ativa e sem prometer permanência absoluta em qualquer computador.

### Consistência da documentação

- [ ] Menções a entradas antigas, alturas de lista antigas, limites de lançamento antigos e afirmações como "a UI upstream não foi alterada" foram removidas.
- [ ] Documentação deixa claro que há suporte apenas para Windows + WorkBuddy / WorkBuddy Code.
- [ ] Documentação deixa claro que a primeira execução precisa coletar dados locais.
- [ ] Todos os links relativos nos dez documentos são válidos.

## Etapas de envio

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

Ao criar o Release, compacte o diretório portátil em zip e faça o upload, com notas de lançamento esclarecendo:

- Este projeto é Apache-2.0, o projeto upstream dsh-context é Apache-2.0, autor bowenliang123.
- Dados processados apenas no computador local; a única solicitação de saída é a consulta de saldo de créditos.
- A leitura automática de credenciais pode ser desativada com `WORKBUDDY_NO_AUTO_CREDENTIALS=1`.
- A primeira abertura coleta sessões locais, e o pacote de lançamento não inclui snapshots de ninguém.
- A manutenção ativa depende de permissões de registro da tarefa agendada do Windows; se falhar, o painel ainda pode ser aberto manualmente.

## Manutenção posterior

Ao atualizar o upstream, verifique primeiro as correspondências das transformações em tempo de construção conforme [UPSTREAM_pt.md](./UPSTREAM_pt.md) e depois compare os produtos página a página. Ao receber relatos de segurança ou privacidade, siga o fluxo em [SECURITY_pt.md](../SECURITY_pt.md) e antes confira as linhas vermelhas funcionais em [COMPLIANCE_pt.md](../COMPLIANCE_pt.md).
