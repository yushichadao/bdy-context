# Projet amont : dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document ne traite que de l'amont : qui il est, sous quelle forme il se trouve dans ce dépôt, quelles obligations d'attribution nous incombent lors de la distribution et que vérifier lors d'une mise à niveau. Les différences avec l'implémentation actuelle figurent dans [DIFFERENCES_fr.md](./DIFFERENCES_fr.md), les vérifications de publication et la valeur de référence du hachage de l'arborescence dans [PUBLISHING_fr.md](./PUBLISHING_fr.md), l'attribution et la liste des modifications dans [NOTICE_fr.md](../NOTICE_fr.md).


## Identité

| Élément | Contenu |
| --- | --- |
| Nom | dsh-context, plugin d'analyse du contexte pour DeepSeek Harness |
| Critère de version | Ce projet porte le projet dsh-context ; le numéro de version suit les publications amont, valeur actuelle définie par `package.json` |
| Auteur | bowenliang123 |
| Dépôt amont | https://github.com/bowenliang123/dsh-context |
| Licence | Apache License 2.0 |
| Mention de copyright | Copyright 2025 bowenliang123 |
| Texte de licence | `upstream/LICENSE`, conservé tel quel |

## Ce que fait le projet source

dsh-context s'exécute à l'intérieur du client DeepSeek Harness, monté comme plugin sur les sessions, thèmes, langues et fenêtres de paramètres fournis par l'hôte. L'interface comprend des cartes de statistiques de contexte, anneau de jetons, barre empilée du contexte actuel, tendances du contexte, explorateur de contexte, événements, activité des fichiers, exécution de commandes, flotte et analyses ; les données proviennent des projections de session exposées par l'hôte DSH et peuvent être injectées dans le systemPrompt de l'hôte via `promptPrefix` / `promptSuffix`.

C'est précisément la couche d'interface réutilisée par bdy-context : cartes, noms de classes et majeure partie des textes chinois amont sont conservés ; seuls l'hôte, la source de données et la sémantique des coûts sont remplacés.

La présentation du README amont s'articule autour de trois questions, utilise un tableau de cartes pour expliquer ce à quoi répond chaque entrée et se termine par une invitation à mettre une étoile. Ce projet n'emprunte que cette structure et cette formulation interrogative, sans recopier recommandations officielles, classements, volumes de téléchargement ou cautions tierces.

## Forme dans ce dépôt

- `upstream/` est constitué de l'instantané des sources du projet dsh-context, dont les fichiers d'interaction de la chronologie proviennent de mises à jour contrôlées ultérieures ; hormis ce lot de fichiers contrôlés, tout est conservé tel quel sur disque, sans modification directe. Contient `client/`, `locale/`, `shared/`, `icon.svg` et `LICENSE`.
- Le jeu de fichiers source compte 217 fichiers et n'est pas octet pour octet identique à un seul tag amont. La valeur de référence du hachage de l'arborescence et la commande de vérification figurent dans [PUBLISHING_fr.md](./PUBLISHING_fr.md).
- La frontière des paquets privés amont est redirigée par les alias de `vite.config.mjs` vers les substituts minimaux de `shims/` ; les autres différences d'interface et de textes sont injectées dans `dist/web` par des transforms de construction, sans réécriture dans `upstream/`.
- La fiche d'information du plugin, le hero de la page de paramètres et [NOTICE_fr.md](../NOTICE_fr.md) conservent l'attribution à l'auteur d'origine, le lien vers le dépôt amont et les indications de licence ; les champs d'affichage du frontmatter ne sont pas modifiés lors de changements ordinaires.

