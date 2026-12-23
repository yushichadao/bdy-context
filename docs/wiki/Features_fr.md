# Fonctionnalités du tableau de bord
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| Carte | Question à laquelle elle répond |
| --- | --- |
| Statistiques de contexte / Statistiques de jetons | Combien de contexte une session a utilisé, et la part occupée par le prompt système, les définitions d'outils, les messages utilisateur, le contenu injecté, les réponses de l'assistant et les résultats d'outils. |
| Contexte actuel | Ce qui se trouve dans la fenêtre du modèle à cet instant ; la barre empilée montre l'occupation de chaque élément par rapport à la fenêtre complète. |
| Chronologie du contexte | De combien chaque requête a fait croître la fenêtre, et à quelle étape la compaction, l'élagage, l'injection de compétences et les changements de modèle ont eu lieu. |
| Explorateur de contexte | Le texte original de n'importe quelle étape, avec les paramètres d'outils, les résultats d'outils et les réponses de l'assistant pouvant être dépliés et vérifiés. |
| Événements / Activité des fichiers / Exécution de commandes | Quels fichiers l'Agent a lus ou écrits, quelles commandes il a exécutées et quels en ont été les résultats. |
| Flotte et analyses | Quelle est la relation entre l'Agent actuel, son parent et ses sous-agents ; comment le contexte évolue lorsque plusieurs sessions sont examinées ensemble. |

## Détails de lecture

- Le tableau de bord permet de basculer entre WorkBuddy, WorkBuddy Code ou les deux combinés.
- Les titres et chemins des sessions proviennent des valeurs réelles du transcript ; les barres obliques inverses de Windows sont conservées intactes.
- Les sous-agents ne sont pas listés comme des sessions distinctes, mais sont entièrement conservés dans la chronologie, les statistiques et la vue flotte.
- Les longues listes affichent 50 éléments par page ; la fenêtre de liste est fixée à la hauteur du viewport avec défilement interne, et le paginateur est collé au bas de la carte.
- Les horodatages sont localisés selon la langue du navigateur ; la durée d'activité utilise un format illimité `H:MM:SS`, sans comptage au-delà de 30 minutes d'inactivité.
- La chronologie prend en charge le zoom par molette et l'ajustement à la largeur.

L'origine des détails de l'interface est expliquée dans `docs/DIFFERENCES.md` du dépôt.

Retour à l'[accueil du Wiki](Home).
