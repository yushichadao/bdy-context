# Créditos e Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## As duas bases de Token

- Estimativa: localmente, cerca de 4 caracteres ≈ 1 token, mais uma sobrecarga fixa por mensagem e bloco de texto, reconstruindo a composição do contexto a partir do transcript.
- Real: o uso de modelo já registrado em disco nas sessões do WorkBuddy / WorkBuddy Code, lido diretamente pelo painel, sem fazer requisições ao fornecedor.

Ambos são exibidos separadamente e nunca misturados. O texto no rodapé não inclui a base informada pelo fornecedor.

## As duas partes dos créditos

- Consumo histórico: vem da tabela `session_usage` em `workbuddy.db` no local, atribuído por solicitação, sem depender de login.
- Saldo da conta: obtido pela interface somente para leitura de workbuddy.cn, com verificação de mesma pessoa em relação ao consumo local. A vinculação é por conta, não por ID de máquina, então a mesma conta também obtém valores em tempo real em outra máquina.

Quando o saldo não pode ser obtido, exibe-se "saldo indisponível"; números nunca são inventados. Créditos não são moeda, e os preços de modelos de outros fornecedores não são usados para explicar estes números.

## Credenciais e chave de desativação

A consulta de saldo requer um estado de login. O caminho automático lê os dados da própria conta do usuário, no local, já conectada: no Windows, o Python embutido lê o access token da memória do processo do WorkBuddy em execução; o caminho do navegador lê apenas o Cookie de login do domínio workbuddy.cn. Nenhum dos dois é gravado em disco, registrado em log ou enviado para fora.

Se você não quiser habilitar o caminho automático, defina `WORKBUDDY_NO_AUTO_CREDENTIALS=1` e use `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` fornecidos manualmente, ou forneça diretamente `WORKBUDDY_CREDITS_JSON` para ignorar a interface.

A prioridade das credenciais, a verificação de mesma pessoa e a solução de problemas estão em `docs/OPERATIONS.md` no repositório.

Voltar para a [página inicial da Wiki](Home).
