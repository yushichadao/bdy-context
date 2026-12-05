# Description du projet

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document présente le positionnement, l'identité, les capacités principales, les limites et un aperçu de la licence de bdy-context. Les mécanismes d'exécution figurent dans [OPERATIONS_fr.md](./OPERATIONS_fr.md), les différences avec la version d'origine dans [DIFFERENCES_fr.md](./DIFFERENCES_fr.md), les informations amont dans [UPSTREAM_fr.md](./UPSTREAM_fr.md) et les limites de conformité dans [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).


## 2026-12-05 Mise à jour du statut

Le positionnement, les limites de capacité et l'attribution de licence décrits ici ne changent pas. Les modifications du 12.5 ne corrigent que des implémentations dans des capacités existantes : les crédits CodeBuddy additionnent tous les `rawUsage.credit` avec `original_credit` du quota gratuit consigné à 0, symétrique avec la lecture directe de `session_usage.credit_json` par WorkBuddy ; la vérification des mises à jour ajoute une source autohébergée ; les cinq `.bat` exigent les droits administrateur et le script de maintien en vie utilise UTF-16LE. La version du projet reste 0.90.1 et le paquet de compétence est en 0.90.5. Voir [DIFFERENCES.md](./DIFFERENCES_fr.md) et [EDGE-CASES.md](./EDGE-CASES_fr.md).

## Identité

| Élément | Contenu |
| --- | --- |
| Nom de produit public | Tableau de bord du contexte ; l'interface affiche la traduction correspondante en huit langues |
| Nom de code | bdy-context, conservé en anglais dans toutes les langues, utilisé comme nom de compétence, nom de répertoire et nom de commande |
| Version | Définie par `package.json`, synchronisée avec les publications amont de dsh-context |
| Mainteneur | yushichadao |
| Dépôt | https://github.com/yushichadao/bdy-context |
| Licence | Apache License 2.0, Copyright 2026 yushichadao |
| Amont | Projet dsh-context de bowenliang123, sous Apache-2.0 |
| Périmètre pris en charge | WorkBuddy / CodeBuddy sur ordinateur de bureau Windows |

Ce projet est un tableau de bord du contexte local autonome, qui lit directement les fichiers de session générés par WorkBuddy / CodeBuddy sur la machine. Le paquet portable intègre les composants d'exécution nécessaires : il suffit de l'extraire pour l'ouvrir, sans installer d'environnement de développement.

L'interface provient du projet open source dsh-context ; sa provenance et son attribution sont décrites dans [UPSTREAM_fr.md](./UPSTREAM_fr.md).

## Capacités principales

Analyse du contexte : statistiques, anneau de jetons, barre empilée du contexte actuel, tendances, explorateur, événements, activité des fichiers, exécution de commandes, flotte et analyses.

Adaptation des données : collecte par défaut des 365 derniers jours et de 600 sessions au maximum. Les requêtes des sous-agents sont intégrées à la session parente et la vue flotte conserve l'intégralité des messages. Les racines d'analyse suivent la configuration du produit et la base de sessions, sans deviner de répertoires par IA ni recherche sur tout le disque.

Critère des crédits : la consommation historique est attribuée à chaque requête dans les enregistrements de la base de données locale ; le solde est obtenu via l'interface officielle en lecture seule et fait l'objet d'une vérification d'identité avec la consommation locale, liée au compte plutôt qu'à l'identifiant de la machine ; s'il est introuvable, l'affichage indique « indisponible » et aucun chiffre n'est inventé.

Caractère local : sessions, fichiers, commandes et identifiants ne sont traités que sur la machine, sans envoi vers l'extérieur. La seule requête sortante est la consultation du solde.

Portable sans installation : le paquet Release intègre Node 22, le runtime Python 3.14 allégé, le collecteur, l'assistant de crédits et le tableau de bord préconstruit ; le dépôt source permet de reconstruire le front-end avec npm.

Exploitation : `open` collecte, démarre le service et ouvre le navigateur en une seule commande ; `stop` arrête le service ; `keepalive` gère le maintien en vie par tâche planifiée Windows. Les commandes et le dépannage figurent dans [OPERATIONS_fr.md](./OPERATIONS_fr.md).

## Limites d'utilisation

Le tableau de bord s'adresse à WorkBuddy / CodeBuddy sur ordinateur de bureau Windows. La première ouverture nécessite la lecture des sessions locales ; la consultation du solde est désactivée par défaut et n'accède à l'interface officielle en lecture seule qu'après activation. Le maintien en vie par tâche planifiée dépend des droits de l'utilisateur courant ; l'interface affiche un message en cas d'échec d'enregistrement.

D'autres cas limites et leurs causes sont décrits dans [EDGE-CASES_fr.md](./EDGE-CASES_fr.md).

## Arborescence

| Chemin | Rôle |
| --- | --- |
| `upstream/` | Instantané du code source du projet dsh-context, conservé tel quel, non modifié directement ; hachage de l'arborescence dans [PUBLISHING_fr.md](./PUBLISHING_fr.md) |
| `shims/` | Substituts minimaux des dépendances privées amont et mapping des formes de données |
| `app/` | Coquille hôte, injection des données, réponses API dans la page et variables de conception |
| `adapters/` | Compétences et commandes natives propres à WorkBuddy / CodeBuddy ; `install` copie SKILL.md et les fichiers de commande depuis ce répertoire |
| `commands/` | Source des modèles de commandes, dont le contenu diffère de `adapters/codebuddy/commands/` ; l'installation réelle utilise les fichiers sous adapters |
| `bin/` | Collecteur, CLI, surveillance, ouverture système ; `bin/runtime/` contient les runtimes Node et Python intégrés |
| `dist/web/` | Entrée statique ; le bundle est généré par la construction et fourni avec la Release |
| `public/` | Ressources statiques du logo |
| `docs/` | Documentation du projet, des différences, des cas limites, de l'exploitation, de l'amont et de la publication |
| `landing.html` | Page de présentation autonome, contenue dans un seul fichier |
| `*.bat` | Ouverture, arrêt, maintien en vie et installation en un clic sous Windows |
| `session-roots.example.txt` | Exemple de configuration explicite des répertoires de sessions |
| `LICENSE` / `NOTICE.md` | Licence du projet, attribution amont et description des modifications |

## Licence et composants tiers

- Ce projet : Apache License 2.0, texte intégral dans le fichier `LICENSE` à la racine.
- Amont dsh-context : Apache License 2.0, Copyright 2025 bowenliang123, texte intégral dans `upstream/LICENSE`. L'attribution et la description des modifications figurent dans [NOTICE_fr.md](../NOTICE_fr.md).
- Runtime Node.js 22 : `bin/runtime/node.exe`, fourni avec le dépôt et la Release ; licence dans `bin/runtime/NODE-LICENSE`.
- Runtime Python 3.14 allégé : `bin/runtime/python/`, fourni avec le dépôt et la Release ; contient uniquement la bibliothèque standard et l'extension pywin32 utilisées par l'assistant de crédits ; licences dans `LICENSE.txt` et `site-packages/win32/License.txt` sous ce répertoire.
- Dépendances de construction : React, Vite, Tailwind CSS, Shiki, etc., nécessaires uniquement pour modifier le front-end et le reconstruire ; `node_modules` n'est pas distribué avec le paquet portable.
- Ressources d'icônes : les identifiants WorkBuddy / CodeBuddy / Tencent Cloud sont des éléments destinés à l'affichage local ; le personnage de baleine amont est conservé avec l'œuvre amont et n'est pas une marque de ce projet. Les contraintes d'image et de textes figurent dans [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).
