# Comparaison entre la version d'origine de dsh-context et la version adaptée bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document répond à une seule question : par rapport à la version d'origine de dsh-context, qu'est-ce que cette version portée a exactement modifié, pourquoi, et où faut-il vérifier après modification ? Le positionnement du projet figure dans [PROJECT_fr.md](./PROJECT_fr.md), les mécanismes d'exécution dans [OPERATIONS_fr.md](./OPERATIONS_fr.md), l'identité et la licence amont dans [UPSTREAM_fr.md](./UPSTREAM_fr.md), les causes des cas limites dans [EDGE-CASES_fr.md](./EDGE-CASES_fr.md) et les limites du dépôt et du paquet portable dans [PUBLISHING_fr.md](./PUBLISHING_fr.md).

Date de relecture : 2026-12-05. La comparaison porte sur l'instantané des sources `upstream/` du projet dsh-context (y compris les fichiers d'interaction de la chronologie faisant l'objet d'une mise à jour contrôlée), ainsi que sur les sources actuelles de bdy-context et les artefacts `dist/web`.

## 2026-12-05 Modifications substantielles

Cette section consigne les modifications du 12.5 telles qu'elles sont réellement implémentées dans le paquet portable actuel `bdy-context-v0.90.1.zip`, afin que chaque point puisse être revérifié dans le code lors de la comparaison avec l'amont. La version du projet reste 0.90.1 et le paquet de compétence est en 0.90.5.

