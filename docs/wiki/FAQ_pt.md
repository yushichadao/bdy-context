# Perguntas frequentes
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Esta é uma versão oficial do dsh-context?

Não. É uma versão portada do projeto dsh-context, mantida por yushichadao. O número da versão acompanha os lançamentos do upstream, mas isso não representa endosso do upstream. Os direitos autorais do upstream pertencem a bowenliang123, sob a licença Apache-2.0.

## Quais sistemas são suportados?

Apenas WorkBuddy / WorkBuddy Code na área de trabalho do Windows. Não há suporte para macOS, Linux nem para implantação puramente em navegador.

## Os dados são enviados para algum servidor?

Não. Sessões, arquivos, comandos e credenciais são processados apenas no local. A única requisição de saída é a consulta de saldo; o conteúdo das sessões, os Tokens, os Cookies e os caminhos locais não são enviados a servidores externos.

## Por que alguns diretórios de sessão não são encontrados?

Os diretórios de varredura são resolvidos pelo programa a partir da configuração do produto e do banco de sessões, sem adivinhar caminhos nem fazer varredura de todo o disco. Diretórios antigos que mudaram de caminho antes da instalação da habilidade e dos quais o produto não deixa rastro não podem ser recuperados automaticamente; é preciso adicioná-los explicitamente em `session-roots.txt`. Esse arquivo contém caminhos locais e é excluído pelo .gitignore.

## Por que os créditos aparecem como indisponíveis?

Pode ser porque as credenciais não podem ser lidas, a interface recusou a requisição, um snapshot de outra conta foi rejeitado ou a rede está inacessível. O painel não inventa números. O motivo real está no campo de motivo da falha, e não é escrito genericamente como "não conectado".

## Como atualizar?

Acesse https://github.com/yushichadao/bdy-context/releases/latest para baixar o novo pacote portátil e substitua os arquivos após a extração. O arquivo `bin/lib/update-check.mjs` no repositório verifica o releases/latest deste repositório, e o cartão de informações do plugin mostra o marcador de atualização.

## Por que falta alguma funcionalidade do upstream?

Os prefixos e sufixos do prompt do sistema, incrementos no servidor e o painel de Contexto da barra lateral, entre outros recursos que dependem do DeepSeek Harness, não foram portados. Consulte `docs/EDGE-CASES.md` no repositório para ver os limites completos.

Voltar para a [página inicial da Wiki](Home).
