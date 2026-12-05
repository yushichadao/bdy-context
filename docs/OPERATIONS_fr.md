# Manuel d'exploitation

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document décrit, sur la base du code réel, les mécanismes de démarrage, de maintien en vie, d'arrêt, de dépannage, de collecte, d'identifiants de crédits et d'ouverture système ; il en constitue la référence unique. Les capacités du produit figurent dans [README_fr.md](../README_fr.md), les différences avec la version d'origine dans [DIFFERENCES_fr.md](./DIFFERENCES_fr.md) et les causes des cas limites dans [EDGE-CASES_fr.md](./EDGE-CASES_fr.md).


## 2026-12-05 Modifications

- Vérification des mises à jour : `bin/lib/update-check.mjs` lit d'abord la version depuis la page de téléchargement autohébergée `cub3d-editor.cn/bdy-context/`, puis replie sur GitHub releases/latest si elle est inaccessible ; les délais d'API sont réessayés avant de dégrader vers la page des releases. Un échec propose toujours une mise à jour manuelle.
- Maintien en vie et permissions : les cinq `.bat` utilisent CRLF et `chcp 65001`, vérifient les droits administrateur au démarrage et demandent l'élévation, signalant clairement un accès refusé ; `bin/lib/autostart.mjs` écrit `keepalive.vbs` en UTF-16LE avec BOM et décode `schtasks` en GBK, donc les chemins chinois ne déclenchent plus 80070002 ; le processus de déchiffrement des cookies ajoute `windowsHide` et n'ouvre plus PowerShell en boucle.
- Crédits et sessions : les sessions CodeBuddy additionnent la dépense réelle issue de `rawUsage.credit` avec `original_credit` du quota gratuit consigné à 0 ; les messages utilisateur reconnaissent le texte après la balise fermante `system-reminder` et restaurent l'aperçu du dernier message ; `bin/lib/live-credits.py` analyse `WorkBuddy-app.exe`, `WorkBuddy.exe` et `CodeBuddy CN`. Les données corrigées sont immédiatement reproductibles avec `collect --full`.

## Autorisations

Sous Windows, les cinq scripts `.bat` nécessitent les droits administrateur, car le maintien en vie enregistre une tâche planifiée. Un double-clic vérifie le niveau de privilège et demande l’élévation ; confirmez l’invite UAC. En cas de refus, `install` et `keepalive on` signalent un accès refusé, mais le tableau de bord reste ouvrable avec `open`. La sortie GBK de `schtasks.exe` sur Windows chinois est décodée et normalisée au lieu d’afficher des caractères illisibles.

## Démarrage

### Ouverture en un clic

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

Sous Windows, vous pouvez double-cliquer directement sur `打开看板.bat`. `open` effectue les opérations suivantes dans l'ordre :

1. Supprime `.bdy-stopped`, effaçant l'intention d'arrêt laissée par le `stop` précédent.
2. N'effectue une collecte et une construction synchrones que si `app/data/live-index.json` ou `dist/web/index.html` manque ; si les artefacts préconstruits existent, aucune reconstruction n'a lieu.
3. Critère de réutilisation : le port du fichier d'état correspond, le pid enregistré est vivant et `/ping` sur ce port renvoie `service==='bdy-context'`. Si les trois conditions sont réunies, le navigateur s'ouvre et la commande se termine.
4. Sinon, le système attribue un port libre et lance `_serve-daemon` en mode détaché, avec `stdio:'ignore'` et `unref()`.
5. Sonde le service toutes les 200 ms pendant 8 secondes ; en cas de dépassement, un message invite à utiliser `serve --port` pour consulter l'erreur.
6. Écrit `.bdy-server.json`, ouvre le navigateur par défaut du système et s'assure que le processus de surveillance est présent.

Le paquet de publication ne contient que des données factices. La première ouverture collecte les sessions et les crédits locaux ; un instantané local existant est réutilisé directement, avec un rafraîchissement incrémental selon les variations des transcripts pendant le fonctionnement du service.

### Liste des commandes

