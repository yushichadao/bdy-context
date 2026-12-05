# Tableau de bord du contexte · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![Dernière version](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Voir la démonstration réelle](https://cub3d-editor.cn/bdy-context/#demo)

Tableau de bord du contexte local pour WorkBuddy / CodeBuddy sur Windows. Il transforme les sessions JSONL générées par ces deux outils sur votre machine en un panneau lisible, répondant à trois questions : que transporte actuellement l'Agent, d'où vient ce contenu et comment est-il utilisé.

L'interface est disponible en huit langues : chinois simplifié, anglais, japonais, espagnol, français, allemand, russe et portugais. L'analyse des sessions est entièrement effectuée sur votre machine, aucun compte n'est nécessaire et le contenu des sessions n'est jamais envoyé à un serveur externe.


## 2026-12-05 Mise à jour

- Deux téléchargements : paquet portable `bdy-context-v0.90.1.zip` et paquet de compétence `bdy-context-skill-bootstrap-v0.90.5.zip`, tous deux sur l'accueil du dépôt, GitHub Pages et le site officiel. La version du projet reste 0.90.1 et le paquet de compétence est en 0.90.5.
- Base des crédits : CodeBuddy additionne désormais `rawUsage.credit` de tous les appels de modèle d'un tour et consigne `original_credit` du quota gratuit à 0 selon le détail officiel ; une session de 21,9 M de jetons passe de 36,20 à 578,15, symétrique avec WorkBuddy qui lit `session_usage.credit_json` directement.
- La vérification des mises à jour ajoute une source autohébergée et replie sur GitHub si elle est inaccessible ; les cinq `.bat` doivent s'exécuter en administrateur ; le script de maintien en vie utilise maintenant UTF-16LE, donc les chemins chinois ne posent plus de problème. Voir [TIMELINE](./docs/TIMELINE_fr.md).

## Contenu du tableau de bord

| Carte | Question à laquelle elle répond |
| --- | --- |
| Statistiques de contexte / Statistiques de jetons | Combien de contexte une session a utilisé, et la part occupée par le prompt système, les définitions d'outils, les messages utilisateur, le contenu injecté, les réponses de l'assistant et les résultats d'outils. |
| Contexte actuel | Ce qui se trouve dans la fenêtre du modèle à cet instant ; la barre empilée montre l'occupation de chaque élément par rapport à la fenêtre complète. |
| Chronologie du contexte | De combien chaque requête a fait croître la fenêtre, et à quelle étape la compaction, l'élagage, l'injection de compétences et les changements de modèle ont eu lieu. |
| Explorateur de contexte | Le texte original de n'importe quelle étape, avec les paramètres d'outils, les résultats d'outils et les réponses de l'assistant pouvant être dépliés et vérifiés. |
| Événements / Activité des fichiers / Exécution de commandes | Quels fichiers l'Agent a lus ou écrits, quelles commandes il a exécutées et quels en ont été les résultats. |
| Flotte et analyses | Quelle est la relation entre l'Agent actuel, son parent et ses sous-agents ; comment le contexte évolue lorsque plusieurs sessions sont examinées ensemble. |

Le tableau de bord permet de basculer entre WorkBuddy, CodeBuddy ou les deux combinés. Les titres et chemins des sessions proviennent des enregistrements locaux, et les sous-agents sont entièrement conservés dans la chronologie, les statistiques et la vue flotte.

Le contexte actuel privilégie l'utilisation réelle enregistrée par WorkBuddy / CodeBuddy ; dans les nouvelles sessions CodeBuddy, les jetons skills sont comptés dans leur propre catégorie.

## Démarrage rapide

Le paquet portable fonctionne dès l'extraction, sans installation supplémentaire de Node, Python ou npm. Le paquet de publication ne contient que des données factices et aucun contenu de session réel.

