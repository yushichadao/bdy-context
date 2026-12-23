# Limites de conformité et lignes rouges de modification

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document constitue la contrainte de priorité absolue du projet. Aucune fonctionnalité, aucun accès aux données et aucun portage de plugin tiers ne peut franchir les lignes rouges définies ici. Le respect de la loi est à la fois une exigence de résultat et une exigence de processus. Les notes de sécurité et de confidentialité destinées aux utilisateurs figurent dans [SECURITY_fr.md](./SECURITY_fr.md), les conventions de contribution dans [CONTRIBUTING_fr.md](./CONTRIBUTING_fr.md).

## Lignes rouges fonctionnelles

Le plugin ne doit jamais :

- Accéder, voler ou transférer les comptes, mots de passe, Cookies, Tokens ou identifiants d'autrui.
- Craquer, activer ou contourner l'autorisation, le paiement, le chiffrement ou les mécanismes de lutte contre la fraude d'un logiciel ou d'une plateforme.
- Accéder sans autorisation aux appareils, systèmes, réseaux ou données d'autrui.
- Crawler ou extraire en masse les données privées d'autrui, effectuer des manipulations de volume à grande échelle, exploiter des offres de façon abusive ou créer des comptes en masse.
- Envoyer à un serveur externe les sessions, fichiers, identifiants ou données privées de la machine locale.
- Introduire une porte dérobée, un cheval de Troie, un mineur, de la télémétrie ou une résidence discrète, usurper un composant système ou solliciter des autorisations sans rapport.
- Modifier, endommager ou supprimer les fichiers système de l'utilisateur ou les données d'autres logiciels.
- Lire des données de sites de navigateur sans rapport avec ce projet sans en informer l'utilisateur.

## Frontières actuelles des données

bdy-context ne lit que trois catégories de données, toutes en lecture seule et toutes confinées à la machine locale :

1. Journaux de session locaux : fichiers JSONL générés par WorkBuddy / WorkBuddy Code. Les racines sont résolues à partir de la configuration du produit, de la base de sessions et de l'historique local ; aucune recherche sur tout le disque n'est effectuée.
2. Base locale de consommation historique : table `session_usage` de `~/.workbuddy/workbuddy.db`, dont seuls les crédits consommés sont extraits.
3. Solde de crédits : interface officielle de workbuddy.cn, qui n'interroge que le solde du compte actuellement connecté, sans aucune opération d'écriture.

Les identifiants de crédits disposent de deux chemins automatiques, qui constituent des implémentations sensibles dont l'utilisateur doit être informé :

- Chemin de l'application de bureau : `bin/runtime/python/python.exe` fourni avec le paquet exécute `bin/lib/live-credits.py`, qui lit le jeton d'accès du compte courant dans la mémoire du processus WorkBuddy en cours d'exécution sur la machine, uniquement pour cette requête. Le jeton n'est ni écrit sur disque, ni journalisé, ni transmis à l'extérieur, ni utilisé à d'autres fins. Ce n'est que si le runtime intégré est absent que le programme replie sur `bin/lib/live-credits.exe` ; ce chemin de repli ne fournit pas d'identifiant de compte.
- Chemin de la session de navigation : `bin/lib/browser-cookie.mjs` ne lit que les Cookies de connexion du domaine workbuddy.cn dans le navigateur local. Il est en lecture seule, n'écrit rien en retour et ne correspond à aucun autre site.

