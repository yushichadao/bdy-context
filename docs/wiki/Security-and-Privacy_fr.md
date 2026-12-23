# Sécurité et confidentialité
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Champ de lecture

Le Tableau de bord du contexte est un outil local : analyse et affichage ont lieu sur la machine. Il ne lit que trois catégories de données :

1. Les fichiers de session JSONL générés localement par WorkBuddy / WorkBuddy Code, en lecture seule, sans modification du contenu d'origine.
2. La consommation de crédits de la table `session_usage` dans `~/.workbuddy/workbuddy.db`, ouverte en lecture seule.
3. Le solde du compte actuellement connecté via l'interface officielle des crédits de workbuddy.cn, en requête en lecture seule.

Le contenu des sessions, les chemins de fichiers, l'historique des commandes, les cookies et les Token ne sont pas téléversés vers un serveur externe, ni écrits hors du projet. La seule requête sortante est le point 3.

## Traitement des données sensibles

Le chemin automatique de consultation du solde lit le token ou le cookie du domaine workbuddy.cn du compte déjà connecté sur la machine, uniquement pour cette requête : rien n'est écrit sur disque, ni dans les journaux, ni transmis à l'externe. Définir `WORKBUDDY_NO_AUTO_CREDENTIALS=1` désactive le chemin automatique.

Le service local n'écoute que l'adresse de boucle locale, sans ouverture sur le réseau externe. L'entrée d'ouverture de fichier système ne traite que les chemins locaux cliqués par l'utilisateur et n'envoie leur contenu à aucun serveur.

## Mesures de renforcement

- Lorsque le tableau de bord n'est pas utilisé, exécutez `node bin/cli.mjs stop`.
- Pour désactiver complètement la surveillance résidente, exécutez `node bin/cli.mjs keepalive off`.
- Avant de partager le répertoire, vérifiez qu'aucune donnée de session réelle ne se trouve dans `app/data/`.
- Lors d'une construction depuis les sources, vérifiez que le hachage de l'arbre `upstream/` n'a pas été modifié ; la valeur de référence figure dans `docs/PUBLISHING.md` du dépôt.

## Signaler un problème de sécurité

Privilégiez le signalement privé via https://github.com/yushichadao/bdy-context/security/advisories/new. Les issues publiques sont réservées aux problèmes non sensibles ; ne collez pas de vrais Token, cookies, contenus de session ou chemins locaux.

Retour à l'[accueil du Wiki](Home).