| Modification | Implémentation dans le paquet | Effet pour l'utilisateur |
| --- | --- | --- |
| Base des crédits CodeBuddy | `bin/lib/transcript.mjs` additionne `providerData.rawUsage.credit` pour chaque appel de modèle d'un tour ; `original_credit` du quota gratuit est enregistré à 0 selon le détail officiel de consommation | Une session de 21,9 M de jetons passe de 36,20 à 578,15 crédits, conformément à plans-usage ; WorkBuddy lit toujours `session_usage.credit_json` directement, les deux produits utilisent donc la même base |
| Dernier message CodeBuddy | Le même fichier reconnaît le texte utilisateur après la balise fermante `system-reminder` et produit `lastUser` | Les cartes de session affichent à nouveau la dernière vraie question |
| Vérification des mises à jour | `bin/lib/update-check.mjs` lit d'abord la source autohébergée `cub3d-editor.cn/bdy-context/`, replie sur GitHub releases/latest, réessaie en cas de délai API et dégrade vers la page des releases | L'une ou l'autre source suffit pour détecter une nouvelle version ; l'accès national ne dépend plus de GitHub |
| Encodage du script de maintien en vie | `bin/lib/autostart.mjs` écrit `keepalive.vbs` en UTF-16LE avec BOM et décode la sortie de `schtasks` en GBK pour reconnaître accès refusé | Les chemins chinois ne déclenchent plus 80070002 par décodage ANSI de WSH ; les échecs de permission sont lisibles |
| Console et permissions | Les cinq `.bat` utilisent CRLF et `chcp 65001`, vérifient les droits administrateur au démarrage et demandent l'élévation ; `bin/lib/browser-cookie.mjs` ajoute `windowsHide` aux processus enfants | Plus de texte chinois illisible, des raisons claires quand l'enregistrement de tâche échoue et plus de fenêtres PowerShell répétées |
| Adaptation des noms de processus | `bin/lib/live-credits.py` analyse `WorkBuddy-app.exe`, `WorkBuddy.exe` et `CodeBuddy CN` | Après le renommage du processus bureau, les crédits proviennent toujours de la vraie API |
| Alignement du point d'interrogation | `.lc-stat-q` dans `upstream/client/styles/stats.css` est descendu de 1px | Le cercle du point d'interrogation est centré verticalement avec le texte (micro-ajustement d'interface, non listé dans TIMELINE) |
| Cache des détails | `collect --full` dans `bin/cli.mjs` force la reconstruction du cache des détails | Les données corrigées sont immédiatement visibles au lieu d'être masquées par un ancien cache |
| Entrées de téléchargement | Paquet portable et paquet de compétence `bdy-context-skill-bootstrap-v0.90.5.zip` en deux pièces jointes avec deux entrées de téléchargement | Les deux paquets sont téléchargeables depuis l'accueil du dépôt, GitHub Pages et le site officiel |

En résumé : bdy-context conserve la structure d'interface et les noms de classes de dsh-context, mais remplace l'hôte, la source de données, la sémantique des coûts, les interactions système et la chaîne de maintien en vie par des implémentations locales Windows + WorkBuddy / CodeBuddy. Les fichiers source amont restent inchangés sur disque ; les modifications réellement actives à l'exécution proviennent de `app/`, `bin/`, `shims/` et des transforms de construction.

## Tableau comparatif général

| Module | Version d'origine de dsh-context | Version adaptée bdy-context | Impact sur l'utilisateur |
| --- | --- | --- | --- |
| Forme d'exécution | Plugin dans le client DSH, chargé avec l'hôte | Service Node local avec coquille web autonome | Il faut d'abord démarrer `open` ou `serve` ; un serveur statique ne montre qu'une coquille vide |
| Environnement cible | Client DeepSeek Harness | WorkBuddy / CodeBuddy sur ordinateur de bureau Windows | Pas de prise en charge de macOS, Linux ou d'un déploiement purement navigateur |
| Source des données | Projections de session, événements, usage et pièces jointes exposés par l'hôte DSH | JSONL locaux de WorkBuddy / CodeBuddy, plus la base de données locale WorkBuddy | La première exécution collecte les données locales, puis un rafraîchissement incrémental a lieu pendant le fonctionnement du service |
| Racines des répertoires de session | Localisation des sessions fournie par l'hôte | Le programme suit le répertoire de configuration du produit, l'espace de travail configuré, le cwd de la base de sessions, la mémoire historique locale et la configuration explicite | Pas de devinage de répertoires par IA ni de recherche sur tout le disque ; les anciens emplacements restent analysables après modification de la configuration |
| Appartenance des sessions | Liste et titres des sessions fournis par l'hôte | Vrais titres et vrai cwd lus dans les transcripts ; les sous-agents sont intégrés à la session parente | Les sous-agents ne sont pas listés séparément, mais sont entièrement conservés dans la chronologie, les statistiques et la flotte |
| Coquille de page | Sélection de session, thème, langue et fenêtre de paramètres fournis par l'hôte | `native-shell` maison, SessionMenu, navigation avant/arrière, paramètres en pleine page | L'interface ressemble à l'originale, mais les points d'accès sont fournis par la coquille de ce projet |
| Entrées de la page | Entrées Contexte, Flotte, Trajectoire, etc. fournies par l'hôte | Contexte, Flotte, Analyses ; page Trajectoire supprimée | L'entrée Trajectoire, devenue invalide, n'est plus maintenue |
| Rafraîchissement des données | Piloté par les événements de l'hôte | `/api/dsh-context/live` fournit d'abord l'index léger `tier=base`, complète les détails en arrière-plan, interrogation toutes les 10 secondes | Affichage initial plus rapide, détails complétés progressivement |
| Sémantique des coûts | Solde DeepSeek, estimation du prix des modèles, symboles monétaires | Crédits WorkBuddy ; solde via interface en lecture seule, consommation historique via base locale | La valeur affichée est en crédits, pas en monnaie ; solde indisponible s'il ne peut être obtenu |
| Ouverture des ressources | Dépend de l'aperçu ou du comportement des liens de l'hôte | Répertoires vers l'Explorateur, texte et code vers le Bloc-notes, binaires vers le programme par défaut du système | Toute extension peut être ouverte, sans boîte « Choisir un programme » bloquante |
| Pagination | Fenêtre virtuelle amont et défilement de l'hôte principalement, pas de paginateur numérique comme dans ce projet | Pagination numérique des deux côtés pour événements, activité des fichiers, catégories de l'explorateur et exécution de commandes, 50 éléments par page | Les longues listes peuvent être parcourues page par page, hauteur de la fenêtre de défilement fixe |
| Géométrie des cartes | Hauteur propre et stratégie de défilement des composants amont | Fenêtre fixe en `vh`, défilement interne, étirement stretch sur la même ligne, paginateur collé au bas de la carte, 6px entre la liste et le paginateur | Pas de grand vide créé pour le paginateur, ni de liste réduite à quelques lignes |
| Affichage de l'heure | Format et textes par défaut de l'amont | Horodatage localisé selon la langue du navigateur ; durée d'activité en `H:MM:SS` sans limite, inactivité au-delà de 30 minutes non comptée | Plus de `94d` ou `2271:29:15` illisibles pour les sessions sur plusieurs jours ou très longues |
| Critère Token | Découpage toolCalls de l'amont | Séparé en deux lignes : toolResults et toolCalls | Dans les sessions à forte activité agent, on voit mieux la part des résultats et des appels |
| Empilement du contexte | Catégorisation amont | Cinq catégories : prompt système, outils et sous-agents, messages de dialogue, connecteurs et MCP, compétences ; mise à l'échelle par la méthode du plus fort reste | Total de la barre empilée cohérent avec le total de la fenêtre, catégories plus proches de l'hôte actuel |
| Injection de prompt | `promptPrefix` / `promptSuffix` injectés dans le harnais DSH | WorkBuddy / CodeBuddy n'ont pas d'interface hôte correspondante ; paramètre supprimé | Le réglage n'apparaît pas et ne prétend pas être actif |
| Maintien en vie | Lié au processus hôte DSH | Tâche planifiée Windows `bdy-context-keepalive` avec processus de surveillance masqué | Le service n'est pas rattaché à l'arbre de processus d'un terminal ou d'une session IA ; en cas d'échec d'enregistrement, seule la raison est affichée |
| Mode de construction | Le code source du plugin est essentiellement le code d'exécution | Réécriture par alias et transforms Vite, puis écriture dans `dist/web` | Modifier les sources amont ne modifie pas la page : il faut reconstruire et synchroniser les artefacts |
| Forme de distribution | Paquet de distribution du plugin amont | Dépôt public avec paquet portable Release ; le dépôt embarque Node 22 et le runtime Python 3.14 allégé, le paquet portable contient en plus le bundle préconstruit | Aucune installation supplémentaire de Node, npm, Python ou `node_modules` pour un usage courant |
| Attribution de la licence | Apache-2.0, Copyright 2025 bowenliang123 | Apache-2.0, Copyright 2026 yushichadao, attribution et licence amont conservées telles quelles | Version dérivée portée, sans caution de l'amont |

## Différences de la couche hôte

dsh-context dépend de l'hôte DSH pour la sélection de session, le thème, la langue, la fenêtre de paramètres et la navigation. bdy-context ne dispose pas de ces capacités hôte et les implémente donc dans la coquille :

| Capacité | Emplacement de l'implémentation bdy | Description |
| --- | --- | --- |
| Barre de marque supérieure | `app/main.jsx` et `app/shell.css` | Icône WorkBuddy, nom du produit, sous-titre WorkBuddy / CodeBuddy |
| Trois entrées principales | `app/main.jsx` | Bascule entre Contexte, Flotte et Analyses |
| Menu des sessions | `app/main.jsx` | Hauteur de ligne et positionnement gérés maison |
| Navigation avant/arrière | `app/main.jsx` | Rétablit l'historique de navigation initialement fourni par l'hôte |
| Page de paramètres | `app/main.jsx` | Paramètres en pleine page autonome, et non fenêtre de paramètres dsh |
| Chargement initial | `app/main.jsx` | Demande d'abord l'index léger, puis complète les détails, sans attendre l'instantané complet |

Cette couche est la clé du « fonctionnement autonome ». Sans service local, la page ne peut afficher qu'une coquille vide ; toutes les requêtes de données dépendent de `/api/dsh-context/*`.

## Différences de la couche données

Le collecteur lit les JSONL locaux des deux outils, analyse les événements, requêtes, appels d'outils, opérations sur fichiers et intervalles de temps, puis les mappe au format de données Timeline amont. La session parente et les sous-agents utilisent des espaces de seq continus et disjoints pour éviter les ancrages dupliqués dans la chronologie.

Les détails sont chargés à la demande par session. `shims/contentFace.js` mappe les nœuds locaux à la forme d'événements historiques attendue par l'amont, afin que l'explorateur de contexte puisse déplier le texte intégral, les paramètres d'outils, les résultats d'outils et les en-têtes de requête.

Le cache d'analyse se trouve dans `~/.workbuddy/cache/bdy-context-analysis-v2` et est complété par décalage d'octets. Les sessions inchangées accèdent directement au cache ; un rafraîchissement complet n'a lieu que sur demande manuelle, le chemin automatique étant incrémental.

| Donnée | Version dsh d'origine | Version adaptée bdy |
| --- | --- | --- |
| Corps de la session | Projection de l'hôte DSH | Transcript WorkBuddy / CodeBuddy |
| Localisation de la session | Fournie par l'hôte | Découverte unifiée de cinq sources locales, racines historiques consignées dans `.bdy-roots.json` |
| Valeurs des requêtes | usage de l'hôte | Valeurs reconstruites du transcript et valeurs rapportées par le fournisseur affichées séparément |
| Chronologie | Événements de l'hôte | Analyse des JSONL locaux puis mapping |
| Mise à jour incrémentale | Flux d'événements de l'hôte | Rafraîchissement incrémental déclenché par les variations du transcript |
| Chargement des détails | Fournis directement par l'hôte | Chargement à la demande par session |
| delta | Source incrémentale de l'hôte | Renvoie toujours null pour que l'amont revienne au différentiel de l'instantané local |

L'entrée synchrone de la découverte des racines sert le watcher et l'entrée asynchrone la collecte ; toutes deux partagent la normalisation et la déduplication de `bin/lib/transcript.mjs`. Ne dupliquez pas cette logique en deux endroits. En usage courant, il n'est pas nécessaire d'appeler `collect` manuellement dans une session IA : la première collecte est déclenchée par `open`, puis entretenue par le service et la chaîne de maintien en vie.

## Différences de la couche interface

La structure d'interface amont est conservée : en-tête de statistiques, statistiques Token et durée sur une même ligne, `lc-cols-main` avec chronologie à gauche et explorateur à droite, événements et activité des fichiers sous belowFold, exécution de commandes sur une ligne distincte. Les modifications se concentrent aux endroits suivants :

| Emplacement | Différence |
| --- | --- |
| Page Trajectoire | Supprimée entièrement, aucune trace d'entrée conservée dans le bundle |
| Page de paramètres | Transformée en page pleine autonome, avec logo WorkBuddy, PluginConfigCard amont et groupe de préférences propres |
| Activité des fichiers | Revenue sur la même ligne belowFold de l'amont, déplacée hors de la colonne explorateur |
| Calendrier contextuel | Passé d'un portal sur body à un panneau en ligne ancré près du déclencheur, pour éviter la dérive au défilement |
| État intermédiaire des détails | Transform de construction remplacé par un message de chargement explicite |
| Textes et infobulles | Infobulle de l'heure, fuseau horaire, textes d'aperçu de la barre latérale et explication des autres coûts réécrits selon la sémantique locale |

La géométrie des cartes constitue une couche distincte. Les événements, fichiers, commandes, programmes et l'explorateur ont chacun une hauteur de fenêtre fixe, avec défilement interne de la liste ; les cartes d'une même ligne sont mises à la même hauteur par flex stretch, la hauteur supplémentaire étant absorbée par la fenêtre de la liste. Le paginateur est fixé au bas de la carte, avec seulement 6px entre le bas de la liste et le paginateur. L'alignement du bas de la colonne explorateur et de la chronologie repose toujours sur le front-end qui lit l'écart de `bottom` entre les deux et l'écrit dans une variable CSS ; à vérifier à nouveau en cas de modification importante de la structure des cartes.

## Différences d'interaction système

bdy-context traite « ouvrir un fichier ou un répertoire » comme une capacité locale, et non comme une fonction d'aperçu front-end :

| Cible | Traitement |
| --- | --- |
| Répertoire | `explorer.exe` ouvre une fenêtre de l'Explorateur, sans paramètre de fenêtre masquée |
| Fichiers texte et code | Ouverture par `notepad.exe`, y compris `.md` et autres fichiers pouvant n'avoir aucun programme associé |
| Extension sans association | Lecture des 8 premiers Ko pour détection ; texte vers le Bloc-notes, binaires vers le programme par défaut du système |
| Médias (images, audio, etc.) | Confiés au programme par défaut du système |
| Chemin inexistant | Échec explicite renvoyé, sans redirection silencieuse |
| Adresse de pièce jointe | Décodage `searchParams` à un seul niveau, pour éviter la troncature des chemins contenant `&`, `%` ou `+` |

Cette couche est une capacité d'hôte locale absente de dsh-context. L'implémentation se trouve dans `/api/dsh-context/open` de `bin/cli.mjs` et `hostBridge.openResource` de `app/main.jsx`.

## Différences de maintien en vie et de processus

dsh-context suit le processus hôte. bdy-context assure le maintien en vie via la tâche planifiée Windows `bdy-context-keepalive` : déclenchement à la connexion, démarrage masqué du processus de surveillance via `wscript`, vérification du service chaque minute, redémarrage automatique après arrêt forcé ou plantage, avec auto-guérison par version du code et verrou d'instance unique. L'ancienne entrée de démarrage du dossier « Démarrage » est automatiquement retirée pour éviter une surveillance redondante.

`stop` n'arrête que le service courant et conserve la tâche planifiée ; seul `keepalive off` met tout à plat. L'enregistrement de la tâche dépend des droits de l'utilisateur courant ; en cas d'échec, le CLI affiche la raison et le tableau de bord reste ouvrable manuellement. Une stratégie d'entreprise interdisant `schtasks.exe` ou `wscript.exe`, un service du Planificateur de tâches désactivé, un utilisateur non connecté ou un blocage par un logiciel de sécurité rendent le maintien en vie inefficace ; ce projet ne garantit pas une résidence absolue sur n'importe quel ordinateur.

## Différences de construction et de publication

L'instantané des sources amont se trouve dans `upstream/` et n'est pas modifié directement. Les modifications d'adaptation sont placées dans la couche hôte, les shims, le CLI et les transforms de construction :

| Chemin | Modification directe | Rôle |
| --- | --- | --- |
| `upstream/` | Uniquement exception de mise à jour contrôlée | Constitué de l'instantané des sources du projet dsh-context ; 7 fichiers d'interaction de la chronologie font l'objet de mises à jour contrôlées ultérieures ; le reste est conservé tel quel sur disque pour vérification et comparaison lors des mises à niveau |
| `app/` | Oui | Coquille, injection des données, réponses de routage dans la page, variables de thème |
| `shims/` | Oui | Substituts minimaux des paquets privés et mapping des formes de données |
| `bin/` | Oui | Collecteur, CLI, surveillance, ouverture système, tâche planifiée |
| `vite.config.mjs` | Oui | Alias et transforms de construction |
| `dist/web/` | Généré par la construction | Artefacts réellement chargés par la page ; `index.html` versionné, assets fournis avec le paquet portable |
| `adapters/` et `SKILL.md` | Prudence | Informations du plugin et description de la compétence non modifiées lors de changements UI ordinaires |
| `app/data/` | Non versionné | Contient uniquement les instantanés locaux ; le dépôt et le paquet de publication ne doivent pas contenir de sessions réelles |

L'instantané actuel compte 217 fichiers source amont (y compris les fichiers d'interaction de la chronologie en mise à jour contrôlée). Avant une mise à niveau amont, enregistrez le hachage de l'arborescence selon [PUBLISHING_fr.md](./PUBLISHING_fr.md) ; après la mise à niveau, recalculez-le et mettez à jour la valeur de référence.

