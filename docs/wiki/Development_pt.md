# Desenvolvimento e publicação
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Reconstruir a partir do código-fonte

O repositório rastreia o código-fonte, os runtimes Node e Python embutidos e os dados fictícios vazios, mas não rastreia os produtos de build em `dist/web/assets/`, os snapshots reais em `app/data/` nem arquivos de estado local.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

Após alterar o código-fonte do front-end, é preciso recompilar para que os produtos no pacote de Release tenham efeito. O build grava apenas em `dist/web/` e não modifica `upstream/`.

## Reescritas em tempo de build

O transform do Vite em tempo de build conecta a interface do upstream à implementação local, incluindo o shim da API, os textos de créditos, a base do rodapé de Token, as notificações de atualização e o marcador de versão. O transform depende de correspondências de string ou regex no código-fonte do upstream; após atualizações do upstream, é preciso verificar cada ocorrência uma a uma, não substituir o pacote inteiro.

## Limites de upstream

`upstream/` é um snapshot do código-fonte do dsh-context, preservado intacto e não editado diretamente. O valor de referência do hash da árvore e o comando de verificação são mantidos apenas em `docs/PUBLISHING.md` no repositório. O objeto da portabilidade é o projeto em si, não um snapshot completo de uma versão específica do upstream.

## Processo de publicação

1. Confirme que a versão acompanha o upstream; atualmente é 0.90.0.
2. Recompile e verifique se o bundle principal é idêntico nos três diretórios de instalação.
3. Gere o pacote portátil sem `.git`, `node_modules` nem dados reais de sessão.
4. Crie ou substitua o anexo de Release no GitHub com o mesmo nome e atualize o SHA256.
5. O site oficial é compilado a partir do diretório `/docs` da branch main; após alterar `docs/index.html`, ele é atualizado automaticamente.

Os limites de publicação e a lista de verificação estão em `docs/PUBLISHING.md` no repositório.

Voltar para a [página inicial da Wiki](Home).
