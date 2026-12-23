# Início rápido
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Download

O pacote portátil não precisa de instalação: a máquina de destino não precisa instalar Node, Python, npm ou node_modules separadamente. Ele inclui Node 22 e Python 3.14 enxuto, não lê o PATH do sistema e não grava no registro.

Baixe `bdy-context-v0.99.0.zip` em https://github.com/yushichadao/bdy-context/releases/latest e extraia em qualquer diretório. Dentro do pacote, `app/data/` contém apenas dados fictícios vazios, sem o conteúdo de sessão de ninguém.

## Abrir o painel

Duas formas:

1. Coloque o diretório na pasta `skills` do WorkBuddy / WorkBuddy Code e diga algo como "abrir o painel de contexto". A IA executa conforme `SKILL.md`.
2. No Windows, dê dois cliques em `打开看板.bat`.

Comando equivalente; `SKILL_DIR` é o diretório raiz da habilidade:

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` primeiro coleta os dados quando não há snapshot local, depois inicia o serviço em segundo plano e abre o navegador; se já houver snapshot, ele é reutilizado diretamente, e durante a execução do serviço a atualização é incremental conforme as mudanças no transcript. Se a porta estiver ocupada, outra livre é escolhida automaticamente.

## Parada e manutenção ativa

- `stop`: para apenas o serviço atual, preservando a tarefa agendada.
- `keepalive off`: exclui a tarefa agendada do Windows e para o serviço.
- A manutenção ativa depende das permissões do usuário atual; ela falha se a política da empresa desabilitar `schtasks.exe` ou `wscript.exe`, se o serviço do Agendador de Tarefas estiver desativado ou se o usuário não estiver conectado.

Para a lista completa de comandos e a solução de problemas, consulte `docs/OPERATIONS.md` no repositório.

Voltar para a [página inicial da Wiki](Home).
