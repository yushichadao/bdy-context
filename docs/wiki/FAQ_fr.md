# Questions fréquentes
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Est-ce une version officielle de dsh-context ?

Non. C'est une version portée du projet dsh-context, maintenue par yushichadao. Le numéro de version suit les publications amont, mais n'implique pas de soutien de l'amont. Le copyright amont appartient à bowenliang123, sous licence Apache-2.0.

## Quels systèmes sont pris en charge ?

Uniquement Windows desktop avec WorkBuddy / WorkBuddy Code. macOS, Linux et un déploiement purement navigateur ne sont pas pris en charge.

## Les données sont-elles téléversées ?

Non. Les sessions, fichiers, commandes et identifiants ne sont traités que sur la machine. La seule requête sortante concerne la consultation du solde ; le contenu des sessions, les Token, les cookies et les chemins locaux ne sont pas envoyés à un serveur externe.

## Pourquoi certains répertoires de sessions ne sont-ils pas détectés ?

Les répertoires à analyser sont résolus par le programme à partir de la configuration du produit et de la base de sessions ; il ne devine pas et n'effectue pas de recherche sur tout le disque. Un ancien répertoire déplacé avant l'installation de la compétence, sans trace laissée par le produit, ne peut pas être retrouvé automatiquement : il doit être ajouté explicitement dans `session-roots.txt`. Ce fichier contient des chemins locaux et est exclu par .gitignore.

## Pourquoi les crédits affichent-ils « indisponible » ?

Cela peut venir d'identifiants illisibles, d'un refus de l'interface, d'un instantané inter-machines rejeté ou d'un réseau inaccessible. Le tableau de bord n'invente pas de chiffres. La vraie raison figure dans le motif d'échec, sans être réduite à « non connecté ».

## Comment mettre à jour ?

Téléchargez un nouveau paquet portable sur https://github.com/yushichadao/bdy-context/releases/latest, décompressez-le et remplacez l'ancien. Le script `bin/lib/update-check.mjs` du dépôt vérifie releases/latest de ce dépôt, et la fiche d'information du plugin affiche un badge de mise à jour.

## Pourquoi une fonctionnalité de l'amont est-elle absente ?

Les préfixes et suffixes du prompt système, l'incrément côté serveur et le panneau Context de la barre latérale droite, qui dépendent de DeepSeek Harness, n'ont pas été portés. Pour la liste complète des limites, voir `docs/EDGE-CASES.md` dans le dépôt.

Retour à l'[accueil du Wiki](Home).
