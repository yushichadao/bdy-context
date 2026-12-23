# Wiki du Tableau de bord du contexte
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Le Tableau de bord du contexte est un tableau de bord local pour WorkBuddy / WorkBuddy Code sur Windows, porté depuis le projet dsh-context de bowenliang123. Son nom public est « Tableau de bord du contexte » ; l'interface affiche la traduction correspondante en huit langues : 简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português. Le nom de code bdy-context est un identifiant technique, conservé en anglais dans toutes les langues, utilisé comme nom de compétence, de répertoire et de commande. La version actuelle est v0.99.0 ; le numéro suit les publications amont de dsh-context. Ce projet n'est pas une version officielle de dsh-context et n'implique aucun soutien de l'amont.

## Accès rapide

| Accès | Adresse |
| --- | --- |
| Site officiel | https://cub3d-editor.cn/bdy-context/ |
| Dépôt | https://github.com/yushichadao/bdy-context |
| Téléchargement du paquet portable | https://github.com/yushichadao/bdy-context/releases/latest |
| Sécurité et confidentialité | https://github.com/yushichadao/bdy-context/security |

## Navigation du Wiki

- [Démarrage rapide](https://github.com/yushichadao/bdy-context/wiki/Quick-Start) : téléchargement, installation, ouverture du tableau de bord, arrêt et persistance.
- [Fonctionnalités du tableau de bord](https://github.com/yushichadao/bdy-context/wiki/Features) : les six catégories de cartes, la bascule entre hôtes, le traitement des sessions et des sous-agents.
- [Crédits et Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens) : les deux conventions d'estimation et d'usage réel, la source du solde et l'interrupteur de désactivation.
- [Questions fréquentes](https://github.com/yushichadao/bdy-context/wiki/FAQ) : prise en charge, limites des données, numéros de version, mises à jour et dépannage.
- [Sécurité et confidentialité](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy) : champ de lecture, traitement des données sensibles, point de signalement des vulnérabilités.
- [Développement et publication](https://github.com/yushichadao/bdy-context/wiki/Development) : construction depuis les sources, contraintes du transform, Release et frontière avec l'amont.
- [Liens connexes](https://github.com/yushichadao/bdy-context/wiki/Links) : site officiel, dépôt, Releases, projet amont et licences.

## Que fait-il

Il convertit les sessions JSONL générées localement par les deux outils en un panneau lisible, qui répond à trois questions : que transporte actuellement l'Agent, d'où vient ce contenu et comment est-il utilisé. L'analyse, les statistiques et l'affichage ont tous lieu sur la machine ; la seule requête sortante concerne la lecture du solde du compte courant de l'utilisateur.
- Le 23.12, la version a été alignée sur v0.99.0 de l’amont et WorkBuddy Code est devenu le nom public ; un numéro séquentiel dans les noms temporaires de `writeAtomic` a supprimé la course rename ENOENT lors des écritures de détails concurrentes. Les clés techniques fixes (dossiers, processus, variables d’environnement et chemins de journaux) restent compatibles.

## Prise en charge

Uniquement WorkBuddy / WorkBuddy Code sur le bureau Windows. macOS, Linux et un déploiement purement navigateur ne sont pas pris en charge ; un déploiement web ne dispose pas non plus de la capacité d'ouverture par les programmes système locaux.
