# Tableau de bord du contexte (bdy-context)

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

Le présent document constitue l'attribution et la description des modifications exigées par Apache-2.0 : provenance amont, modifications apportées à cette version adaptée, runtimes tiers distribués avec le paquet et leurs licences. Le positionnement du projet figure dans README_fr.md, les limites complètes dans COMPLIANCE_fr.md et les vérifications de publication dans docs/PUBLISHING_fr.md.

Ce produit contient le code source du projet dsh-context développé par bowenliang123 ainsi que ses implémentations dérivées (https://github.com/bowenliang123/dsh-context), sous Apache License 2.0. Le texte intégral de la licence amont est conservé tel quel dans upstream/LICENSE.

Le code client amont, les types partagés, les dictionnaires de langues et les CSS sont conservés tels quels sur disque sous `upstream/` ; les différences d'interface proviennent des transforms de construction, de la coquille hôte et de la couche d'adaptation des sources de données, et non d'une modification directe des fichiers amont. `upstream/` contient actuellement 217 fichiers source (y compris les fichiers d'interaction de la chronologie faisant l'objet d'une mise à jour contrôlée) ; le hachage de l'arborescence et la méthode de vérification figurent dans docs/PUBLISHING_fr.md.

Le Tableau de bord du contexte est une version portée du projet dsh-context, maintenue par yushichadao pour la visualisation locale du contexte de WorkBuddy / WorkBuddy Code sur Windows. L'objet du portage est le projet dsh-context lui-même, et non un instantané complet d'une version amont donnée ; le nom de produit public est « Tableau de bord du contexte », l'interface affiche la traduction correspondante en huit langues, le numéro de version suit les publications amont de dsh-context et sa valeur actuelle est définie par `package.json`. « bdy-context » est un nom de code, conservé en anglais dans toutes les langues, utilisé comme nom de compétence interne, nom de répertoire et nom de commande.

Les modifications de cette version adaptée :

- Les chemins d'UI et d'espace de travail privés sont remplacés à la construction par les substituts minimaux de `shims/` ; les instructions d'import et les fichiers source de `upstream/` ne sont pas modifiés.
- `bin/collect.mjs` mappe les sessions JSONL de WorkBuddy / WorkBuddy Code au format de données Timeline attendu par l'amont ; les noms de session, l'appartenance aux sous-agents, le cwd réel, les numéros de commandes et de fichiers et la consommation de crédits sont adaptés à ce niveau. Les racines des répertoires de session sont découvertes de façon centralisée par `bin/lib/transcript.mjs`, qui suit les répertoires enregistrés par le produit et mémorise les emplacements historiques dans `.bdy-roots.json` sur la machine locale.
- `app/main.jsx` et `app/shell.css` fournissent une coquille hôte autonome, qui monte les vues ContextView, FleetView et OverviewPanel de l'amont ; la page Trajectoire a été supprimée. Les différences de pagination, de fenêtre de visualisation fixe, d'alignement des cartes, d'ouverture des fichiers système et de mise en page de la page de paramètres sont comblées par la couche hôte.
- `app/api-shim.js` répond aux routes HTTP amont dans la page, tandis que `bin/cli.mjs` fournit en plus les routes locales `live`, `collect`, `ping`, `media`, `detail` et `open` ; un résultat vide reflète l'état réel, aucune donnée n'est falsifiée.
- `app/host-vars.css` intègre les variables de conception ; le fonctionnement autonome ne nécessite pas DeepSeek Harness.
- `adapters/` fournit les compétences et commandes natives pour WorkBuddy / WorkBuddy Code.
- `bin/` fournit le collecteur, le CLI, le processus de surveillance et le maintien en vie par tâche planifiée Windows ; la tâche est enregistrée par `bin/lib/autostart.mjs`, qui affiche la raison en cas d'échec, sans empêcher l'ouverture manuelle.
- `vite.config.mjs` lit le numéro de version dans `package.json` à la construction, aligne le nom de produit chinois sur « Tableau de bord du contexte + version courante », utilise la traduction correspondante pour les autres langues de l'interface et conserve le nom de code bdy-context en anglais dans toutes les langues. Il localise également l'affichage de l'heure, le fuseau horaire, les textes, le paginateur et les liens vers le projet des fiches d'information du plugin vers yushichadao/bdy-context, et réécrit selon la sémantique locale les libellés de pied de page Token des huit langues. L'attribution à l'auteur d'origine et le lien vers le projet amont restent présents dans la page de paramètres du plugin, le présent document et upstream/LICENSE, conformément aux obligations d'attribution d'Apache-2.0.

Le personnage de baleine de l'amont est conservé avec l'œuvre amont sous Apache-2.0 et n'est pas revendiqué comme marque ou personnage original de ce projet. Ce projet n'utilise pas l'image buddy de Tencent.

Le paquet portable contient les runtimes tiers suivants, exclusivement pour l'exécution locale du tableau de bord :

- Runtime Node.js 22 : `bin/runtime/node.exe`, licence dans `bin/runtime/NODE-LICENSE` (MIT et diverses licences tierces).
- Runtime Python 3.14 allégé : `bin/runtime/python/`, contenant uniquement la bibliothèque standard et les extensions utilisées par `live-credits.py` ; licence dans `bin/runtime/python/LICENSE.txt` (Python Software Foundation License).
- pywin32 : `bin/runtime/python/site-packages/win32/`, utilisé pour lire la session de connexion dans le processus de l'application de bureau ; licence dans `bin/runtime/python/site-packages/win32/License.txt`.

Ces runtimes ne sont pas modifiés, n'incorporent aucune donnée utilisateur et n'accompagnent le paquet d'aucune session, instantané de crédits ou identifiant appartenant à quiconque.

Cette version adaptée est également publiée sous Apache License 2.0, dont le texte intégral figure à l'adresse :
http://www.apache.org/licenses/LICENSE-2.0