## Éléments connus non équivalents

1. Les préfixes et suffixes du prompt système n'ont pas d'effet. Le paramètre a été retiré des 8 langues, le transform de construction supprime la clé correspondante et les fichiers source amont ne sont pas modifiés.
2. `delta` vaut toujours null, afin de revenir au différentiel de l'instantané local ; il ne s'agit pas d'un incrément côté serveur.
3. Le rafraîchissement manuel forcé lance un examen complet : il ne convient pas à des clics fréquents ; seul le chemin automatique est incrémental.
4. Les transforms de construction reposent sur des correspondances de chaînes ou d'expressions régulières ; lors d'une mise à niveau amont, consultez les statistiques de correspondance de la sortie de construction : si un élément requis ne correspond pas, une erreur interrompt le processus.
5. L'alignement du bas de la colonne explorateur et de la chronologie dépend d'un JS qui écrit une variable CSS ; à vérifier à nouveau après modification de la structure des cartes.
6. Le chargement à la demande des détails comporte un état intermédiaire, désormais remplacé par un message explicite via un transform de construction.
7. L'enregistrement de la tâche planifiée dépend des droits Windows ; un échec n'empêche pas l'ouverture manuelle, mais ne garantit pas la résidence.
8. Le dépôt contient les runtimes Node et Python allégé intégrés, mais ni `dist/web/assets/` ni les instantanés `app/data/` ; seul le paquet portable contient le bundle préconstruit.
9. Les anciens répertoires de sessions déplacés avant l'installation de la compétence et dont le produit n'a gardé aucune trace ne peuvent pas être restaurés automatiquement : l'utilisateur doit explicitement les configurer.
10. Les crédits ne sont pas une monnaie : on ne peut pas expliquer les chiffres de coût de bdy avec les prix des modèles DeepSeek.
11. L'ouverture système n'est valable que sur la machine locale ; rien ne prétend qu'un déploiement web puisse ouvrir des chemins locaux.