| Commande | Comportement |
| --- | --- |
| `open` | Collecte, démarre le service en arrière-plan et ouvre le navigateur en une seule commande ; commande par défaut. |
| `serve --port 4178` | Service au premier plan, exécution bloquante ; adapté à l'aperçu dans un IDE et au dépannage. |
| `status` | Vérification en lecture seule du service, du port, du maintien en vie, de la date de l'instantané et de l'état de rapprochement des crédits ; ne collecte pas, ne construit pas, ne démarre rien et n'écrit aucun fichier. |
| `collect` | Collecte uniquement les données, sans démarrer le service ni construire le front-end. |
| `build` | Reconstruit uniquement le front-end dans `dist/web`. |
| `all` | Collecte plus construction ; affiche le chemin de l'entrée statique. |
| `stop` | Arrête le service d'arrière-plan en conservant la tâche planifiée. |
| `install --target both\|workbuddy\|codebuddy\|project` | Installe en tant que compétence native. |
| `uninstall --target both` | Supprime les copies installées, les commandes, la tâche planifiée et les fichiers d'état d'exécution. |
| `keepalive on\|off\|status` | Gère le maintien en vie par tâche planifiée Windows. |

Paramètres communs : `--days 365`, `--limit 600`, `--max-steps 400`, `--session ID`, `--project PATH`, `--port 4178`. Dans le paquet portable, toutes les commandes s'exécutent avec `bin/runtime/node.exe` et ne dépendent pas du PATH système ; l'assistant de crédits est exécuté par `bin/runtime/python/python.exe`.

Une commande inconnue ne retombe plus sur la branche `all` : elle affiche la liste des commandes valides et se termine avec le code de sortie 2. Seules les commandes explicites `all` ou `collect` déclenchent une collecte ; pour le dépannage, privilégiez `status`.

## Maintien en vie

Le maintien en vie sous Windows utilise la tâche planifiée `bdy-context-keepalive`. La tâche est détenue par le service Task Scheduler, déclenchée à la connexion, et démarre le processus de surveillance en mode masqué via `wscript`, sans être rattachée à l'arbre de processus d'un terminal ou d'une session IA. `install` enregistre la tâche ; `keepalive on` la réenregistre, l'exécute immédiatement une fois et retire l'ancienne entrée de démarrage du dossier « Démarrage » ; `keepalive off` supprime la tâche et arrête le service.

Le processus de surveillance effectue une vérification toutes les 60 secondes : détection des processus orphelins, intention d'arrêt, contrôle de santé par ping, détermination d'une occupation étrangère du port, reconstruction du service si nécessaire et attente de 8 secondes pour confirmation. Il comporte un verrou d'instance unique et utilise l'empreinte `codeVersion` pour détecter les changements de code sur le disque ; l'ancien service est automatiquement reconstruit au cycle suivant, sans redémarrage manuel.

Si l'enregistrement de la tâche planifiée échoue, le CLI affiche la raison. Les causes courantes sont des droits insuffisants pour l'utilisateur courant ou une stratégie d'organisation interdisant `schtasks.exe` / `wscript.exe`. Dans ce cas, le tableau de bord reste ouvrable manuellement via `open`, mais sans démarrage automatique à la connexion. Un service du Planificateur de tâches désactivé, un utilisateur non connecté ou un blocage par un logiciel de sécurité rendent également le maintien en vie inefficace ; ce projet ne garantit pas une résidence absolue sur n'importe quel ordinateur.

`keepalive status` produit un JSON dont les champs sont `scheduledTask`, `scheduledTaskName`, `autostart`, `autostartPath`, `guard`, `guardPid`, `service` et `port`. `bin/keepalive.vbs` est un lanceur généré lors de l'installation ; il ne fait pas partie des sources. `stop` n'arrête que le service et conserve la tâche ; seul `keepalive off` met complètement fin à la surveillance résidente.

## Fichiers d'état d'exécution

| Fichier | Signification et moment de l'écriture |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}` ; écrit après `open` ou redémarrage par le daemon, supprimé par `stop`. |
| `.bdy-stopped` | Horodatage écrit par `stop`, supprimé par `open` ; lorsqu'il est lu par le daemon, le cycle courant reste silencieux. |
| `.bdy-guard.pid` | Le processus de surveillance y écrit son propre pid et le supprime à sa sortie. |
| `.bdy-guard.log` | Journal des redémarrages réussis, des échecs et des occupations de port. |
| `.bdy-roots.json` | Racines historiques écrites lors de la collecte, limitées à 400 entrées ; un `--roots` ponctuel n'est pas enregistré. |
| `session-roots.txt` | Répertoires de sessions supplémentaires explicitement ajoutés par l'utilisateur, un par ligne, les lignes commençant par `#` étant des commentaires ; format décrit dans `session-roots.example.txt`. |

Tous ces fichiers sont exclus par `.gitignore` et n'entrent pas dans le dépôt public. `uninstall` nettoie les fichiers d'état d'exécution du service, mais conserve le cache d'analyse hors compétence `~/.workbuddy/cache/bdy-context-analysis-v2`, afin d'éviter une nouvelle analyse complète après réinstallation.

