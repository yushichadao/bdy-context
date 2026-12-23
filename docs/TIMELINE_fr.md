# Journal des mises à jour
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Classé par date, du plus récent au plus ancien. Un tableau par date, les cellules de type sont fusionnées, puis les actions sont énumérées ligne par ligne. Les types sont regroupés en six catégories : Ajout (y compris nouvelles fonctionnalités et livrables), Suppression, Optimisation (y compris améliorations, refactorisations et localisation), Correction, Sécurité (y compris limites de conformité), Documentation. Les migrations de dépôt, renommages, forks, sauvegardes et reconstructions des paramètres du dépôt ne sont pas inclus ; les empaquetages répétés, les ajustements d'interface, les bricolages d'environnement et les scripts temporaires ne sont pas inclus non plus. Pour les capacités actuelles, voir [README](../README_fr.md) ; pour les différences de conception avec l'amont, voir [DIFFERENCES](./DIFFERENCES_fr.md) ; pour les limites et les restrictions connues, voir [EDGE-CASES](./EDGE-CASES_fr.md).


## 2026-12-23

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Optimisation</td><td>Aligner la version du projet sur v0.99.0 de l’amont et le paquet de compétence sur 0.99.0 ; utiliser WorkBuddy Code comme nom public tout en conservant la compatibilité des clés techniques fixes (dossiers, processus, variables d’environnement et chemins de journaux)</td><td>Correspond à la marque du client amont 5.1.0 sans toucher aux sessions ni aux chemins de collecte existants</td></tr>
<tr><td>Mettre à jour l’interface en huit langues, la documentation, les pages de téléchargement, le Wiki et les notes de version, et régénérer les deux empreintes</td><td>Les deux entrées de téléchargement et les sommes de contrôle de l’installateur concordent</td></tr>
<tr><td>Correction</td><td>Ajouter un numéro séquentiel aux noms temporaires de writeAtomic pour que les écritures concurrentes ne partagent plus un même fichier temporaire</td><td>Supprime la course rename ENOENT sur les éléments de détail dupliqués afin que l’instantané principal ne s’interrompe plus</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Optimisation</td><td>Adapter la limite de contexte WorkBuddy Code au modèle réel de chaque session : lire les tailles de fenêtre depuis les journaux de l'IDE et agréger l'utilisation native la plus récente par session</td><td>Parité de capacités avec WorkBuddy ; la limite suit le modèle de la session</td></tr>
<tr><td>Reconstruire les paquets corrigés 0.90.1 avec des hachages synchronisés et faire passer le code du skill à 0.90.6</td><td>La version du projet reste 0.90.1 comme l'amont, tandis que la version interne du skill correspond à la livraison</td></tr>
<tr><td rowspan="14">Correction</td><td>Rétablir l'initialisation de l'état de settings en amont et supprimer l'erreur <code>state is not defined</code> au premier lancement de 0.90.0/0.90.1</td><td>La page de réglages et l'interface frontale fonctionnent à nouveau</td></tr>
<tr><td>Masquer la fenêtre du processus enfant de déchiffrement des cookies pour que PowerShell ne s'ouvre plus en boucle</td><td>Les rafraîchissements en arrière-plan et les redémarrages du gardien ne perturbent plus le bureau</td></tr>
<tr><td>Ne lire que l'enregistrement d'utilisation native le plus récent par session afin de ne pas prendre un ancien texte d'utilisation imbriqué pour la valeur courante</td><td>L'occupation du contexte affichée correspond au texte d'origine de WorkBuddy Code</td></tr>
<tr><td>Prendre en charge le processus bureau WorkBuddy renommé (<code>WorkBuddy-app.exe</code>) ainsi que les anciens noms WorkBuddy et CodeBuddy CN dans l'analyse des identifiants</td><td>Les crédits proviennent à nouveau de la véritable API au lieu d'afficher seulement la consommation locale</td></tr>
<tr><td>Réessayer une fois l'API GitHub puis basculer sur la page releases/latest au lieu de signaler une déconnexion dès un timeout passager</td><td>Les micro-coupures réseau ne produisent plus un faux message « impossible de se connecter » ; les vrais états hors ligne et non publié restent fidèles</td></tr>
<tr><td>Ajouter la source de mise à jour du serveur propre : lire en priorité la version depuis la page de téléchargement officielle, puis basculer sur GitHub si le serveur est injoignable</td><td>Les deux sources permettent de détecter une nouvelle version et les accès nationaux ne dépendent plus de GitHub</td></tr>
<tr><td>Unifier la page de code UTF-8 et les retours CRLF dans les cinq .bat pour supprimer le texte illisible, détecter les droits administrateur au démarrage et demander l’élévation, avec cette exigence documentée</td><td>Les échecs de tâche planifiée affichent une raison lisible et des consignes claires en cas de droits insuffisants</td></tr>
<tr><td>Écrire le lanceur de maintien en vie en UTF-16LE avec BOM afin que WSH ne décode plus les chemins chinois en ANSI, évitant l’erreur 80070002 (node.exe introuvable)</td><td>La tâche planifiée démarre correctement le processus même sous un répertoire au nom chinois</td></tr>
<tr><td>Additionner les appels modèle de chaque tour depuis rawUsage.credit de WorkBuddy Code au lieu du seul appel le plus élevé par étape ; l’original_credit du quota gratuit reste à 0 comme dans le détail officiel</td><td>Une session de 21,9 M jetons passe de 36,20 à 578,15 crédits, conformément au détail officiel de WorkBuddy Code</td></tr>
<tr><td>Reconnaître également les messages utilisateur de WorkBuddy Code écrits après la balise de fermeture system-reminder, au lieu des seules balises user_query, afin de restaurer l’aperçu du dernier message et la catégorisation des messages utilisateur</td><td>Les cartes de session WorkBuddy Code affichent à nouveau la dernière question réelle</td></tr>
<tr><td>Associer chaque spawn à une session enfant via l’heure de la première requête et partager cette correspondance avec les responsables, les liens parent-enfant et les statuts</td><td>Fin des « Non attribué », des liens fictifs et du 11/11 « En cours »</td></tr>
<tr><td>Compter et afficher uniquement les éléments visibles dans les panneaux vides après filtrage, avec un délai de grâce de 8 secondes</td><td>Plus de « Chargement des détails de la flotte... » ni de compteur 0/11 contradictoire</td></tr>
<tr><td>Afficher les titres parent et enfant dans le bouton de session supérieur et ajouter « Revenir à la session parente... »</td><td>Contexte clair et retour en un clic</td></tr>
<tr><td>Supprimer les dernières chaînes de marque amont en huit langues, fusionner « Ouvrir dans le système » en « Ouvrir la session » et ajuster les cartes au contenu</td><td>Terminologie bdy cohérente, plus d’espace vide</td></tr>
<tr><td>Documentation</td><td>Ajouter les corrections et les informations de publication du 2026-12-05 et synchroniser les notes de Release et les deux pages d'accueil</td><td>Le journal des mises à jour correspond à ce qui a réellement été publié</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td>Ajout</td><td>Synchronisation contrôlée avec l'amont 0.90.1 : la carte Context du panneau Session peut être affichée ou masquée, le repli est animé et les lignes de commande repliées affichent leur description</td><td>Le panneau de session correspond à l'amont 0.90.1 et le nouveau réglage d'origine est conservé</td></tr>
<tr><td>Optimisation</td><td>Unifier la version 0.90.1 dans les macros de build, les documents en huit langues et les paquets publiés</td><td>La version locale reste synchronisée avec l'amont</td></tr>
<tr><td rowspan="2">Correction</td><td>Ancrer le graphique des 7 derniers jours sur le jour de l'hôte afin d'éviter un jour manquant lorsque la date du navigateur est décalée</td><td>Axe des dates et chiffres cohérents sur les hôtes distants ou conteneurisés</td></tr>
<tr><td>Empêcher les listes d'activité des fichiers et d'événements de contexte de la barre latérale de rebondir au défilement vers le haut</td><td>La position de défilement reste stable dans les panneaux étroits</td></tr>
<tr><td>Documentation</td><td>Synchroniser README, Wiki, journal des mises à jour et les deux pages d'accueil en huit langues vers 0.90.1</td><td>Toutes les entrées affichent la même version et les mêmes liens de téléchargement</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Ajout</td><td>Synchronisation contrôlée avec la version 0.90.0 en amont : section de contexte repliable, nombre de sous-agents, indicateurs d'étape et bouton Delta actif sur toute la ligne</td><td>Le panneau de session suit le comportement de la version 0.90.0 en amont, avec une adaptation minimale de l'hôte</td></tr>
<tr><td>Lecture des entrées context-usage natives de WorkBuddy Code, y compris la part de jetons skills, pour l'occupation réelle et la répartition en cinq catégories</td><td>Les sessions WorkBuddy Code affichent leur usage enregistré et leur part de skills, au lieu d'une estimation de longueur de texte</td></tr>
<tr><td>Optimisation</td><td>Unification de la version 0.90.0 dans les transformations de build, la documentation et les paquets publiés</td><td>La version locale reste alignée sur l'amont</td></tr>
<tr><td>Corrigé</td><td>Remplacer dans les invites de mise à jour et les documents de limites les formulations obsolètes sur la prise en charge des compétences dans WorkBuddy Code par la possibilité de mettre à jour la compétence dans les deux produits</td><td>Le texte public correspond à ce que les deux produits prennent réellement en charge</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Ajout</td><td>Synchronisation contrôlée avec l'amont 0.89.0 : intégrer le composant de contexte de session, les séries d'étapes et les métriques de débit et de taux de cache de la chronologie</td><td>Fonctionnalités alignées sur l'amont, en conservant les adaptations locales de crédits et de libellés</td></tr>
<tr><td>Unifier la version à 0.89.0 dans les macros de build, la documentation et le paquet de publication</td><td>Plus d'écart entre la version locale et celle de l'amont</td></tr>
<tr><td rowspan="2">Optimisation</td><td>Rapprocher l'interface de l'original : supprimer la carte de résumé de contexte propre à ce fork et ne garder que les adaptations d'hôte nécessaires</td><td>Interface conforme à l'amont 0.89.0, sans refonte supplémentaire</td></tr>
<tr><td>Remplacer l'ancienne page d'accueil GitHub Pages par le nouveau site de téléchargement et uniformiser les liens du site Web du dépôt, des README, du Wiki, du modèle d'issue et des notes de version vers cub3d-editor.cn/bdy-context/</td><td>GitHub et le site officiel affichent désormais la même version, et toutes les entrées mènent au même nouveau site</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="4">Ajout</td><td>Création de la page d'accueil du Wiki et initialisation de <code>.wiki.git</code>, 8 pages poussées</td><td>Home, Quick Start, Features, Credits and Tokens, FAQ, Security and Privacy, Development, Links : tout est complet</td></tr>
<tr><td>Ajout du workflow et de la configuration d'analyse CodeQL</td><td>Code scanning passe de Needs setup à configuré, exécution à chaque push, PR et tous les lundis</td></tr>
<tr><td>Vidéo de démonstration refaite en 1920×1080, 11 chapitres de visite automatique, sous-titres chinois, encodage VP9</td><td>552 images, 46 secondes, couverture complète : vue d'ensemble, Token, contexte actuel, chronologie, navigateur, événements, fichiers et commandes, flotte, analyses, paramètres, retour à la vue d'ensemble</td></tr>
<tr><td>Ajouter <code>LICENSE_zh.md</code>, traduction complète en chinois simplifié d'Apache 2.0 avec une mention indiquant que la version anglaise prévaut</td><td>Les lecteurs chinois peuvent lire la licence, la version anglaise restant la référence</td></tr>
<tr><td rowspan="3">Optimisation</td><td>Uniformisation des liens de démonstration vers le site officiel <code>#demo</code>, le texte ne code plus la version en dur</td><td>Entrée cohérente, la version est mise à jour à chaque publication</td></tr>
<tr><td>11 documents × 8 langues, soit 88 au total ; le fichier principal chinois n'a pas de suffixe, les versions étrangères ajoutent le suffixe de langue</td><td>Tous les documents proposent un changement de langue ; le code, les chemins, les commandes et les noms de code ne sont pas traduits</td></tr>
<tr><td>Traduire les notes de développement, le journal des modifications et 8 pages Wiki en sept langues (70 fichiers)</td><td>Toute la documentation du dépôt prend en charge huit langues</td></tr>
<tr><td>Correction</td><td>12 alertes CodeQL archivées par contexte : 10 proviennent de la bibliothèque standard intégrée, 2 concernent la validation du cache SHA-1 et le décodage des chemins multimédias locaux par <code>JSON.parse</code> dans le code du projet</td><td>Aucune alerte ouverte restante, les justifications sont consignées dans SECURITY.md, le code source n'est pas modifié pour préserver l'identité avec l'amont</td></tr>
<tr><td rowspan="2">Sécurité</td><td><code>bin/runtime/python/</code>, <code>upstream/</code>, <code>dist/</code> et <code>node_modules/</code> exclus du champ d'analyse</td><td>Le CPython intégré et l'instantané amont ne génèrent plus de faux positifs</td></tr>
<tr><td>Ajouter la mention de copyright de l'auteur original à l'annexe du <code>LICENSE</code> racine et de <code>LICENSE_zh.md</code>, et mettre à jour la liste de contrôle de publication dans les huit langues</td><td>L'attribution est complète et les fichiers de licence concordent avec les contrôles de publication</td></tr>
<tr><td rowspan="2">Documentation</td><td>Ajout de ce journal des mises à jour et intégration à la navigation du README</td><td>Les visiteurs GitHub peuvent y accéder depuis la page d'accueil</td></tr>
<tr><td>Ajouter à tous les README traduits les liens vers les nouveaux documents et la mention selon laquelle la licence anglaise prévaut</td><td>La page d'accueil de chaque langue mène aux nouveaux documents et à la traduction de la licence</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Ajout</td><td>Ajout de la chaîne de notification de mise à jour : le serveur vérifie releases/latest, cache d'une heure, et fournit une procédure de mise à jour manuelle en cas d'échec</td><td>La fiche d'information du plugin affiche l'état de mise à jour, le badge et le lien sont cohérents, plus de faux numéros de version</td></tr>
<tr><td>Ajout de la reconnaissance des sessions archivées : lecture seule des sessions archivées, comptage sur l'ensemble des archives</td><td>6 sessions archivées entièrement listées dans « Afficher uniquement les archives », plus d'omission dans la fenêtre de temps par défaut</td></tr>
<tr><td>Suppression</td><td>Suppression des paragraphes dupliqués dans les dix documents, le contenu redondant étant ramené à une source unique</td><td>Nombre total de lignes réduit, tous les liens résolubles</td></tr>
<tr><td rowspan="5">Optimisation</td><td>De la version amont 0.88.0, seuls 7 fichiers de zoom de la chronologie ont été portés, avec fusion de seulement deux lignes de texte</td><td>Fonction de zoom obtenue sans casser les adaptations locales des crédits et du texte</td></tr>
<tr><td>Uniformisation de la version : <code>package.json</code> comme source unique, macros de build et solution de repli côté serveur en dérivent</td><td>Les documents utilisent désormais des badges dynamiques, plus de numéro de version recopié à la main</td></tr>
<tr><td>Assouplissement du budget d'analyse du solde pour que le paramètre de délai d'attente prenne réellement effet, tri des token par priorité de compte</td><td>Le chemin d'échec inter-machines n'est plus un simple dépassement de délai générique</td></tr>
<tr><td>L'identité de l'instantané passe de l'id machine à la clé de compte ; seuls les comptes identiques la réutilisent</td><td>Fonctionnel pour le même compte sur une autre machine, sans mélange entre comptes différents sur la même machine</td></tr>
<tr><td>Le nom du produit est fixé à « Tableau de bord du contexte », le nom de code <code>bdy-context</code> n'est pas traduit dans les huit langues</td><td>L'interface affiche la traduction correspondante selon la langue, la fiche d'information du plugin affiche « Tableau de bord du contexte (bdy-context v…) »</td></tr>
<tr><td rowspan="4">Correction</td><td>Correction des erreurs 401 systématiques lors de la récupération du solde sur une autre machine : le <code>X-User-Id</code> du client réel provient de <code>account.uid</code> de <code>/console/accounts</code>, et non du <code>sub</code> du JWT</td><td>L'uid du compte est résolu avant la requête, avec repli sur le JWT uniquement en cas d'échec ; fonctionnel pour le même compte sur une autre machine</td></tr>
<tr><td>Correction de la remise à zéro du solde lors d'un échec d'actualisation : un instantané invalide ne remplace plus les données valides, <code>failureReason</code> est conservé</td><td>En cas d'échec de récupération, le dernier instantané local réussi s'affiche toujours, avec mention « non temps réel »</td></tr>
<tr><td>Correction du texte qui qualifiait systématiquement les échecs de récupération de « non connecté »</td><td>Remplacé par « solde du compte temporairement indisponible », la raison provenant fidèlement de <code>failureReason</code></td></tr>
<tr><td>Rectification de la formulation du pied de page Token : « estimé » est une heuristique locale, « réel » correspond à l'usage déjà enregistré des sessions locales</td><td>Réécriture uniforme dans les huit langues, avec assertion à la construction</td></tr>
<tr><td>Sécurité</td><td>Mise à jour de Vite et esbuild pour corriger 11 alertes de dépendances, paquet portable reconstruit</td><td>Aucune alerte de dépendance ouverte restante</td></tr>
<tr><td>Documentation</td><td>Réécriture intégrale et déduplication des dix documents, structure unifiée</td><td>Tous les liens résolubles</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="3">Ajout</td><td>Ajout de la commande <code>status</code> en lecture seule, avec erreur et sortie sur paramètre inconnu</td><td>La consultation de l'état du service, du port, du pid, de la persistance et de l'instantané ne déclenche aucune collecte</td></tr>
<tr><td>Ajout des statistiques de correspondance et de la liste obligatoire des transform à la construction</td><td>Toute réécriture sans correspondance interrompt la construction</td></tr>
<tr><td>Ajout de l'auto-guérison par empreinte de version pour le guard</td><td>Après mise à jour du code, le démon reconstruit lui-même le service, sans redémarrage manuel dans la session</td></tr>
<tr><td>Suppression</td><td>Suppression de la dépendance à la barre latérale droite de l'hôte d'origine</td><td>Les fichiers et dossiers sont ouverts par les programmes système, le texte est remplacé par « Ouvrir dans le système », plus de bouton inutile</td></tr>
<tr><td rowspan="5">Optimisation</td><td>Les répertoires de sessions suivent la configuration propre au produit et les enregistrements de la base de sessions, avec mémorisation des emplacements antérieurs aux changements de configuration</td><td>Plus d'analyse par devinette des répertoires</td></tr>
<tr><td>La persistance passe à un démon résident et une entrée de démarrage propres au projet</td><td>Le lanceur est nettoyé automatiquement après suppression de la compétence</td></tr>
<tr><td>Harmonisation de la géométrie de la fenêtre de liste et du paginateur</td><td>50 éléments par page, paginateur fixé en bas de la carte, défilement interne dans une grande fenêtre pour la liste</td></tr>
<tr><td>Tri de la liste du plus récent au plus ancien, affichage de l'heure réelle au survol, temps relatif remplacé par la durée d'activité</td><td>Les longues périodes d'inactivité ne comptent plus dans la durée d'exécution</td></tr>
<tr><td>Les horodatages suivent le format régional BCP47 selon la langue de l'interface</td><td>Chinois, anglais, japonais, allemand, etc. suivent chacun les usages locaux, le chronomètre relatif n'est pas affecté</td></tr>
<tr><td rowspan="6">Correction</td><td>Correction du menu déroulant des paramètres masqué par les boutons de la ligne suivante</td><td>Le contexte d'empilement de l'ancêtre est relevé, et non pas seulement le menu</td></tr>
<tr><td>Correction des commandes en arrière-plan toujours à 0</td><td>Analyse de <code>run_in_background</code> et transmission à travers les couches de collecte et de projection ; les 283 vraies commandes en arrière-plan s'affichent</td></tr>
<tr><td>Correction de l'absence de réaction au clic sur un fichier</td><td>Les réponses non-JSON ne sont plus avalées silencieusement, un message explicite s'affiche</td></tr>
<tr><td>Correction de l'impossibilité d'ouvrir la fenêtre du dossier</td><td>Suppression de <code>windowsHide</code> pour explorer, le dossier s'affiche normalement dans l'Explorateur de fichiers</td></tr>
<tr><td>Correction des chemins contenant <code>&amp;</code>, <code>%</code> ou <code>+</code> qui ne s'ouvraient pas</td><td>Les paramètres de requête ne sont décodés qu'une seule fois, plus de nom de fichier tronqué</td></tr>
<tr><td>Correction de l'ouverture impossible des extensions sans association comme <code>.md</code></td><td>Détection par le contenu : texte brut confié au Bloc-notes, dossiers et binaires aux programmes système</td></tr>
<tr><td>Documentation</td><td>Réécriture des dix documents de publication selon le code actuel, instructions d'entrée de l'IA unifiées en une commande fixe</td><td>Évite que l'IA épelle mal la commande ou comprenne mal le mécanisme de persistance</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="5">Ajout</td><td>Intégration de Node 22 et d'un Python 3.14 allégé dans le paquet portable, avec bibliothèque standard, DLL de dépendances et fichiers de licence</td><td>Aucune installation supplémentaire d'environnement d'exécution sur la machine cible</td></tr>
<tr><td>L'actualisation est divisée en couche autoritative temps réel, couche d'analyse historique et couche de référence du solde</td><td>Actualisation automatique rapide et précise, calibration assurée par l'actualisation manuelle</td></tr>
<tr><td>Analyse incrémentale au niveau des octets : cache par empreinte de fichier et décalage d'octets, traitement uniquement des nouvelles lignes complètes</td><td>Aucune lecture/écriture pour les sessions inchangées, le temps d'actualisation ne croît plus linéairement avec la durée des sessions</td></tr>
<tr><td>Vérification d'identité pour les crédits : clé de compte et derniers chiffres, fusion uniquement si le compte correspond</td><td>Plus de solde mélangé, que ce soit plusieurs comptes sur une machine ou un compte sur plusieurs machines</td></tr>
<tr><td>Ajout de <code>docs/EDGE-CASES.md</code> récapitulant sept catégories de cas limites et dix équivalences connues comme absentes</td><td>Un document autoritatif unique pour les limites</td></tr>
<tr><td>Suppression</td><td>Retrait des données locales réelles, des résidus de développement et des métadonnées de chemins absolus du paquet public</td><td>La copie publique ne contient aucune session personnelle ni chemin local</td></tr>
<tr><td rowspan="3">Optimisation</td><td>Nettoyage des anciens artefacts de construction, conservation uniquement de la fermeture accessible depuis l'entrée</td><td>Le répertoire de ressources passe de 275 fichiers à 31</td></tr>
<tr><td>Sur les machines lentes, le budget global est remplacé par deux budgets indépendants : analyse et requêtes</td><td>Plus de sortie silencieuse causée par un budget de requêtes épuisé par l'analyse</td></tr>
<tr><td>Persistance assurée par un démon Node résident, avec une entrée de démarrage à la connexion</td><td>Le service est relancé automatiquement après anomalie, et désinstallé après suppression de la compétence</td></tr>
<tr><td rowspan="4">Correction</td><td>Correction du retour répété en bas de liste lors du défilement vers le haut</td><td>Ancrage de défilement du navigateur désactivé, compensation de la liste limitée aux actualisations de données</td></tr>
<tr><td>Correction des erreurs 401 signalées à tort comme « dépassement du délai de l'API »</td><td>Le motif d'échec est renvoyé de façon structurée entre processus, avec code d'état et déclarations non sensibles</td></tr>
<tr><td>La vraie cause des 401 est identifiée : la passerelle reconnaît le client de bureau via le User-Agent</td><td>Plus de préfiltrage des identifiants selon aud/app_type ; avec les bons en-têtes, le solde réel est obtenu</td></tr>
<tr><td>Correction de la disparition des derniers chiffres du compte après un succès de cache et du signalement erroné d'incohérence</td><td>La branche d'instantané transmet à nouveau les derniers chiffres</td></tr>
<tr><td rowspan="2">Sécurité</td><td>Ajout d'un interrupteur de lecture automatique des identifiants, avec limites des données documentées dans COMPLIANCE.md</td><td>La lecture automatique de la mémoire des processus et des cookies du navigateur peut être désactivée en un clic</td></tr>
<tr><td>Nettoyage des chemins locaux, sessions personnelles et métadonnées d'emplacement absolu dans la copie publique</td><td>La livraison ne contient aucune information locale du développeur</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="6">Ajout</td><td>Paginateur unifié ajouté aux commandes, événements et fichiers, 50 éléments par page</td><td>Les longues listes peuvent être paginées, aucun vide sur les pages courtes</td></tr>
<tr><td>Collecte incrémentale en arrière-plan avec reprise après interruption</td><td>Le tableau de bord écoute d'abord le port, puis collecte en arrière-plan ; plus d'attente prolongée de la page</td></tr>
<tr><td>Lecture des avatars et pièces jointes multimédias : miniatures d'images, cartes de pièces jointes vidéo, routage multimédia local</td><td>Le contenu produit dans les sessions peut être prévisualisé directement</td></tr>
<tr><td>Filtre par produit : les deux, WorkBuddy uniquement, WorkBuddy Code uniquement</td><td>Le produit est déterminé par l'emplacement de stockage réel de la session, sans devinette d'après le répertoire de travail</td></tr>
<tr><td>Affichage de la progression de la collecte en haut de page, bouton d'actualisation rétabli lorsque le système est inactif</td><td>L'utilisateur voit s'il y a actualisation en cours ou si tout est synchronisé</td></tr>
<tr><td>Coloration syntaxique des commandes, correction des valeurs de retour et des noms de modèles</td><td>Le dépliage d'une commande montre la sortie réelle, le code de sortie et la durée, plus de « unknown »</td></tr>
<tr><td rowspan="2">Optimisation</td><td>Page de chargement locale générée pour éliminer le flash vide du premier écran</td><td>Progression affichée pendant le chargement, retrait automatique après montage</td></tr>
<tr><td>Données de session en couches : chargement des détails à la demande, index léger pour l'interrogation du premier écran</td><td>Volume du premier écran nettement réduit ; en cas de détails manquants, nouvelle tentative ou repli sur la source de vérité</td></tr>
<tr><td rowspan="4">Correction</td><td>Correction de la limite d'erreur globale déclenchée dès la première image à cause de champs manquants dans la projection, qui transformait toute la page en carte « Réessayer »</td><td>Valeurs nulles sûres complétées avant injection, sans modifier l'amont ni la structure de l'index</td></tr>
<tr><td>Correction du message « contenu complet introuvable dans les journaux » lors du dépliage des définitions d'outils</td><td>L'en-tête de l'outil et le corps système utilisent des seq différents, plus d'écrasement mutuel</td></tr>
<tr><td>Correction de l'affichage « aucune heure » dans la liste déroulante des sessions</td><td>Suppression du sentinelle d'horodatage hors limites, et refus des Date invalides côté front-end</td></tr>
<tr><td>Correction du blocage de la collecte qui arrêtait définitivement la mise à jour du tableau de bord</td><td>Délai d'attente ajouté aux requêtes réseau, progression par étape et chien de garde pour la collecte</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="3">Ajout</td><td>Index à deux niveaux <code>base-index.json</code> et couche légère <code>/live</code> ajoutés</td><td>Le premier écran lit les données de base, les niveaux profonds sont complétés ensuite ; le dépôt source ne contient pas de données locales</td></tr>
<tr><td>Prise en compte des métadonnées des sessions cloud (plus écrites par défaut dans les versions ultérieures)</td><td>Plus d'affichage vide lorsqu'il existe des enregistrements cloud</td></tr>
<tr><td>Correction des segments réels et du mode de calcul de la barre de temps</td><td>Axe horizontal et infobulles utilisent le même axe de temps cumulé</td></tr>
<tr><td>Suppression</td><td>Le solde du compte n'est plus recalculé par incrément local</td><td>Le solde provient uniquement de l'instantané de l'API, évitant les erreurs d'estimation</td></tr>
<tr><td rowspan="4">Optimisation</td><td>Suivi de l'amont jusqu'à la branche principale actuelle, validation un par un des ancres de construction</td><td>Les 42 ancres sont toutes intactes, les adaptations du produit n'ont pas été interrompues</td></tr>
<tr><td>Mise en cohérence de la mise en page écran large/écran étroit : disposition horizontale sur écran étroit, fenêtre de défilement fixe, espacement uniforme des cartes</td><td>Plus de débordement horizontal ni de grandes zones vides dans les cartes</td></tr>
<tr><td>Report un par un des correctifs purement esthétiques de l'amont, sans toucher aux refactorisations logiques</td><td>Proximité visuelle avec l'amont préservée, sans casser les adaptations existantes</td></tr>
<tr><td>Une actualisation est divisée en trois catégories de données de coûts différents ; l'analyse historique passe à l'incrément au niveau des octets</td><td>Les rôles de l'actualisation automatique et manuelle ne se chevauchent plus</td></tr>
<tr><td rowspan="2">Correction</td><td>Correction de l'arborescence qui comptait le contexte cumulé comme un nœud unique à plusieurs reprises</td><td>Un nœud par requête, statistiques et interface cohérentes</td></tr>
<tr><td>Correction de la part excessive des « autres dépenses » dans la carte des durées</td><td>Minutage selon les paires d'outils réelles, part réduite</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="2">Ajout</td><td>Forme du paquet portable définie : Node intégré, bouchon de données vide, trois points d'entrée par lots</td><td>Prêt à l'emploi après décompression, sans installation d'environnement par l'utilisateur</td></tr>
<tr><td>Complétion des métadonnées de publication de la compétence, de l'icône et de la description de version</td><td>Installable comme compétence WorkBuddy / WorkBuddy Code</td></tr>
<tr><td rowspan="2">Suppression</td><td>Suppression du réglage de fuseau horaire ajouté par la couche d'adaptation</td><td>Fonction absente de la version originale, remplacée par l'usage systématique du fuseau horaire local</td></tr>
<tr><td>Arrêt de l'étude des plugins, suppression des répertoires de recherche et des listes de candidats associés</td><td>Seul ce tableau de bord sera perfectionné par la suite</td></tr>
<tr><td rowspan="2">Optimisation</td><td>Personnalisation de la barre de défilement du thème</td><td>Plus de barre de défilement système épaisse et claire en thème sombre</td></tr>
<tr><td>Dictionnaire de la couche d'adaptation complété pour les huit langues</td><td>Paramètres, étiquettes, étapes de collecte et attributions suivent tous le changement de langue</td></tr>
<tr><td rowspan="3">Correction</td><td>Correction des valeurs de fuseau horaire invalides provoquant un plantage de la page, d'un changement de fuseau inefficace et du comptage erroné des sessions vides</td><td>Liste blanche, actualisation diffusée et fichiers à zéro événement ignorés</td></tr>
<tr><td>Correction des messages des sous-agents qui n'affichaient qu'un texte codé en dur</td><td>Les vrais messages sont analysés selon la sémantique originale ; sur 64 sous-sessions, 42 affichent le texte complet</td></tr>
<tr><td>Correction des trois interrupteurs d'entrée qui pouvaient être enregistrés sans effet</td><td>Visibilité synchronisée au niveau de l'hôte ; après masquage, retour automatique à une page visible</td></tr>
<tr><td rowspan="3">Sécurité</td><td>Ajout d'un interrupteur de lecture automatique des identifiants</td><td>Une fois désactivé, aucun accès automatique aux identifiants</td></tr>
<tr><td>Ajout de COMPLIANCE.md précisant les limites fonctionnelles, les frontières des données, les chemins des identifiants et la liste de veto absolu</td><td>Toute modification ultérieure passe d'abord le contrôle de conformité</td></tr>
<tr><td>Suppression des termes absolus comme « meilleur » ou « ⭐ » dans la fiche d'information du plugin, attribution amont et icône d'origine conservées</td><td>S'agit d'une compétence WorkBuddy / WorkBuddy Code, plus de slogan promotionnel DSH</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="5">Ajout</td><td>Connexion à la véritable API des crédits, récupération du solde du compte courant depuis la session de bureau locale</td><td>Le solde provient de l'API officielle en lecture seule, plus d'instantané codé en dur</td></tr>
<tr><td>Reconstruction de l'explorateur de contexte selon le contrat de l'amont</td><td>Le prompt système et les définitions d'outils affichent le vrai contenu, dépliable pour vérification</td></tr>
<tr><td>Page de paramètres refaite selon la structure originale</td><td>Fiche d'information du plugin amont utilisée, contenu de débogage retiré du premier écran</td></tr>
<tr><td>Chaîne d'identifiants unifiée et dégradation honnête</td><td>En l'absence d'identifiants utilisables, affichage « solde indisponible » et consommation cumulée locale</td></tr>
<tr><td>Pagination et menu de session unifiés pour les commandes, événements et fichiers</td><td>Toutes les longues listes disposent d'un contrôle de pagination</td></tr>
<tr><td>Suppression</td><td>Suppression de l'instantané de solde codé en dur et des paramètres de débogage</td><td>Dégradation fidèle en cas d'échec de récupération, aucun solde falsifié</td></tr>
<tr><td>Optimisation</td><td>La sémantique de coût est remplacée dans son ensemble par une sémantique de crédits</td><td>Interface, statistiques et événements sont exprimés en crédits, plus de prix en monnaie réelle</td></tr>
<tr><td rowspan="3">Correction</td><td>Correction de « plus de mille autres éléments » dans l'arborescence, de la part excessive des autres dépenses dans la carte des durées et du double signe pourcentage lors d'un succès de cache</td><td>Statistiques cohérentes avec le mode de calcul de l'amont</td></tr>
<tr><td>Correction de l'absence de réaction au changement de plage de dates</td><td>Chaînes prédéfinies et dates personnalisées traitées selon la sémantique de fenêtre de l'amont</td></tr>
<tr><td>Correction de la dérive automatique de la liste déroulante des sessions</td><td>L'état de sélection passe de l'indice de tableau à l'id de session</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>Type</th><th>Action</th><th>Résultat</th></tr>
<tr><td rowspan="3">Ajout</td><td>Commande Node sans dépendance et point d'entrée de compétence ajoutés</td><td>Lecture locale des enregistrements de sessions des deux hôtes</td></tr>
<tr><td>Maintien du texte original de la licence amont, avec ajout d'une note d'attribution</td><td>Obligations Apache-2.0 et déclaration de modification complètes</td></tr>
<tr><td>Ouverture, arrêt et contrôle de santé en un clic ajoutés</td><td>Le tableau de bord peut être ouvert directement dans le navigateur local</td></tr>
<tr><td>Suppression</td><td>Abandon de la solution de tableau de bord monofichier dessiné à la main</td><td>Les fichiers d'interface amont sont conservés tels quels, les données étant adaptées via la couche hôte</td></tr>
<tr><td rowspan="2">Optimisation</td><td>Rétablissement des animations et de la barre de défilement par défaut de l'amont</td><td>Comportement d'interaction identique à la version originale</td></tr>
<tr><td>Transformation du plugin dsh-context en tableau de bord du contexte local pour WorkBuddy / WorkBuddy Code</td><td>Squelette de l'interface amont conservé ; hôte, source de données, sémantique de coût et interactions système remplacés</td></tr>
<tr><td rowspan="3">Correction</td><td>Correction des titres de session anormaux, de la fusion de tous les sous-agents, de la perte des chemins à barres obliques inverses et de la troncature du nombre de requêtes</td><td>Plage par défaut étendue à 365 jours et 600 sessions, titres et chemins normaux</td></tr>
<tr><td>Correction des changements de modèle affichés comme points d'interrogation, du panneau d'événements vide et des cartes de statistiques à zéro</td><td>Injections, changements, durées et statistiques d'outils restaurés depuis les enregistrements bruts</td></tr>
<tr><td>Correction des détails d'étape vides et de l'impossibilité de revenir au mode du graphique de tendance</td><td>Contrat seq et interrupteur de vue d'ensemble par défaut corrigés</td></tr>
</table>
