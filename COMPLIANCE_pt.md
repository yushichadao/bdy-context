# Limites de conformidade e linhas vermelhas de modificação

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento contém as restrições de maior prioridade do projeto. Nenhum desenvolvimento de funcionalidade, acesso a dados ou portação de plug-ins de terceiros pode ultrapassar as linhas vermelhas aqui definidas. Não violar a lei é requisito tanto do resultado quanto do processo. As explicações de segurança e privacidade para usuários estão em [SECURITY_pt.md](./SECURITY_pt.md), e as convenções de contribuição em [CONTRIBUTING_pt.md](./CONTRIBUTING_pt.md).

## Linhas vermelhas funcionais

O plug-in nunca deve:

- Acessar, roubar ou transferir contas, senhas, Cookies, Tokens ou credenciais de terceiros.
- Quebrar, ativar ou contornar a autorização, pagamento, criptografia ou controle de risco de qualquer software ou plataforma.
- Acessar sem autorização dispositivos, sistemas, redes ou dados de terceiros.
- Raspar ou coletar em massa dados privados de terceiros, realizar manipulação de volumes em escala, exploração de promoções ou registro em massa.
- Enviar sessões, arquivos, credenciais ou dados privados locais a servidores externos.
- Inserir backdoors, cavalos de Troia, mineração, telemetria ou permanência oculta, disfarçar-se de componente do sistema ou induzir permissões irrelevantes.
- Modificar, corromper ou excluir arquivos do sistema do usuário ou dados de outros softwares.
- Ler dados de sites do navegador sem relação com este projeto sem informar o usuário.

## Limites atuais de dados

O bdy-context lê apenas três tipos de dados, todos somente para leitura e todos sem sair do computador local:

1. Logs de sessão locais: arquivos JSONL gerados pelo WorkBuddy / WorkBuddy Code. Os diretórios-raiz são resolvidos a partir da configuração do produto, do banco de sessões e dos registros históricos locais, sem varredura do disco inteiro.
2. Banco de consumo histórico local: tabela `session_usage` de `~/.workbuddy/workbuddy.db`, extraindo apenas o consumo de créditos.
3. Saldo de créditos: interface oficial de workbuddy.cn, consultando apenas o saldo da própria conta atualmente conectada, sem operações de escrita.

As credenciais de créditos têm duas rotas automáticas, que são implementações sensíveis das quais o usuário deve estar ciente:

- Rota do aplicativo desktop: o `bin/runtime/python/python.exe` incluído no pacote executa `bin/lib/live-credits.py`, que lê o token de acesso da conta atual da memória do processo WorkBuddy em execução no local, usado apenas para esta consulta. O token não é gravado em disco, não é registrado em logs, não é enviado externamente e não é usado para outra finalidade. O fallback para `bin/lib/live-credits.exe` ocorre apenas quando o runtime interno está ausente; essa rota alternativa não fornece identificação da conta.
- Rota do estado de login do navegador: `bin/lib/browser-cookie.mjs` lê apenas o Cookie de login do domínio workbuddy.cn no navegador local, somente para leitura, sem gravar de volta e sem corresponder a outros sites.

Essas duas rotas leem os próprios dados da conta do usuário, no computador local, já autenticada. Como contornam a interface usual de credenciais, são implementações sensíveis e, por isso, contam com chaves conservadoras:

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` desativa completamente a varredura da memória do processo e a leitura de Cookies do navegador.
- `WORKBUDDY_ACCESS_TOKEN` ou `WORKBUDDY_COOKIE` fornecem credenciais manualmente.
- `WORKBUDDY_CREDITS_JSON` fornece diretamente os detalhes dos créditos, ignorando completamente a interface.
- Se os dados não puderem ser obtidos, exibe "saldo indisponível" e nunca inventa números.

A prioridade das credenciais, a verificação de identidade e as regras de reutilização de snapshot estão em [OPERATIONS_pt.md](./docs/OPERATIONS_pt.md).

## Linhas vermelhas de modificação

- Respeitar a licença Apache-2.0 do dsh-context upstream, preservar a atribuição a bowenliang123 e o texto original da licença, e não modificar `upstream/` para evitar direitos autorais ou apagar atribuições.
- Não fazer engenharia reversa, quebrar ou descompilar software comercial, nem contornar verificações de licença.
- Não plagiar código de terceiros. A portação de plug-ins de terceiros exige examinar a licença, e licenças fortemente contagiosas devem ser avaliadas e isoladas separadamente.
- Não violar os termos de serviço da plataforma para abuso em escala, não explorar vulnerabilidades e não contornar controles de risco.
- Não adicionar comportamentos de conexão, upload, permanência ou elevação de permissão sem o conhecimento do usuário. Novo acesso a dados deve primeiro passar pelas linhas vermelhas funcionais. A manutenção ativa por tarefa agendada é registrada explicitamente em `install` e `keepalive on`, e falhas de registro devem imprimir o motivo.
- Redija os textos de acordo com a identidade real do WorkBuddy / WorkBuddy Code, sem usar termos superlativos como "melhor", "mais forte", "primeiro" ou "de primeira linha".

## Veto absoluto na portação de plug-ins de terceiros

Antes de portar futuramente plug-ins do ecossistema DeepSeek Harness, faça uma análise prévia. Se qualquer item abaixo se aplicar, não faça a portação:

- Quebrar, ativar ou contornar pagamento ou licença.
- Roubo de contas, roubo de credenciais ou coleta e exportação de Cookies.
- Raspagem não autorizada ou coleta em massa de dados de terceiros.
- Mineração, backdoors, controle remoto ou permanência oculta.
- Contornar controles de risco da plataforma, manipular volumes ou explorar promoções.
- Licença desconhecida, ou licença fortemente contagiosa que não pode ser isolada.
- Exigir que o usuário desative o software de segurança para funcionar.

Plug-ins aprovados na análise também devem atender a: dados não saem do computador local, credenciais lidas apenas da própria conta, funcionamento imediato sem ônus adicional e preservação da atribuição e da licença do autor original.

## Imagem e textos

- Preservar a imagem da baleia-garota do upstream, sem substituí-la. Ela vem do projeto upstream Apache-2.0 e é mantida junto com a atribuição e o texto da licença do autor original, sem ser apresentada como marca ou criação original deste projeto. Esta é uma decisão explícita do usuário, com o objetivo de reduzir modificações sem sentido.
- Os direitos autorais e de marca da imagem buddy da Tencent pertencem à Tencent. Sem autorização por escrito, seus materiais artísticos não podem ser copiados, reproduzidos ou distribuídos. Este projeto não usa a imagem buddy, apenas a baleia-garota original e identificações textuais.
- Cartões de informações do plug-in, página de configurações, README e textos do painel devem sempre seguir a identidade real do WorkBuddy / WorkBuddy Code, sem repetir alegações distorcidas do upstream e sem usar termos superlativos de publicidade. Os campos `name`, `display_name`, `description`, `description_zh` e `description_en` no frontmatter do plug-in não são alterados em modificações comuns.

## Conclusão atual

O próprio bdy-context não ultrapassa as linhas vermelhas funcionais: não acessa dados de terceiros, não quebra licenças, não contorna pagamentos, não exporta dados privados e não contém backdoors ou telemetria. Os pontos sensíveis se concentram nas duas rotas de leitura de credenciais, com os limites descritos acima e chaves conservadoras que permitem desativá-las com um único comando. O processo de modificação respeita as linhas vermelhas acima e preserva a atribuição ao upstream e a licença Apache-2.0.