L'identité de l'amont, l'attribution Apache-2.0 et le principe de conserver `upstream/` octet pour octet ne changent pas. Aucun nouveau fichier amont n'a été synchronisé de façon contrôlée en 12.5 ; toutes les modifications sont dans des couches locales : `bin/lib/transcript.mjs` crédits et dernier message, `bin/lib/update-check.mjs` double source, `bin/lib/autostart.mjs` encodage VBS, `bin/lib/browser-cookie.mjs` masquage de fenêtre, `bin/lib/live-credits.py` noms de processus, `upstream/client/styles/stats.css` point d'interrogation 1px et `bin/cli.mjs` reconstruction forcée. Seul `stats.css` dans `upstream/` a reçu un micro-ajustement d'interface ; aucune nouvelle version amont n'a été introduite. Hash de l'arbre et vérification dans [PUBLISHING.md](./PUBLISHING_fr.md). Le 23.12, le numéro de version a été aligné sur v0.99.0 de l’amont, mais aucun nouveau fichier amont n’a été synchronisé de façon contrôlée dans `upstream/` ; toutes les modifications restent dans les couches locales : WorkBuddy Code devient le nom public (les clés techniques fixes comme dossiers, processus, variables d’environnement et chemins de journaux restent compatibles), et `bin/collect.mjs` ajoute un numéro séquentiel aux noms temporaires de `writeAtomic` et déduplique les cibles de détail, supprimant l’interruption concurrente de l’instantané.


## Obligations de licence et d'attribution

Apache License 2.0 autorise la modification et la redistribution, mais impose plusieurs exigences strictes aux œuvres dérivées :

| Clause | Exigence | Application dans ce dépôt |
| --- | --- | --- |
| 4(a) | Distribuer une copie de la licence avec l'œuvre | `LICENSE` à la racine et `upstream/LICENSE` |
| 4(b) | Les fichiers modifiés doivent comporter une note de changement visible | [NOTICE_fr.md](../NOTICE_fr.md) énumère point par point les modifications de la couche d'adaptation |
| 4(c) | Conserver dans les sources les mentions de copyright, brevet, marque et attribution | `upstream/` conservé tel quel |
| 4(d) | Si l'amont contient un NOTICE, l'œuvre dérivée doit conserver l'avis d'attribution | [NOTICE_fr.md](../NOTICE_fr.md) le retranscrit et conserve l'attribution et l'adresse du projet amont |
| 6 | Ne pas utiliser la licence pour suggérer une caution de l'amont | Formulation uniforme : « version portée du projet dsh-context » |
| 7 / 8 | Fourni « en l'état », sans garantie, responsabilité limitée | Les deux textes de licence intégraux sont inclus |

Élément conservé en plus : le personnage de baleine amont est conservé avec l'œuvre amont sous Apache-2.0 et n'est pas revendiqué comme marque ou personnage original de ce projet. Cette décision est consignée dans [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).

## Mise à niveau de l'amont

Les transforms de construction reposent sur des correspondances de chaînes ou d'expressions régulières dans les sources amont. Après une mise à niveau, un changement de structure peut empêcher une réécriture de correspondre : texte inchangé, régression du critère de statistiques ou disparition du paginateur. `vite.config.mjs` compte désormais les correspondances de chaque transform et, en fin de construction, les compare à la liste requise : un score de 0 déclenche une erreur. Les statistiques complètes sont affichées à la fin de la sortie de construction ; lors d'une mise à niveau, consultez d'abord ce tableau.

Recommandations avant mise à niveau :

1. Sauvegardez d'abord le hachage actuel de l'arborescence `upstream/`.
2. Exécutez `npm run build` une fois, vérifiez qu'aucun score de correspondance n'est à 0 et qu'aucune erreur `[transform-audit]` n'est signalée ; toute nouvelle réécriture doit être ajoutée à la liste requise.
3. Après construction, comparez page par page Context, Fleet, Analyses, la page de paramètres et les cinq paginateurs, en confirmant que le paginateur est collé au bas et que la liste défile en interne.
4. Confirmez que les cinq sources de racines de sessions et la mémoire des racines historiques n'ont pas régressé à cause de la mise à niveau.
5. Mettez à jour [NOTICE_fr.md](../NOTICE_fr.md), [DIFFERENCES_fr.md](./DIFFERENCES_fr.md) et l'enregistrement du hachage, puis publiez le paquet portable.

N'éditez pas directement les sources de `upstream/` pour les adapter à l'hôte ; toutes les modifications vont dans la couche hôte, les shims ou les transforms de construction.
