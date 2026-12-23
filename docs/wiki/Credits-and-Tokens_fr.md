# Crédits et Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Les deux conventions pour les Token

- Estimé : localement, environ 4 caractères ≈ 1 token, avec un surcoût fixe par message et par bloc de texte, pour reconstruire la composition du contexte à partir du transcript.
- Réel : l'usage du modèle déjà enregistré dans les sessions WorkBuddy / WorkBuddy Code, lu directement par le tableau de bord, sans requête vers le fournisseur.

Les deux sont affichés séparément, sans mélange. Le texte du pied de page n'inclut pas de convention remontée par le fournisseur.

## Les deux parties des crédits

- Consommation historique : provient de la table `session_usage` de `workbuddy.db` sur la machine, attribuée par requête, sans dépendance à la connexion.
- Solde du compte : appel à l'interface en lecture seule de workbuddy.cn, avec vérification d'identité par rapport à la consommation locale. La liaison se fait par compte et non par identifiant de machine : le même compte sur une autre machine fournit également la valeur temps réel.

Lorsque le solde est inaccessible, « solde indisponible » est affiché, sans inventer de chiffre. Les crédits ne sont pas une monnaie : les prix des modèles d'ailleurs ne servent pas à expliquer ces chiffres.

## Identifiants et interrupteur

La consultation du solde nécessite une session connectée. Le chemin automatique lit les données du propre compte connecté de l'utilisateur sur la machine : sous Windows, le Python intégré lit l'access token dans la mémoire du processus WorkBuddy en cours d'exécution ; le chemin navigateur ne lit que le cookie de connexion du domaine workbuddy.cn. Dans les deux cas, rien n'est écrit sur disque, ni dans les journaux, ni transmis à l'externe.

Si vous ne souhaitez pas activer le chemin automatique, définissez `WORKBUDDY_NO_AUTO_CREDENTIALS=1`, utilisez `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` fournis manuellement, ou fournissez directement `WORKBUDDY_CREDITS_JSON` pour ignorer l'interface.

Priorité des identifiants, vérification d'identité et dépannage : voir `docs/OPERATIONS.md` dans le dépôt.

Retour à l'[accueil du Wiki](Home).
