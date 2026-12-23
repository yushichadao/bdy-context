# Notes de sécurité et de confidentialité

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document s'adresse aux utilisateurs : il décrit le périmètre de lecture, les implémentations sensibles dont il faut avoir connaissance, les limites du service local et les moyens de renforcement de la sécurité. Les lignes rouges de conformité et les contraintes de modification sont décrites dans [COMPLIANCE_fr.md](./COMPLIANCE_fr.md), la priorité des identifiants et les mécanismes d'exécution dans [OPERATIONS_fr.md](./docs/OPERATIONS_fr.md).

## Périmètre pris en charge

La version prise en charge est la dernière version marquée sur GitHub Releases ; le numéro exact figure dans `package.json` ou sur la page Releases. Les versions adaptées plus anciennes ne reçoivent plus de correctifs de sécurité. Ce projet ne s'adapte qu'à WorkBuddy / WorkBuddy Code sur ordinateur de bureau Windows.

## Périmètre de lecture

bdy-context est un tableau de bord local : l'analyse et l'affichage ont lieu sur la machine. Il ne lit que trois catégories de données :

1. Les fichiers de session JSONL générés localement par WorkBuddy / WorkBuddy Code, en lecture seule, sans modification du contenu d'origine. Les racines d'analyse sont résolues par le programme à partir de la configuration du produit et de la base de sessions ; aucun répertoire n'est deviné et aucune recherche sur tout le disque n'est effectuée. Les racines historiques locales sont consignées dans `.bdy-roots.json` et la configuration explicite locale dans `session-roots.txt` ; ces deux fichiers peuvent contenir des chemins privés et sont exclus par `.gitignore`.
2. La consommation de crédits de la table `session_usage` dans `~/.workbuddy/workbuddy.db`, ouverte en lecture seule.
3. Le solde du compte actuellement connecté auprès de l'interface officielle des crédits de workbuddy.cn, interrogé en lecture seule.

Le contenu des sessions, les chemins de fichiers, l'historique des commandes, les Cookies et les Tokens ne sont jamais envoyés à un serveur externe ni écrits en dehors du projet. La seule requête sortante est le troisième élément. L'adresse de l'interface peut être remplacée via `WORKBUDDY_ENDPOINT`.

## Implémentations sensibles dont l'utilisateur doit être informé

La consultation du solde nécessite une session connectée. Ce projet propose deux chemins automatiques : ils lisent les données de l'utilisateur lui-même, sur sa machine et pour son compte déjà connecté, mais contournent l'interface habituelle de saisie des identifiants :

- Chemin de l'application de bureau : sur Windows, `bin/runtime/python/python.exe` fourni avec le paquet exécute `bin/lib/live-credits.py`, qui lit le jeton d'accès du compte courant dans la mémoire du processus WorkBuddy en cours d'exécution. Ce jeton sert uniquement à cette requête : il n'est ni écrit sur disque, ni journalisé, ni transmis à l'extérieur, et suit le rafraîchissement de l'application de bureau. Ce n'est que si le runtime intégré est absent que le programme replie sur `bin/lib/live-credits.exe` ; ce chemin de repli ne fournit pas d'identifiant de compte.
- Chemin de la session de navigation : `bin/lib/browser-cookie.mjs` ne lit que les Cookies de connexion du domaine workbuddy.cn dans le navigateur local. Il est en lecture seule, n'écrit rien en retour et ne correspond à aucun autre site.

Si vous ne souhaitez pas activer les chemins automatiques, définissez `WORKBUDDY_NO_AUTO_CREDENTIALS=1` et utilisez plutôt `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` fournis manuellement, ou fournissez directement `WORKBUDDY_CREDITS_JSON` pour ignorer l'interface. Lorsque les données ne peuvent être obtenues par aucun chemin, l'affichage indique « solde indisponible » ; aucun chiffre n'est inventé.

## Service local et maintien en vie

Le service local n'écoute que l'adresse de bouclage et n'est pas ouvert sur le réseau externe. Le point d'ouverture des fichiers système ne traite que les chemins locaux cliqués par l'utilisateur, n'envoie le contenu d'aucun chemin à un serveur et échoue explicitement si le chemin n'existe pas.

Le maintien en vie utilise la tâche planifiée Windows `bdy-context-keepalive`, détenue par le service Task Scheduler, déclenchée à la connexion, qui démarre le processus de surveillance en mode masqué via `wscript`. Il ne démarre que la surveillance et le service de cette compétence : il n'installe aucun service système, n'usurpe aucun composant système et n'effectue aucune résidence discrète. `keepalive off` supprime la tâche et arrête le service. L'enregistrement de la tâche planifiée dépend des droits de l'utilisateur courant ; en cas d'échec, le CLI affiche la raison. Une stratégie d'entreprise interdisant `schtasks.exe` ou `wscript.exe`, un service du Planificateur de tâches désactivé ou un utilisateur non connecté rendent le maintien en vie inefficace : ce projet ne garantit pas une résidence absolue sur n'importe quel ordinateur.

