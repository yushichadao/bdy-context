# Registro de atualizações
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Organizado por data, do mais recente ao mais antigo. Cada data tem uma tabela, com as células de tipo agrupadas e as ações listadas linha por linha em seguida. Os tipos são agrupados em seis categorias: Adicionado (inclui novas capacidades e produtos entregues), Removido, Otimizado (inclui melhorias, refatoração e localização), Corrigido, Segurança (inclui limites de conformidade) e Documentação. Migrações de repositório, renomes, forks, backups e reconstrução de configurações do repositório não são incluídos; reembalagens repetidas, ajustes visuais, configurações de ambiente e scripts temporários também não. As capacidades atuais estão em [README](../README_pt.md), as diferenças de design em relação ao upstream em [DIFFERENCES](./DIFFERENCES_pt.md), e os limites e restrições conhecidos em [EDGE-CASES](./EDGE-CASES_pt.md).


## 2026-12-23

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Otimização</td><td>Sincronizar a versão do projeto com v0.99.0 do upstream e o pacote de skill com 0.99.0; usar WorkBuddy Code como nome público mantendo compatíveis as chaves técnicas fixas (pastas, processos, variáveis de ambiente e caminhos de log)</td><td>Alinha-se à marca do cliente upstream 5.1.0 sem afetar sessões nem caminhos de coleta existentes</td></tr>
<tr><td>Atualizar a interface em oito idiomas, documentação, páginas de download, Wiki e notas de versão, e regenerar os hashes dos dois pacotes</td><td>As duas entradas de download e as somas do instalador ficam consistentes</td></tr>
<tr><td>Corrigido</td><td>Adicionar um número sequencial aos nomes temporários de writeAtomic para que gravações concorrentes não compartilhem o mesmo arquivo temporário</td><td>Elimina a corrida rename ENOENT em itens de detalhe duplicados e evita que o snapshot principal seja interrompido</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Otimizado</td><td>Tornar o limite de contexto do WorkBuddy Code adaptável ao modelo real de cada sessão: ler os tamanhos de janela dos logs do IDE e agregar o uso nativo mais recente por sessão</td><td>Paridade de capacidade com o WorkBuddy; o limite acompanha o modelo da sessão</td></tr>
<tr><td>Reconstruir os pacotes corrigidos 0.90.1 com hashes sincronizados e avançar o código do skill para 0.90.6</td><td>A versão do projeto permanece 0.90.1 como no upstream, enquanto a versão interna do skill corresponde à entrega</td></tr>
<tr><td rowspan="14">Corrigido</td><td>Restaurar a inicialização do estado de settings do upstream e eliminar o erro <code>state is not defined</code> na primeira abertura de 0.90.0/0.90.1</td><td>A página de ajustes e a interface voltam a funcionar</td></tr>
<tr><td>Ocultar a janela do processo filho de descriptografia de Cookie para que o PowerShell não apareça repetidamente</td><td>Atualizações em segundo plano e reinícios do guardião não incomodam mais a área de trabalho</td></tr>
<tr><td>Ler apenas o registro de uso nativo mais recente de cada sessão para não confundir texto antigo incorporado com o valor atual</td><td>O uso de contexto exibido corresponde ao texto original do WorkBuddy Code</td></tr>
<tr><td>Incluir o processo desktop WorkBuddy renomeado (<code>WorkBuddy-app.exe</code>) e os nomes antigos de WorkBuddy e CodeBuddy CN na varredura de credenciais</td><td>Os créditos voltam a vir da API real em vez de mostrar apenas o consumo local</td></tr>
<tr><td>Tentar a API do GitHub mais uma vez e recorrer à página releases/latest antes de relatar falha de conexão por um timeout passageiro</td><td>Interrupções breves de rede não geram mais erro falso de conexão; os estados reais de off-line e «não publicado» continuam corretos</td></tr>
<tr><td>Adicionar a fonte de atualização do servidor próprio: ler primeiro a versão na página oficial de downloads e recorrer ao GitHub se o servidor estiver inacessível</td><td>Qualquer uma das fontes detecta uma versão nova e os acessos nacionais deixam de depender do GitHub</td></tr>
<tr><td>Unificar a página de código UTF-8 e quebras CRLF nos cinco .bat para eliminar texto ilegível, detectar direitos de administrador na inicialização e solicitar elevação, com o requisito documentado</td><td>Falhas da tarefa agendada mostram motivo legível e há orientação clara quando faltam permissões</td></tr>
<tr><td>Gravar o inicializador da manutenção ativa em UTF-16LE com BOM para que o WSH não decode caminhos chineses como ANSI, evitando o erro 80070002 (node.exe não encontrado)</td><td>A tarefa agendada inicia o processo mesmo em diretórios com nomes chineses</td></tr>
<tr><td>Somar todas as chamadas de modelo de cada turno a partir de rawUsage.credit do WorkBuddy Code, em vez de apenas a maior chamada por etapa; o original_credit da cota gratuita conta como 0, como no detalhe oficial</td><td>Uma sessão de 21,9 M tokens passa de 36,20 para 578,15 créditos, de acordo com o detalhe oficial do WorkBuddy Code</td></tr>
<tr><td>Reconhecer também as mensagens de usuário do WorkBuddy Code escritas após a tag de fechamento system-reminder, em vez de apenas tags user_query, restaurando a prévia da última mensagem e a categorização de mensagens do usuário</td><td>Os cartões de sessão do WorkBuddy Code voltam a mostrar a última pergunta real</td></tr>
<tr><td>Associar cada spawn a uma sessão filha pelo horário da primeira requisição e usar o mesmo mapa para responsáveis, linhas pai-filho e estados</td><td>Fim de «Não atribuído», ligações falsas e 11/11 em «Em andamento»</td></tr>
<tr><td>Contar e mostrar apenas itens visíveis em painéis vazios após filtro, com espera de 8 segundos para dados pendentes</td><td>Não aparece mais «Carregando detalhes da equipe...» com contador 0/11 contraditório</td></tr>
<tr><td>Mostrar os títulos da sessão pai e filha no botão superior e adicionar o atalho «Voltar à sessão pai...»</td><td>Contexto claro e retorno com um clique</td></tr>
<tr><td>Remover as strings de marca restantes em oito idiomas, unificar «Abrir no sistema» em «Abrir sessão» e ajustar os cartões ao conteúdo</td><td>Termos bdy consistentes e sem espaço vazio</td></tr>
<tr><td>Documentação</td><td>Adicionar as correções e os dados de lançamento de 2026-12-05 e sincronizar as notas do Release e as duas páginas de destino</td><td>O registro de atualizações corresponde ao que foi realmente publicado</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td>Adicionado</td><td>Sincronização controlada com o upstream 0.90.1: o cartão Context do painel Session pode ser mostrado ou oculto, a dobra tem animação e as linhas de comando recolhidas mostram a descrição</td><td>O painel de sessão corresponde ao upstream 0.90.1 e a nova configuração original foi preservada</td></tr>
<tr><td>Otimizado</td><td>Unificar a versão 0.90.1 nos macros de build, documentação em oito idiomas e pacotes de lançamento</td><td>A versão local continua sincronizada com o upstream</td></tr>
<tr><td rowspan="2">Corrigido</td><td>Ancorar o gráfico dos últimos 7 dias no dia do host para não perder um dia quando a data do navegador está atrasada</td><td>O eixo de datas e os números coincidem em hosts remotos ou em contêineres</td></tr>
<tr><td>Impedir que as listas de atividade de arquivos e eventos de contexto da barra lateral saltem ao rolar para cima</td><td>A posição de rolagem permanece estável em painéis estreitos</td></tr>
<tr><td>Documentação</td><td>Sincronizar README, Wiki, registro de atualizações e as duas páginas de destino em oito idiomas para 0.90.1</td><td>Todas as entradas mostram a mesma versão e os mesmos links de download</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Adicionado</td><td>Sincronização controlada com o upstream 0.90.0: seção de contexto recolhível, contagem de subagentes, marcadores de marcos nas etapas e botão Delta que responde em toda a linha</td><td>O painel da sessão acompanha o upstream 0.90.0 e a adaptação do host continua mínima</td></tr>
<tr><td>Leitura dos registros nativos context-usage do WorkBuddy Code, incluindo a parcela de tokens de skills, para ocupação real e divisão em cinco categorias</td><td>As sessões do WorkBuddy Code mostram seu uso registrado e sua parcela de skills, em vez de uma estimativa por tamanho de texto</td></tr>
<tr><td>Otimizado</td><td>Versão 0.90.0 unificada nas transformações de build, documentação e pacotes de lançamento</td><td>A versão local permanece sincronizada com o upstream</td></tr>
<tr><td>Corrigido</td><td>As formulações antigas sobre o suporte a habilidades no WorkBuddy Code foram substituídas nas dicas de atualização e nos documentos de limites pela de que ambos os produtos podem atualizar a habilidade</td><td>O texto público corresponde ao suporte real dos dois produtos</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Adicionado</td><td>Sincronização controlada com o upstream 0.89.0: incorporar o componente de contexto da sessão, as séries de etapas e as métricas de vazão e acerto de cache da linha do tempo</td><td>Recursos alinhados ao upstream, mantendo as adaptações locais de créditos e textos</td></tr>
<tr><td>Unificar a versão 0.89.0 em macros de build, documentação e pacote de lançamento</td><td>Sem divergência entre a versão local e a do upstream</td></tr>
<tr><td rowspan="2">Otimizado</td><td>Aproximar a interface do original: remover o cartão de resumo de contexto exclusivo deste fork e manter apenas as adaptações de host necessárias</td><td>Interface igual à do upstream 0.89.0, sem alterações extras</td></tr>
<tr><td>Substituir a antiga página inicial do GitHub Pages pelo novo site de download e unificar os links do site oficial no campo Website do repositório, nos READMEs, na Wiki, no modelo de issue e nas notas de release para cub3d-editor.cn/bdy-context/</td><td>GitHub e o site oficial agora exibem a mesma versão, e todas as entradas levam ao mesmo site novo</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="4">Adicionado</td><td>Criar a página inicial da Wiki e inicializar <code>.wiki.git</code>, enviando 8 páginas</td><td>Home, Quick Start, Features, Credits and Tokens, FAQ, Security and Privacy, Development e Links — todas completas</td></tr>
<tr><td>Adicionar o fluxo de trabalho do CodeQL e a configuração de análise</td><td>A varredura de código passou de "Needs setup" para configurada, executando a cada push, PR e segunda-feira</td></tr>
<tr><td>Refazer o vídeo de demonstração em 1920×1080, visita guiada automática em 11 capítulos, legendas em chinês e codificação VP9</td><td>552 quadros, 46 segundos, cobrindo visão geral, Token, contexto atual, linha do tempo, navegador, eventos, arquivos e comandos, formação, insights, configurações e retorno à visão geral</td></tr>
<tr><td>Adicionar <code>LICENSE_zh.md</code>, tradução completa para chinês simplificado da Apache 2.0 com a ressalva de que a versão em inglês prevalece</td><td>Leitores chineses podem ler a licença, mas a versão inglesa continua sendo a autoritativa</td></tr>
<tr><td rowspan="3">Otimizado</td><td>Unificar os links de demonstração para apontar ao site oficial <code>#demo</code>; o texto não fixa mais números de versão</td><td>Entrada consistente; a versão é atualizada a cada lançamento</td></tr>
<tr><td>Concluir 11 documentos × 8 idiomas, totalizando 88; os arquivos mestres em chinês não têm sufixo e os idiomas estrangeiros recebem o sufixo do idioma</td><td>Todos os documentos podem alternar de idioma; código, caminhos, comandos e codinomes não são traduzidos</td></tr>
<tr><td>Traduzir notas de desenvolvimento, registro de alterações e 8 páginas Wiki para sete idiomas (70 arquivos)</td><td>Toda a documentação do repositório passa a oferecer oito idiomas</td></tr>
<tr><td>Corrigido</td><td>Arquivar 12 alertas do CodeQL conforme o contexto: 10 da biblioteca padrão integrada e 2 do código do projeto (verificação de cache SHA-1 e decodificação de caminhos de mídia local com <code>JSON.parse</code>)</td><td>Alertas abertos zerados; os motivos foram registrados no SECURITY.md, sem alterar o código-fonte para manter a identidade com a fonte original</td></tr>
<tr><td rowspan="2">Segurança</td><td>Excluir <code>bin/runtime/python/</code>, <code>upstream/</code>, <code>dist/</code> e <code>node_modules/</code> do escopo da análise</td><td>O CPython integrado e o snapshot do upstream não geram mais falsos positivos</td></tr>
<tr><td>Adicionar a linha de direitos autorais do autor original ao apêndice do <code>LICENSE</code> raiz e do <code>LICENSE_zh.md</code>, e atualizar a lista de verificação de publicação nos oito idiomas</td><td>A atribuição está completa e os arquivos de licença correspondem às verificações de publicação</td></tr>
<tr><td rowspan="2">Documentação</td><td>Adicionar este registro de atualizações e incluí-lo na navegação do README</td><td>Visitantes do GitHub podem acessá-lo pela página inicial</td></tr>
<tr><td>Acrescentar a todos os READMEs traduzidos a navegação para os novos documentos e o aviso de que a licença em inglês prevalece</td><td>A página inicial de cada idioma aponta para os novos documentos e a tradução da licença</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Adicionado</td><td>Adicionar a cadeia de notificação de atualização: o servidor verifica releases/latest, cache de 1 hora e, em caso de falha, fornece o caminho manual de atualização</td><td>O cartão de informações do plugin mostra o status de atualização, o marcador e o link são consistentes, e números de versão falsos não são mais exibidos</td></tr>
<tr><td>Adicionar a identificação de sessões arquivadas: leitura somente de sessões arquivadas, com contagem sobre todo o arquivo</td><td>6 sessões arquivadas aparecem completamente em "mostrar apenas arquivadas", e a janela de tempo padrão não as omite mais</td></tr>
<tr><td>Removido</td><td>Remover parágrafos duplicados dos dez documentos, consolidando o conteúdo repetido na fonte única</td><td>O número total de linhas dos documentos diminuiu e todos os links são resolvíveis</td></tr>
<tr><td rowspan="5">Otimizado</td><td>Portar apenas 7 arquivos de zoom da linha do tempo do upstream 0.88.0, mesclando apenas duas linhas de texto</td><td>Obtemos a capacidade de zoom sem quebrar os créditos locais e as alterações de texto</td></tr>
<tr><td>Unificar a base de versão: <code>package.json</code> como única fonte, com a macro de build e o fallback do servidor derivados dele</td><td>Os documentos passaram a usar marcadores dinâmicos, sem copiar manualmente números de versão</td></tr>
<tr><td>Ampliar o orçamento de varredura de saldo para que o parâmetro de timeout realmente funcione, priorizando tokens por conta</td><td>Falhas entre máquinas não são mais relatadas genericamente como timeout</td></tr>
<tr><td>Alterar a identidade do snapshot de id da máquina para chave da conta, reutilizando-o apenas para a mesma conta</td><td>Mesma conta em máquinas diferentes funciona; contas diferentes na mesma máquina não são misturadas</td></tr>
<tr><td>Definir o nome do produto como "Painel de Contexto" e manter o codinome <code>bdy-context</code> sem tradução nos oito idiomas</td><td>A interface mostra o nome traduzido conforme o idioma; o cartão de informações do plugin exibe "Painel de Contexto (bdy-context v…)"</td></tr>
<tr><td rowspan="4">Corrigido</td><td>Corrigir todos os 401 na obtenção de saldo entre máquinas: o <code>X-User-Id</code> do cliente real vem de <code>account.uid</code> em <code>/console/accounts</code>, não do <code>sub</code> do JWT</td><td>Primeiro resolve-se o uid da conta e depois se faz a requisição, com fallback para o JWT apenas em caso de falha; mesma conta em máquinas diferentes funciona</td></tr>
<tr><td>Corrigir a falha de atualização que zerava o saldo: snapshots inválidos não sobrescrevem mais dados válidos e <code>failureReason</code> é preservado</td><td>Em caso de falha, ainda é exibido o último snapshot local bem-sucedido, com indicação de que não é em tempo real</td></tr>
<tr><td>Corrigir o texto que sempre atribuía falhas de obtenção a "não conectado"</td><td>Alterado para "saldo da conta temporariamente indisponível", com o motivo real extraído de <code>failureReason</code></td></tr>
<tr><td>Corrigir a base do rodapé da página de Token: "estimado" é heurística local e "real" é o uso já gravado em disco nas sessões locais</td><td>Reescrito de forma uniforme nos oito idiomas, com uma asserção em tempo de build</td></tr>
<tr><td>Segurança</td><td>Atualizar Vite e esbuild para corrigir 11 alertas de dependências e reconstruir o pacote portátil</td><td>Alertas abertos de dependências zerados</td></tr>
<tr><td>Documentação</td><td>Reescrever e remover duplicações nos dez documentos, unificando a estrutura</td><td>Todos os links são resolvíveis</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="3">Adicionado</td><td>Adicionar o comando somente leitura <code>status</code>, que reporta erro e sai com parâmetros desconhecidos</td><td>Consultar serviço, porta, pid, manutenção ativa e estado do snapshot sem disparar coleta</td></tr>
<tr><td>Adicionar estatísticas de acertos do transform em tempo de build e uma lista de itens obrigatórios</td><td>Se qualquer reescrita não for encontrada, o build é abortado</td></tr>
<tr><td>Adicionar autorrecuperação por impressão digital de versão no guard</td><td>Após atualizações de código, o daemon reconstrói o serviço por conta própria, sem reinício manual na conversa</td></tr>
<tr><td>Removido</td><td>Remover a dependência da barra lateral direita do host original</td><td>Arquivos e diretórios passam a ser abertos por programas do sistema, e o texto é alterado para "abrir no sistema", sem deixar botões inválidos</td></tr>
<tr><td rowspan="5">Otimizado</td><td>Fazer o diretório de sessões seguir a própria configuração do produto e os registros do banco de sessões, lembrando localizações históricas antes de mudanças de configuração</td><td>Não é mais necessário adivinhar quais diretórios varrer</td></tr>
<tr><td>Mudar a manutenção ativa para um daemon residente do próprio projeto e uma entrada de inicialização</td><td>Após a exclusão da habilidade, o iniciador pode ser removido automaticamente</td></tr>
<tr><td>Convergir a geometria da viewport da lista e do paginador</td><td>50 itens por página, paginador fixado na parte inferior do cartão e lista com rolagem interna em uma viewport grande</td></tr>
<tr><td>Ordenar a lista do mais recente para o mais antigo, mostrar a hora real ao passar o mouse e usar a duração de atividade como base do tempo relativo</td><td>Longos intervalos de inatividade não são mais contados como tempo de execução</td></tr>
<tr><td>Formatar carimbos de data/hora conforme BCP47 para o idioma da interface</td><td>Chinês, inglês, japonês, alemão etc. seguem cada um os costumes locais; o cronômetro relativo não é afetado</td></tr>
<tr><td rowspan="6">Corrigido</td><td>Corrigir a sobreposição da camada flutuante de seleção na página de configurações pelos botões da linha seguinte</td><td>Elevar o contexto de empilhamento do ancestral, e não apenas da camada flutuante</td></tr>
<tr><td>Corrigir os comandos em segundo plano sempre em 0</td><td>Analisar <code>run_in_background</code> e propagá-lo nas camadas de coleta e projeção; os 283 comandos reais em segundo plano podem ser exibidos</td></tr>
<tr><td>Corrigir a ausência de resposta ao clicar em um arquivo</td><td>Respostas não JSON não são mais silenciosamente descartadas, exibindo um aviso claro</td></tr>
<tr><td>Corrigir a impossibilidade de abrir a janela de pastas</td><td>Remover <code>windowsHide</code> do explorer, e a pasta é exibida normalmente pelo Explorador de Arquivos</td></tr>
<tr><td>Corrigir caminhos com <code>&amp;</code>, <code>%</code> e <code>+</code> que não abriam</td><td>Parâmetros de consulta são decodificados apenas uma vez, sem truncar nomes de arquivos</td></tr>
<tr><td>Corrigir a abertura de sufixos sem associação como <code>.md</code></td><td>Detecção pelo conteúdo: texto simples vai para o Bloco de Notas, e diretórios e binários vão para programas do sistema</td></tr>
<tr><td>Documentação</td><td>Reescrever os dez documentos de lançamento conforme o código atual e unificar as instruções de entrada da IA em um comando fixo</td><td>Evita que a IA digite o comando errado ou entenda mal o mecanismo de manutenção ativa</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="5">Adicionado</td><td>Incluir Node 22 e Python 3.14 enxuto no pacote portátil, com biblioteca padrão, DLLs de dependências e arquivos de licença</td><td>A máquina de destino não precisa instalar runtime adicional</td></tr>
<tr><td>Dividir a atualização em camada autoritativa em tempo real, camada de análise histórica e camada de base de saldo</td><td>A atualização automática é rápida e precisa, e a manual cuida da calibração</td></tr>
<tr><td>Adicionar análise incremental em nível de byte: cache por impressão digital de arquivo e deslocamento em bytes, processando apenas novas linhas completas</td><td>Sessões inalteradas não têm leitura/gravação, e o tempo de atualização não cresce linearmente com o comprimento da sessão</td></tr>
<tr><td>Adicionar verificação de mesma pessoa para créditos: chave da conta e últimos dígitos, mesclando a exibição apenas quando a conta é a mesma</td><td>Várias contas em uma máquina ou uma conta em várias máquinas nunca misturam saldos</td></tr>
<tr><td>Adicionar <code>docs/EDGE-CASES.md</code> resumindo sete categorias de casos limítrofes e dez inequivalências conhecidas</td><td>Os limites têm um documento autoritativo único</td></tr>
<tr><td>Removido</td><td>Remover dados reais locais, resíduos de desenvolvimento e metadados de caminhos absolutos do pacote público</td><td>A cópia pública não contém sessões pessoais nem caminhos locais</td></tr>
<tr><td rowspan="3">Otimizado</td><td>Limpar produtos de build antigos, mantendo apenas o fechamento acessível a partir da entrada</td><td>O diretório de recursos caiu de 275 para 31 arquivos</td></tr>
<tr><td>Mudar o orçamento total em máquinas lentas para dois orçamentos independentes: varredura e requisições</td><td>Não há mais saída silenciosa por esgotar o orçamento de requisições com o tempo de varredura</td></tr>
<tr><td>Mudar a manutenção ativa para um daemon Node residente, combinado com uma entrada de inicialização por login</td><td>O serviço é reiniciado automaticamente após falha e a habilidade é desinstalada quando excluída</td></tr>
<tr><td rowspan="4">Corrigido</td><td>Corrigir a rolagem para cima que sempre trazia de volta ao fim</td><td>Desativar a ancoragem de rolagem do navegador e limitar a compensação da lista ao momento da atualização dos dados</td></tr>
<tr><td>Corrigir 401 reportados incorretamente como "timeout da interface"</td><td>O motivo da falha é devolvido entre processos de forma estruturada, com código de status e declarações não sensíveis</td></tr>
<tr><td>Corrigir a causa raiz do 401: o gateway identifica o cliente desktop pelo User-Agent</td><td>Não pré-filtrar credenciais por aud/app_type; com os cabeçalhos corretos, obtém-se o saldo real</td></tr>
<tr><td>Corrigir a perda dos últimos dígitos da conta em acertos de cache e o estado relatado incorretamente como inconsistente</td><td>O ramo de snapshot agora também envia os últimos dígitos</td></tr>
<tr><td rowspan="2">Segurança</td><td>Adicionar uma chave de leitura automática de credenciais e documentar os limites de dados em COMPLIANCE.md</td><td>É possível desativar com um clique a leitura automática da memória do processo e dos Cookies do navegador</td></tr>
<tr><td>Limpar caminhos locais, sessões pessoais e metadados de localização absoluta na cópia pública</td><td>O produto entregue não carrega informações da máquina do desenvolvedor</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="6">Adicionado</td><td>Adicionar um paginador unificado em comandos, eventos e arquivos, com 50 itens por página</td><td>Listas longas podem ser paginadas, e páginas curtas não geram espaços em branco</td></tr>
<tr><td>Adicionar coleta incremental em segundo plano e retomada a partir do ponto de interrupção</td><td>Ao abrir o painel, primeiro escuta-se a porta e depois a coleta ocorre em segundo plano, sem longa espera na página</td></tr>
<tr><td>Adicionar leitura de anexos de avatar e mídia: miniaturas de imagens, cartões de anexos de vídeo e rotas de mídia local</td><td>O conteúdo gerado nas sessões pode ser pré-visualizado diretamente</td></tr>
<tr><td>Adicionar filtro por produto: ambos, apenas WorkBuddy ou apenas WorkBuddy Code</td><td>O produto é determinado pelo local real de armazenamento da sessão, não pelo diretório de trabalho</td></tr>
<tr><td>Adicionar indicador de progresso da coleta no topo e restaurar o botão de atualização quando ocioso</td><td>O usuário consegue distinguir entre atualização em andamento e já sincronizado</td></tr>
<tr><td>Adicionar destaque de sintaxe para comandos e corrigir valores de retorno e nomes de modelos</td><td>Ao expandir um comando, é possível ver a saída real, o código de saída e a duração, sem "unknown"</td></tr>
<tr><td rowspan="2">Otimizado</td><td>Gerar uma página de carregamento local para eliminar o flashing de tela em branco na primeira exibição</td><td>O progresso aparece durante o carregamento e é removido automaticamente após a montagem</td></tr>
<tr><td>Dividir os dados da sessão em camadas: detalhes carregados sob demanda e índice leve para consulta na primeira tela</td><td>O tamanho da primeira tela caiu bastante; quando faltam detalhes, há nova tentativa ou fallback para a fonte autoritativa</td></tr>
<tr><td rowspan="4">Corrigido</td><td>Corrigir o primeiro frame que disparava o limite de erro global por falta de campos na projeção, transformando a página inteira em um cartão de "tentar novamente"</td><td>Valores vazios seguros são injetados antes da inserção, sem alterar o upstream nem a estrutura do índice</td></tr>
<tr><td>Corrigir a mensagem "conteúdo completo não encontrado nos logs" ao expandir definições de ferramentas</td><td>O cabeçalho da ferramenta e o corpo do sistema usam seq diferentes, não se sobrescrevendo mais</td></tr>
<tr><td>Corrigir a exibição "sem horário" na lista suspensa de sessões</td><td>Remover o marcador de timestamp fora do intervalo, e o front-end também rejeita Date inválido</td></tr>
<tr><td>Corrigir a coleta travada que fazia o painel parar de atualizar permanentemente</td><td>Adicionar timeout às requisições de rede, progresso por etapa e watchdog à coleta</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="3">Adicionado</td><td>Adicionar o índice de dois níveis <code>base-index.json</code> e a camada leve <code>/live</code></td><td>A primeira tela lê os dados básicos e aprofunda depois; o repositório de código não carrega dados locais</td></tr>
<tr><td>Incluir metadados de sessões em nuvem (que não são mais gravados por padrão em versões posteriores)</td><td>Quando há registros em nuvem, não aparece mais como vazio</td></tr>
<tr><td>Corrigir os segmentos reais da barra de tempo e a base estatística</td><td>O eixo horizontal e as dicas usam a mesma linha de tempo acumulada</td></tr>
<tr><td>Removido</td><td>Não usar mais incrementos locais para alterar o saldo da conta</td><td>O saldo vem apenas do snapshot da interface, evitando distorções por estimativa</td></tr>
<tr><td rowspan="4">Otimizado</td><td>Acompanhar o upstream até a linha principal atual, verificando cada âncora de build</td><td>Todas as 42 âncoras sobrevivem, e a adaptação do produto não é interrompida</td></tr>
<tr><td>Normalizar o layout para telas largas e estreitas: disposição horizontal em telas estreitas, janela de rolagem fixa e espaçamento uniforme entre cartões</td><td>Não há mais overflow horizontal nem grandes espaços vazios dentro dos cartões</td></tr>
<tr><td>Transferir uma a uma as correções puramente visuais do upstream, sem tocar em refatorações de lógica</td><td>Mantém a proximidade visual com o upstream sem quebrar alterações já feitas</td></tr>
<tr><td>Dividir uma atualização em três tipos de dados com custos diferentes e mudar a análise histórica para incrementos em nível de byte</td><td>Atualizações automáticas e manuais não têm mais responsabilidades sobrepostas</td></tr>
<tr><td rowspan="2">Corrigido</td><td>Corrigir a árvore que tratava o contexto acumulado como um único nó, somando-o repetidamente</td><td>Um nó por solicitação, com estatísticas consistentes com a interface</td></tr>
<tr><td>Corrigir a proporção excessiva de "outras despesas" no cartão de duração</td><td>Tempo medido por emparelhamento real de ferramentas, reduzindo a proporção</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="2">Adicionado</td><td>Definir o formato do pacote portátil: Node integrado, dados fictícios vazios e três entradas de processamento em lote</td><td>Funciona imediatamente após a extração, sem exigir instalação de ambiente pelo usuário</td></tr>
<tr><td>Completar os metadados de publicação da habilidade, ícone e descrição da versão</td><td>Pode ser instalada como habilidade do WorkBuddy / WorkBuddy Code</td></tr>
<tr><td rowspan="2">Removido</td><td>Remover a configuração de fuso horário adicionada pela camada de adaptação</td><td>A versão original não tem esse recurso; passa a usar sempre o fuso horário local</td></tr>
<tr><td>Interromper a pesquisa de plugins e excluir os diretórios de pesquisa e as listas de candidatos</td><td>Daqui em diante, apenas este painel é aperfeiçoado</td></tr>
<tr><td rowspan="2">Otimizado</td><td>Cobrir a barra de rolagem do tema</td><td>Não aparece mais uma barra de rolagem grossa e clara do sistema em temas escuros</td></tr>
<tr><td>Completar o dicionário de adaptação em oito idiomas</td><td>Configurações, rótulos, etapas de coleta e atribuições acompanham a troca de idioma</td></tr>
<tr><td rowspan="3">Corrigido</td><td>Corrigir valores inválidos de fuso horário que travavam a página inteira, a troca de fuso sem efeito e sessões vazias contadas incorretamente</td><td>Lista de permissões, atualização por broadcast e ignorar arquivos com zero eventos</td></tr>
<tr><td>Corrigir mensagens de sub-Agent que mostravam apenas um texto fixo</td><td>Análise conforme a semântica original; 42 de 64 subssessões exibem o corpo completo</td></tr>
<tr><td>Corrigir os três interruptores de entrada que salvavam mas não tinham efeito</td><td>Visibilidade sincronizada na camada do host; após ocultar, volta automaticamente à página visível</td></tr>
<tr><td rowspan="3">Segurança</td><td>Adicionar uma chave de leitura automática de credenciais</td><td>Quando desativada, nenhum acesso automático a credenciais</td></tr>
<tr><td>Adicionar COMPLIANCE.md definindo linhas vermelhas funcionais, limites de dados, caminhos de credenciais e lista de veto absoluto</td><td>Qualquer alteração futura passa primeiro pelo filtro de conformidade</td></tr>
<tr><td>Remover termos superlativos como "melhor" e "⭐" do cartão de informações do plugin, preservando a atribuição e o ícone originais do upstream</td><td>Como é uma habilidade do WorkBuddy / WorkBuddy Code, não exibe mais slogans promocionais da DSH</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="5">Adicionado</td><td>Conectar a interface real de créditos, obtendo o saldo da conta atual do estado de login desktop local</td><td>O saldo vem da interface oficial somente para leitura, não mais de um snapshot fixo</td></tr>
<tr><td>Reconstruir o navegador de contexto conforme o contrato do upstream</td><td>O prompt do sistema e as definições de ferramentas mostram o conteúdo real, podendo ser expandidos para conferência</td></tr>
<tr><td>Refazer a página de configurações conforme a estrutura original</td><td>Usa o cartão de informações do plugin do upstream, com o conteúdo de depuração fora da primeira tela</td></tr>
<tr><td>Unificar a cadeia de credenciais e a degradação honesta</td><td>Quando não há credenciais utilizáveis, exibe saldo indisponível e consumo acumulado local</td></tr>
<tr><td>Adicionar paginação unificada e menu de sessões para comandos, eventos e arquivos</td><td>Listas longas têm controles de paginação</td></tr>
<tr><td>Removido</td><td>Remover o snapshot de saldo fixo e itens de configuração de depuração</td><td>Em caso de falha, degrada honestamente, sem falsificar saldo</td></tr>
<tr><td>Otimizado</td><td>Mudar toda a semântica de custo para semântica de créditos</td><td>Interface, estatísticas e eventos são expressos em créditos, sem preços em moeda fiduciária</td></tr>
<tr><td rowspan="3">Corrigido</td><td>Corrigir "mais de mil outros itens" na árvore, a proporção excessiva de outras despesas no cartão de duração e o sinal de porcentagem duplicado em acertos de cache</td><td>Estatísticas consistentes com a base do upstream</td></tr>
<tr><td>Corrigir a troca de intervalo de datas sem resposta</td><td>Strings predefinidas e datas personalizadas são processadas conforme a semântica de janela do upstream</td></tr>
<tr><td>Corrigir a deriva automática na lista suspensa de sessões</td><td>O estado selecionado mudou do índice do array para o id da sessão</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>Tipo</th><th>Ação</th><th>Resultado</th></tr>
<tr><td rowspan="3">Adicionado</td><td>Adicionar comando Node sem dependências e entrada de habilidade</td><td>Permite ler os registros de sessão de ambos os hosts no local</td></tr>
<tr><td>Preservar o texto original da licença do upstream e adicionar notas de atribuição</td><td>Obrigações Apache-2.0 e declaração de adaptação completas</td></tr>
<tr><td>Adicionar abertura, parada e verificação de integridade com um clique</td><td>O navegador local pode abrir o painel diretamente</td></tr>
<tr><td>Removido</td><td>Descontinuar a solução de painel de arquivo único desenhado do zero</td><td>Os arquivos de interface do upstream passam a ser preservados intactos, com adaptação de dados na camada do host</td></tr>
<tr><td rowspan="2">Otimizado</td><td>Restaurar animações e barras de rolagem para os padrões do upstream</td><td>Comportamento de interação idêntico ao original</td></tr>
<tr><td>Converter do plugin dsh-context em painel de contexto local do WorkBuddy / WorkBuddy Code</td><td>Estrutura da interface do upstream preservada, com host, fontes de dados, semântica de custos e interações do sistema substituídos</td></tr>
<tr><td rowspan="3">Corrigido</td><td>Corrigir títulos de sessão anormais, a mesclagem de todos os sub-Agents, a perda de caminhos com barras invertidas e o truncamento do número de requisições</td><td>Intervalo padrão ampliado para 365 dias e 600 sessões, com títulos e caminhos normais</td></tr>
<tr><td>Corrigir trocas de modelo mostrando apenas interrogações, painel de eventos vazio e cartões estatísticos zerados</td><td>Injeção, troca, duração e estatísticas de ferramentas restauradas dos registros originais</td></tr>
<tr><td>Corrigir detalhes de etapas em branco e o modo do gráfico de tendências que não voltava</td><td>Corrigir o contrato de seq e a chave padrão da visão geral</td></tr>
</table>