## Liste de contrôle lors de la mise à niveau amont

1. Sauvegardez et enregistrez le hachage de l'arborescence `upstream/`.
2. Après construction, vérifiez les trois entrées principales et la page de paramètres, et confirmez que la page Trajectoire a été supprimée.
3. Confirmez la présence des cinq paginateurs (événements, fichiers, commandes, programmes, explorateur), 50 éléments par page, le paginateur collé au bas et le défilement interne de la liste.
4. Confirmez que la localisation de l'horodatage, le format de la durée d'activité, les infobulles et les textes d'aperçu de la barre latérale n'ont pas été écrasés par l'amont.
5. Vérifiez le comportement d'ouverture des répertoires, de Markdown, des extensions sans association, des fichiers multimédias et des chemins inexistants.
6. Confirmez que les cinq sources de racines de sessions restent actives et que les racines historiques continuent d'être analysées.
7. Confirmez que l'état de la tâche planifiée et l'auto-guérison par version du code restent efficaces.
8. Mettez à jour [NOTICE_fr.md](../NOTICE_fr.md), [UPSTREAM_fr.md](./UPSTREAM_fr.md), le présent document et l'enregistrement du hachage, puis publiez le paquet portable.

Conclusion : cette branche n'est pas « un dsh-context avec une autre source de données », mais « un tableau de bord local Windows réutilisant les ressources d'interface amont ». Pour déterminer si une modification est mal placée, il suffit de vérifier trois points : a-t-elle été réécrite dans `upstream/` ? a-t-elle modifié la description du plugin ? a-t-elle introduit des données locales dans le dépôt ? Si les trois réponses sont négatives, la modification est au bon niveau.