## Mesures de renforcement

- Définissez `WORKBUDDY_NO_AUTO_CREDENTIALS=1` pour désactiver la lecture automatique des identifiants.
- Lorsque le tableau de bord n'est pas utilisé, exécutez `node bin/cli.mjs stop` ; pour arrêter complètement la surveillance résidente, exécutez `node bin/cli.mjs keepalive off`.
- Avant de partager le répertoire, vérifiez qu'aucune session réelle ne se trouve sous `app/data/` ; le dépôt exclut déjà ces données via `.gitignore`.
- Lors d'une construction depuis les sources, vérifiez que le hachage de l'arborescence `upstream/` n'a pas été modifié, afin d'éviter d'introduire du code inattendu ; la valeur de référence et la commande de vérification figurent dans [PUBLISHING_fr.md](./docs/PUBLISHING_fr.md).

## Critères de tri des alertes CodeQL

La portée d'analyse par défaut de CodeQL inclut `bin/runtime/python/` fourni avec le paquet portable : il s'agit du runtime CPython et de sa bibliothèque standard distribués avec le paquet, qui ne sont ni le code de l'adaptateur de ce projet ni l'instantané `upstream/`. Pour ces alertes, la bibliothèque standard intégrée n'est en principe pas modifiée : un patch local ferait diverger CPython et serait écrasé lors de la prochaine mise à niveau du runtime. Les mises à niveau suivent les versions officielles de CPython.

Les alertes du runtime intégré archivées comme faux positifs contextuels sont documentées une par une dans la note de fermeture de l'alerte correspondante ; elles sont résumées ci-dessous :

- Alertes TLS de `http/server.py` : `ssl.create_default_context()` est déjà une valeur sûre par défaut ; la règle n'a pas suivi le contexte transmis au-delà de `wrap_socket()`.
- Alertes MD5 / SHA-1 / SHA-256 de `urllib/request.py` : elles implémentent la valeur `algorithm` du Digest HTTP RFC 7616, imposée par le protocole ; il ne s'agit pas d'un hachage de stockage de mot de passe. La branche SHA-256 est également détectée par la règle.
- Alerte MD5 de `poplib.py` : le protocole APOP (RFC 1939) impose MD5.
- Alerte de journalisation en clair de `imaplib.py` : trace du protocole sous `__debug__`, non activée dans ce projet, qui ne touche pas aux identifiants de compte.
- Alerte de sortie en clair de `antigravity.py` : module Easter egg de CPython, qui affiche des coordonnées de geohash xkcd.
- Alertes de fichiers temporaires de `asyncio/windows_utils.py` et `multiprocessing/connection.py` : `tempfile.mktemp()` sert uniquement à générer des noms de tubes et des adresses de sockets locales ; aucun fichier temporaire n'est créé, et le code est d'origine CPython.

Deux alertes du code propre au projet sont également archivées comme faux positifs contextuels :

- `bin/collect.mjs` utilise SHA-1 pour calculer la valeur de contrôle de cache des fichiers de détail locaux : elle sert uniquement à déterminer s'il faut réécrire le fichier, ne concerne aucune donnée sensible et ne dépend pas de la résistance aux collisions.
- `bin/lib/transcript.mjs` utilise `JSON.parse` pour décoder les chemins médias locaux échappés dans une session ; l'appel est encadré par un try/catch, le résultat est limité aux chemins absolus et aux extensions média connues, et validé par `fs.statSync` : il n'existe aucun point d'injection.

Les alertes futures suivront le même critère : déterminer d'abord si le fichier appartient au runtime intégré ou à l'instantané `upstream/` ; seul un risque réel dans le code de l'adaptateur du projet entraîne une modification, consignée dans la liste d'adaptation de [NOTICE_fr.md](./NOTICE_fr.md), sans réécriture des sources amont.

## Signaler un problème de sécurité

Privilégiez le signalement privé de vulnérabilité sur GitHub : https://github.com/yushichadao/bdy-context/security/advisories/new . Le rapport n'est visible par défaut que par les mainteneurs, ce qui permet d'inclure des détails non encore publics ; les Issues publiques ne servent que pour les problèmes non sensibles. Fournissez autant que possible les étapes de reproduction, les fichiers concernés, la portée de l'impact et la correction suggérée ; ne collez jamais de Token, Cookie, contenu de session ou chemin local réel dans une Issue publique.

Les mainteneurs traitent en priorité les signalements d'accès non autorisé aux données d'autrui, d'exfiltration de données, de conservation ou de fuite d'identifiants, de résidence discrète et de contournement de l'autorisation de la plateforme.