Ces deux chemins lisent les données de l'utilisateur lui-même, sur sa machine et pour son compte connecté. Comme ils contournent l'interface habituelle de saisie des identifiants, ils sont sensibles et accompagnés d'interrupteurs prudents :

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` désactive entièrement l'analyse de la mémoire des processus et la lecture des Cookies du navigateur.
- `WORKBUDDY_ACCESS_TOKEN` ou `WORKBUDDY_COOKIE` permet de fournir manuellement les identifiants.
- `WORKBUDDY_CREDITS_JSON` permet de fournir directement le détail des crédits, en ignorant complètement l'interface.
- Lorsque les données sont introuvables, l'affichage indique « solde indisponible » ; aucun chiffre n'est jamais inventé.

La priorité des identifiants, la vérification d'identité et les règles de réutilisation des instantanés sont décrites dans [OPERATIONS_fr.md](./docs/OPERATIONS_fr.md).

## Lignes rouges de modification

- Respecter la licence Apache-2.0 de l'amont dsh-context, conserver l'attribution à bowenliang123 et le texte de licence d'origine, ne pas modifier `upstream/` pour contourner le copyright ou effacer une attribution.
- Ne pas faire d'ingénierie inverse, ne pas craquer ni décompiler de logiciel commercial, ne pas contourner les contrôles d'autorisation.
- Ne pas voler le code d'autrui. Le portage d'un plugin tiers impose de vérifier sa licence ; les protocoles à forte contagiosité doivent être évalués séparément et isolés.
- Ne pas enfreindre les conditions de service des plateformes pour un usage abusif à grande échelle, ne pas exploiter de vulnérabilités, ne pas contourner les mécanismes de lutte contre la fraude.
- Ne pas ajouter de connexion réseau, d'envoi de données, de résidence ou d'élévation de privilèges à l'insu de l'utilisateur. Tout nouvel accès aux données doit d'abord passer les lignes rouges fonctionnelles. Le maintien en vie par tâche planifiée est enregistré explicitement lors de `install` et `keepalive on` ; un échec d'enregistrement doit afficher la raison.
- Formuler les textes selon l'identité réelle de WorkBuddy / WorkBuddy Code, sans utiliser de termes superlatifs tels que « meilleur », « plus puissant », « premier » ou « haut de gamme ».

## Veto pour le portage de plugins tiers

Avant tout portage futur de plugins de l'écosystème DeepSeek Harness, une revue est obligatoire. Si l'un des points suivants est concerné, le plugin n'est pas porté :

- Craquage, activation ou contournement du paiement ou de l'autorisation.
- Vol de compte, vol d'identifiants, récolte et exfiltration de Cookies.
- Crawler non autorisé ou extraction massive de données d'autrui.
- Minage, porte dérobée, contrôle à distance, résidence discrète.
- Contournement des mécanismes de lutte contre la fraude, manipulations de volume, exploitation abusive d'offres.
- Licence floue, ou licence à forte contagiosité ne pouvant être isolée.
- Nécessite que l'utilisateur désactive son logiciel de sécurité pour fonctionner.

Un plugin ayant passé la revue doit en outre satisfaire aux conditions suivantes : données confinées à la machine locale, identifiants de l'utilisateur lui-même en lecture seule, fonctionnement immédiat sans charge supplémentaire, conservation de l'attribution et de la licence de l'auteur d'origine.

## Image et textes

- Conserver le personnage de baleine de l'amont sans le remplacer. Il provient du projet amont sous Apache-2.0 et est conservé avec l'attribution et la licence de l'auteur d'origine ; il n'est pas revendiqué comme marque ou personnage original de ce projet. Il s'agit d'une décision explicite de l'utilisateur, destinée à éviter des modifications sans intérêt.
- Les droits d'auteur et les marques de l'image buddy de Tencent appartiennent à Tencent. Aucun de ses éléments graphiques ne peut être copié, reproduit ou diffusé sans autorisation écrite. Ce projet n'utilise pas l'image buddy : il emploie uniquement le personnage de baleine d'origine et un repère textuel.
- Les fiches d'information du plugin, la page de paramètres, le README et les textes du tableau de bord sont tous formulés selon l'identité réelle de WorkBuddy / WorkBuddy Code, sans reprendre la promotion trompeuse de l'amont ni utiliser de termes superlatifs interdits par la loi publicitaire. Les champs d'affichage `name`, `display_name`, `description`, `description_zh` et `description_en` du frontmatter ne sont pas modifiés lors de changements ordinaires.

## Conclusion actuelle

Le cœur de bdy-context ne franchit aucune ligne rouge fonctionnelle : pas d'accès aux données d'autrui, pas de craquage, pas de contournement du paiement, pas de fuite de données privées, pas de porte dérobée ni de télémétrie. Les points sensibles se concentrent sur les deux chemins de lecture des identifiants ; leurs limites sont définies ci-dessus et un interrupteur prudent permet de les désactiver en un geste. Le processus de modification respecte les lignes rouges ci-dessus, en conservant l'attribution amont et la licence Apache-2.0.
