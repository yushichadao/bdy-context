# Guia de contribuição

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Issues, correções de documentação e melhorias de código são bem-vindos. Ao participar deste projeto, você concorda que suas contribuições sejam fornecidas sob a Apache License 2.0. Antes de enviar, leia os limites de conformidade em [COMPLIANCE_pt.md](./COMPLIANCE_pt.md) e as verificações de lançamento em [PUBLISHING_pt.md](./docs/PUBLISHING_pt.md).

## Linhas vermelhas de desenvolvimento

- Não edite diretamente nenhum arquivo em `upstream/`. O snapshot upstream é preservado integralmente conforme Apache-2.0 e faz parte das obrigações de atribuição e licenciamento. Para alterar o comportamento ou os textos da interface, use as transformações em tempo de construção de `vite.config.mjs`, os substitutos em `shims/` ou a camada de adaptação do host em `app/`, atualizando também [DIFFERENCES_pt.md](./docs/DIFFERENCES_pt.md).
- Não altere a licença upstream nem as atribuições em [NOTICE_pt.md](./NOTICE_pt.md), e não apresente a obra upstream de bowenliang123 como criação original deste projeto.
- Antes de adicionar acesso a dados, verifique as linhas vermelhas negativas em [COMPLIANCE_pt.md](./COMPLIANCE_pt.md): não acessar dados de terceiros, não burlar licenças, não exportar dados privados e não incluir backdoors ou telemetria.
- Antes de portar plug-ins de terceiros, passe pela lista de veto absoluto do documento de conformidade, preservando a licença e a atribuição originais. Licenças fortemente contagiosas exigem avaliação e isolamento separados.
- Redija os textos de acordo com a identidade real do WorkBuddy / WorkBuddy Code, sem usar termos superlativos de publicidade e sem repetir alegações distorcidas do upstream.
- Não execute a coleta dentro de sessões de IA. A coleta é responsabilidade da CLI e do guardião, evitando anexar o processamento local de sessões à árvore de processos da sessão.

## Desenvolvimento local

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` é o runtime Node 22 incluído no pacote; durante o desenvolvimento, também é possível usar o Node 22 ou superior do sistema. A operação diária do pacote portátil não requer `node_modules`; os produtos de build em `dist/web/assets/` não entram no controle de versão e são gerados pelo build e incluídos no pacote ao publicar um Release.

As alterações relacionadas aos diretórios-raiz de sessões ficam concentradas em `bin/lib/transcript.mjs`: o diretório de configuração do produto, o workspace configurado, o cwd do banco de sessões, a memória histórica local e a configuração explícita do usuário compartilham um único conjunto de normalização e deduplicação, com exportação síncrona para o watcher e assíncrona para a coleta. Não divida essa lógica em vários arquivos.

## Verificações antes de enviar

- [ ] Nenhum arquivo em `upstream/` foi alterado, exceto os arquivos de exceção de portação controlada, e o hash da árvore em [PUBLISHING_pt.md](./docs/PUBLISHING_pt.md) ainda corresponde (atualmente 217 arquivos).
- [ ] Transformações em tempo de construção adicionadas ou modificadas têm comentários claros sobre sua finalidade e falham de forma explícita, e não silenciosa, quando a estrutura upstream muda.
- [ ] O número da versão é alterado apenas em `version` de `package.json`; o selo da interface, a documentação e os Releases derivam dele, sem números de versão escritos manualmente no texto.
- [ ] Nenhuma sessão real, detalhe de créditos, Cookie, Token, arquivo tmp ou `node_modules` foi adicionado ao controle de versão.
- [ ] Alterações que afetam o comportamento visível ao usuário atualizam o README, os textos das três entradas SKILL e os docs; as informações de exibição do plug-in no frontmatter não são alteradas.
- [ ] Alterações que envolvem segurança ou limites de dados atualizam [SECURITY_pt.md](./SECURITY_pt.md) e [COMPLIANCE_pt.md](./COMPLIANCE_pt.md).
- [ ] Alterações no front-end foram reconstruídas e o bundle referenciado por `dist/web/index.html` está presente no pacote portátil.
- [ ] Todos os links relativos na documentação são válidos e todas as menções a entradas antigas, alturas de lista antigas e limites de lançamento antigos foram removidas.

## Divisão de responsabilidades dos documentos

| Documento | O que escrever |
| --- | --- |
| [README_pt.md](./README_pt.md) | Apresentação e navegação, sem repetir detalhes de operação |
| [PROJECT_pt.md](./docs/PROJECT_pt.md) | Visão geral da proposta, identidade, capacidades, limites e licenciamento |
| [OPERATIONS_pt.md](./docs/OPERATIONS_pt.md) | Fonte autoritativa única de inicialização, manutenção ativa, parada, solução de problemas, coleta, credenciais e abertura pelo sistema |
| [DIFFERENCES_pt.md](./docs/DIFFERENCES_pt.md) | Diferenças item a item em relação à versão original |
| [EDGE-CASES_pt.md](./docs/EDGE-CASES_pt.md) | Quadro geral de casos limítrofes e itens não garantidos |
| [UPSTREAM_pt.md](./docs/UPSTREAM_pt.md) | Identidade do upstream, obrigações de licença e fluxo de atualização |
| [PUBLISHING_pt.md](./docs/PUBLISHING_pt.md) | Fonte autoritativa única da lista de lançamento, hash da árvore e limites do repositório |
| [SECURITY_pt.md](./SECURITY_pt.md) / [COMPLIANCE_pt.md](./COMPLIANCE_pt.md) | Linhas vermelhas de segurança, privacidade e conformidade |