## Collecte des données

Le collecteur exécute séquentiellement, dans un même processus, les sessions JSONL de WorkBuddy puis de CodeBuddy ; le résultat est écrit de façon atomique dans un fichier temporaire puis renommé. Si l'analyse d'un transcript échoue, seul celui-ci est ignoré, sans interrompre la collecte globale.

La découverte des racines est centralisée dans `bin/lib/transcript.mjs` : cinq sources partagent un même jeu de normalisation et de déduplication — répertoire de configuration du produit, espace de travail configuré, cwd de la base de sessions, mémoire historique locale et configuration explicite de l'utilisateur. Les variables d'environnement priment sur les répertoires par défaut ; la base de sessions est ouverte en lecture seule et le nombre de cwd est limité ; seuls `.workbuddy/sessions`, `.codebuddy/sessions` et `.codebuddy/logs` sont ajoutés, sans recherche sur tout le disque. Chaque collecte inscrit les racines résolues automatiquement dans `.bdy-roots.json` : après une modification de configuration, les anciens emplacements restent analysés. Le produit ne consigne pas les anciens répertoires de cache : si l'utilisateur a modifié sa configuration avant l'installation de la compétence et que le produit n'en garde aucune trace, l'ancien répertoire ne peut pas être restauré automatiquement. La configuration explicite s'écrit dans `session-roots.txt`, un répertoire par ligne, avec prise en charge de `~` ; `BDY_CONTEXT_ROOTS` et `--roots` sont séparés selon `path.delimiter`. `open`, `serve`, `collect` et le processus de surveillance d'arrière-plan lisent le même jeu de racines. Les fichiers de sortie sont localisés à partir du chemin absolu de l'opération sur le transcript ; aucune configuration de répertoire de sortie n'est prévue.

Le cache d'analyse est complété par nuances selon les décalages d'octets du fichier de session ; les sessions inchangées donnent lieu à un accès direct au cache. Le service effectue une collecte incrémentale selon le marqueur dirty avec une limitation à 15 secondes, et la surveillance des fichiers comporte un anti-rebond de 1,5 seconde. Le processus de collecte enfant a un délai d'attente de 180 secondes et une détection de stagnation par étape. Le bouton de rafraîchissement manuel lance un nouvel examen complet via `--full` ; il ne convient pas comme moyen de rafraîchissement courant.

Au premier affichage, la page récupère d'abord l'index léger `tier=base` de `/live` pour montage, puis complète les détails en arrière-plan. L'interrogation régulière a lieu toutes les 10 secondes. Sans service local, la page reste une coquille vide et n'affiche aucune donnée fictive. Les détails sont chargés à la demande par session depuis `app/data/details/` ; lors du passage à une session comportant de nombreux sous-agents, un message de chargement explicite s'affiche avant l'arrivée des détails.

## Arrêt

`stop` effectue les opérations suivantes dans l'ordre :

1. Envoie un SIGTERM au processus de surveillance d'après `.bdy-guard.pid`, puis supprime le fichier pid.
2. Envoie un SIGTERM au service d'après le pid de `.bdy-server.json`, puis supprime le fichier d'état.
3. Écrit `.bdy-stopped` pour que tout surveillance résiduelle reste silencieuse jusqu'au prochain `open`.
4. Affiche le port arrêté.

`stop` ne supprime ni la tâche planifiée, ni les journaux, ni le cache, ni les fichiers statiques. Pour arrêter complètement la surveillance résidente, utilisez `keepalive off` ; pour supprimer la copie installée, utilisez `uninstall`. `stop` ne tue les processus que par pid, sans parcourir l'arbre des processus.

## Ouverture via le système

Cliquer sur un fichier ou un répertoire dans le tableau de bord déclenche une requête vers `/api/dsh-context/open` en local :

- Les répertoires sont confiés à `explorer.exe`, sans paramètre de fenêtre masquée, sinon la fenêtre de l'Explorateur n'est pas visible.
- Les fichiers détectés comme texte sur les 8 premiers Ko sont confiés à `notepad.exe`, ce qui couvre `.md`, `.ts`, `.jsx`, `.json`, `.css` et d'autres extensions pouvant n'avoir aucun programme associé.
- Les fichiers binaires ou multimédias sont confiés au programme par défaut du système.
- Si le chemin n'existe pas, un échec explicite est renvoyé, l'utilisateur est averti par le front-end, sans redirection silencieuse.

