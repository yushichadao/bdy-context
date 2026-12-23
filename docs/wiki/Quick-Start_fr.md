# Démarrage rapide
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Téléchargement

Le paquet portable n'a besoin d'aucune installation : la machine cible n'a pas à installer Node, Python, npm ou node_modules. Node 22 et un Python 3.14 allégé sont intégrés ; le PATH système n'est pas lu et le registre n'est pas modifié.

Téléchargez `bdy-context-v0.99.0.zip` sur https://github.com/yushichadao/bdy-context/releases/latest et décompressez-le dans le répertoire de votre choix. Le répertoire `app/data/` du paquet ne contient qu'un bouchon vide, sans aucun contenu de session.

## Ouvrir le tableau de bord

Deux méthodes :

1. Placez le répertoire dans le répertoire skills de WorkBuddy / WorkBuddy Code et dites « ouvre le tableau de bord du contexte ». L'IA suit les instructions de `SKILL.md`.
2. Sous Windows, double-cliquez sur `打开看板.bat`.

Commande équivalente, `SKILL_DIR` étant le répertoire racine de la compétence :

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` collecte d'abord les données si aucun instantané local n'existe, puis démarre le service en arrière-plan et ouvre le navigateur ; un instantané existant est réutilisé directement, et le service effectue une actualisation incrémentale selon les changements du transcript pendant son fonctionnement. Si le port est occupé, un port libre est choisi automatiquement.

## Arrêt et persistance

- `stop` : n'arrête que le service courant, en conservant la tâche planifiée.
- `keepalive off` : supprime la tâche planifiée Windows et arrête le service.
- La persistance dépend des droits de l'utilisateur courant : elle échoue si une stratégie d'entreprise désactive `schtasks.exe` ou `wscript.exe`, si le service du Planificateur de tâches est désactivé ou si l'utilisateur n'est pas connecté.

Pour la liste complète des commandes et le dépannage, voir `docs/OPERATIONS.md` dans le dépôt.

Retour à l'[accueil du Wiki](Home).