[Télécharger le dernier paquet portable](https://github.com/yushichadao/bdy-context/releases/latest) (pointe toujours vers la dernière version), ou consulter la [page des Releases](https://github.com/yushichadao/bdy-context/releases) pour l'historique des versions.

[Télécharger le package de skill (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip) (pour la place de marché ou un répertoire skills local ; le paquet portable est téléchargé et vérifié au premier lancement).

1. Laisser l'IA l'ouvrir : placez le répertoire dans le répertoire skills de WorkBuddy / CodeBuddy et dites « ouvre le tableau de bord du contexte ».
2. Ouvrir manuellement : sur Windows, double-cliquez sur `打开看板.bat`.
   > Autorisations : les cinq fichiers `.bat` doivent être exécutés en tant qu’administrateur. Les scripts détectent le niveau de privilège et demandent l’élévation ; confirmez l’invite UAC. Un refus empêche l’installation et le maintien en vie, mais le tableau de bord reste ouvrable manuellement via la CLI.

Une fois le service démarré, le navigateur ouvre automatiquement la page locale. La première exécution génère un instantané des sessions sur votre machine ; les ouvertures suivantes le réutilisent directement. Si le port est occupé, un port libre est choisi automatiquement.

## Sessions et crédits

Par défaut, le tableau de bord lit les 365 derniers jours et jusqu'à 600 sessions ; la plage peut être ajustée au démarrage. Il ne lit que les transcripts locaux et ne modifie pas les fichiers de session d'origine.

Les valeurs prompt / output enregistrées dans une session sont affichées telles quelles ; les éléments constitutifs sont reconstruits par estimation locale. Les deux approches sont étiquetées séparément et jamais mélangées.

Les crédits se composent de deux parties : la consommation historique provient de la base de données locale, attribuée par requête ; le solde du compte provient de l'interface officielle en lecture seule. Lorsque le solde ne peut pas être récupéré, l'interface affiche « indisponible ». Pour désactiver la lecture automatique des identifiants, voir [SECURITY_fr.md](./SECURITY_fr.md).

Les fichiers et répertoires d'une session peuvent être ouverts avec des programmes locaux : les répertoires avec l'Explorateur de fichiers, le texte et le code avec le Bloc-notes, et les autres fichiers avec le programme par défaut du système.

## Navigation dans la documentation

| Document | Contenu |
| --- | --- |
| [PROJECT_fr.md](./docs/PROJECT_fr.md) | Positionnement du projet, capacités, limites et aperçu de la licence |
| [OPERATIONS_fr.md](./docs/OPERATIONS_fr.md) | Démarrage, maintien en vie, arrêt et dépannage |
| [DIFFERENCES_fr.md](./docs/DIFFERENCES_fr.md) | Origine de l'interface et notes de conception |
| [EDGE-CASES_fr.md](./docs/EDGE-CASES_fr.md) | Cas limites |
| [UPSTREAM_fr.md](./docs/UPSTREAM_fr.md) | Projet amont et attribution de la licence |
| [PUBLISHING_fr.md](./docs/PUBLISHING_fr.md) | Vérifications avant publication et informations de version |
| [SECURITY_fr.md](./SECURITY_fr.md) / [COMPLIANCE_fr.md](./COMPLIANCE_fr.md) / [CONTRIBUTING_fr.md](./CONTRIBUTING_fr.md) | Sécurité et confidentialité, conformité et contribution |
| [NOTICE_fr.md](./NOTICE_fr.md) | Attribution amont, notes d'adaptation et licences des composants tiers |
| [TIMELINE_fr.md](./docs/TIMELINE_fr.md) | Journal des mises à jour : les étapes importantes, du plus récent au plus ancien |
| [DEVELOPMENT_fr.md](./docs/DEVELOPMENT_fr.md) | Notes de développement : raisons du portage, approche technique et difficultés rencontrées |

Le nom de code du projet est bdy-context et son nom public est « Tableau de bord du contexte ». L'interface provient du projet open source dsh-context, dont le copyright appartient à bowenliang123 ; cette version adaptée est maintenue par yushichadao et utilise également la licence Apache-2.0. Le texte de licence fait foi dans sa version originale anglaise [LICENSE](./LICENSE) ; la traduction chinoise figure dans [LICENSE_zh.md](./LICENSE_zh.md) ; en cas de divergence, la version anglaise prévaut. L'attribution et les composants tiers sont listés dans [NOTICE_fr.md](./NOTICE_fr.md).

Les issues et les pull requests sont les bienvenues : https://github.com/yushichadao/bdy-context
