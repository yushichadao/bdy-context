# Segurança e privacidade
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Escopo de leitura

O Painel de Contexto é um painel local; a análise e a exibição acontecem no local. Ele lê apenas três tipos de dados:

1. Arquivos de sessão JSONL gerados localmente pelo WorkBuddy / WorkBuddy Code, somente leitura, sem modificar o conteúdo original.
2. O consumo de créditos da tabela `session_usage` em `~/.workbuddy/workbuddy.db`, aberto somente para leitura.
3. O saldo da própria conta conectada na interface oficial de créditos de workbuddy.cn, consultado somente para leitura.

O conteúdo das sessões, caminhos de arquivos, registros de comandos, Cookies e Tokens não são enviados a servidores externos nem gravados fora do projeto. A única requisição de saída é o item 3.

## Implementações sensíveis

O caminho automático da consulta de saldo lê o token da conta já conectada no local ou o Cookie do domínio workbuddy.cn, apenas para esta consulta, sem gravar em disco, registrar em log ou enviar para fora. Definir `WORKBUDDY_NO_AUTO_CREDENTIALS=1` desativa o caminho automático.

O serviço local escuta apenas endereços de loopback e não está aberto à rede externa. O ponto de abertura de arquivos do sistema processa apenas caminhos locais clicados pelo usuário, sem enviar o conteúdo do caminho a nenhum servidor.

## Medidas de endurecimento

- Ao não usar o painel, execute `node bin/cli.mjs stop`.
- Para desativar completamente a verificação residente, execute `node bin/cli.mjs keepalive off`.
- Antes de compartilhar o diretório, confirme que não há dados reais de sessão em `app/data/`.
- Ao compilar a partir do código-fonte, verifique se o hash da árvore `upstream/` não foi alterado; o valor de referência está em `docs/PUBLISHING.md` no repositório.

## Como relatar problemas de segurança

Prefira o relato privado em https://github.com/yushichadao/bdy-context/security/advisories/new. Issues públicas são apenas para questões não sensíveis; não cole Tokens reais, Cookies, conteúdo de sessão ou caminhos locais.

Voltar para a [página inicial da Wiki](Home).