L'adresse de pièce jointe n'est décodée qu'une seule fois via `searchParams` : les chemins contenant `&`, `%` ou `+` sont ainsi correctement restaurés. Cette fonctionnalité ne s'applique que sur la machine locale ; un déploiement web ne la possède pas.

## Identifiants de crédits

Les crédits ne sont pas une monnaie. La consommation historique provient toujours de `session_usage.credit_json` de `workbuddy.db` sur la machine locale et est attribuée à chaque requête via `conversationRequestId`, sans dépendre de la connexion. Le solde provient de `POST /billing/meter/get-user-resource-summary`. L'ordre de priorité réel de `loadCredits()` est le suivant :

1. `WORKBUDDY_CREDITS_JSON` : fournit directement le détail des crédits ; priorité maximale.
2. Jeton en temps réel de l'application de bureau : sur Windows, le runtime Python intégré `bin/runtime/python/python.exe` exécute `bin/lib/live-credits.py`, qui lit le jeton du compte courant dans la mémoire du processus WorkBuddy en cours d'exécution, uniquement pour cette requête, sans écriture sur disque. Le script résout le uid réel depuis `/console/accounts` pour la vérification d'identité, privilégie les jetons selon `/realms/copilot` + `aud=account` et répartit l'analyse et la requête en deux budgets distincts. Le repli vers l'ancien `live-credits.exe` n'a lieu que si le runtime intégré est absent ; ce chemin ne fournit pas d'identifiant de compte et l'interface le traite comme « non vérifié ».
3. Identifiants explicites : `WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`, ou `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE` ; les comptes d'entreprise peuvent ajouter `WORKBUDDY_ENTERPRISE_ID`.
4. Instantané d'API réel enregistré : adopté uniquement si la source est `api:` et `balanceKnown:true`, avec mention « non temps réel ».
5. Consommation réelle de la base de données locale, solde marqué indisponible.
6. Aucune donnée du tout : affichage « indisponible ».

La vérification d'identité repose sur le compte et non sur la machine : les identifiants des deux côtés sont convertis en clé SHA-256 dont seuls les quatre derniers chiffres sont conservés ; si les clés diffèrent, le solde et la consommation locale ne sont pas présentés côte à côte. Pour un même compte, un changement de machine permet de réutiliser l'instantané réel ; pour des comptes différents sur une même machine, la réutilisation est refusée, et tout ancien instantané sans clé est rejeté. Un rafraîchissement en échec n'écrase pas un instantané réel existant ; seule une réponse d'API réelle est enregistrée comme source temps réel.

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` désactive à la fois la lecture automatique du jeton en mémoire et celle du Cookie du navigateur. L'adresse de l'interface peut être remplacée via `WORKBUDDY_ENDPOINT`. Ces deux chemins d'identifiants automatiques sont des implémentations sensibles dont l'utilisateur doit être informé ; leurs contraintes et leur désactivation sont décrites dans [SECURITY_fr.md](../SECURITY_fr.md) et [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).

## Dépannage

| Symptôme | Traitement |
| --- | --- |
| Port occupé | `open` change automatiquement de port ; utilisez `status` pour connaître le port réel et consultez `.bdy-guard.log` pour une éventuelle occupation étrangère. |
| Le service ne démarre pas | Exécutez `serve --port 4178` dans un terminal pour voir directement l'erreur. |
| Page vide ou sans session | Vérifiez que l'ouverture passe par `open` ou `serve`, et non par un serveur de fichiers statiques ; la première fois, attendez la fin de la collecte. |
| Session manquante d'un ancien répertoire | Vérifiez si `.bdy-roots.json` contient ce répertoire ; une configuration du produit modifiée avant l'installation de la compétence n'est pas consignée : écrivez `session-roots.txt` ou fournissez `--roots`. |
| Solde indisponible | Dégradation attendue en cas d'absence de connexion ou de désactivation des identifiants automatiques ; les identifiants peuvent être fournis manuellement par variables d'environnement ; la consommation historique n'est pas affectée. |
| Tâche planifiée non enregistrée | Consultez la raison affichée par le CLI ; en cas de droits insuffisants ou de stratégie restrictive, l'ouverture manuelle reste la seule option. |
| Clic sur un fichier sans effet | Vérifiez que le chemin existe ; un texte doit passer par le Bloc-notes, un binaire par le programme par défaut du système. |
| Ne pas souhaiter de résidence | `stop` arrête le service ; `keepalive off` supprime la tâche planifiée. |

D'autres cas limites historiques, leurs causes et leurs points d'aboutissement sont décrits dans [EDGE-CASES_fr.md](./EDGE-CASES_fr.md).
