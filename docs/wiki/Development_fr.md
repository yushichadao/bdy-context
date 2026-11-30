# Développement et publication
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Reconstruire depuis les sources

Le dépôt suit les sources, les runtimes Node et Python intégrés et les données de bouchon vide ; il ne suit pas les artefacts de construction `dist/web/assets/`, les instantanés réels de `app/data/` ni les fichiers d'état local.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

Après modification du code source front-end, une reconstruction est indispensable pour que les artefacts du paquet Release prennent effet. La construction n'écrit que dans `dist/web/` et ne modifie pas `upstream/`.

## Réécriture à la construction

Le transform de la construction Vite relie l'interface amont aux implémentations locales, notamment le shim API, les textes des crédits, la convention du pied de page Token, les notifications de mise à jour et le badge de version. Le transform repose sur des correspondances de chaînes ou d'expressions régulières dans le code source amont ; après une mise à jour amont, chaque correspondance doit être vérifiée une par une, sans remplacement global du paquet.

## Frontière de `upstream`

`upstream/` est un instantané du code source de dsh-context, conservé tel quel et non modifié directement. La valeur de référence du hachage de l'arbre et la commande de vérification sont maintenues uniquement dans `docs/PUBLISHING.md` du dépôt. L'objet du portage est le projet lui-même, et non l'instantané complet d'une version amont particulière.

## Processus de publication

1. Confirmer que la version suit l'amont ; elle est actuellement de 0.89.0.
2. Reconstruire et vérifier que le bundle principal est identique dans les trois répertoires d'installation.
3. Générer le paquet portable sans `.git`, `node_modules` ni données de session réelles.
4. Créer ou remplacer la pièce jointe du GitHub Release du même nom, et mettre à jour le SHA256.
5. Le site officiel est construit à partir du répertoire `/docs` de la branche main ; toute modification de `docs/index.html` est appliquée automatiquement.

Les limites de publication et la liste de contrôle figurent dans `docs/PUBLISHING.md` du dépôt.

Retour à l'[accueil du Wiki](Home).
