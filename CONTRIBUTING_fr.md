# Guide de contribution

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Les signalements de problèmes, les corrections de documentation et les améliorations de code sont les bienvenus. Participer à ce projet implique que vous acceptez que vos contributions soient fournies sous Apache License 2.0. Avant de soumettre, veuillez lire les limites de conformité dans [COMPLIANCE_fr.md](./COMPLIANCE_fr.md) et les vérifications de publication dans [PUBLISHING_fr.md](./docs/PUBLISHING_fr.md).

## Lignes rouges de développement

- Ne modifiez directement aucun fichier sous `upstream/`. L'instantané amont est conservé tel quel selon Apache-2.0, car il fait partie des obligations d'attribution et de licence. Pour modifier le comportement ou les textes de l'interface, passez par la transform de construction de `vite.config.mjs`, les substituts de `shims/` ou la couche d'adaptation hôte de `app/`, et mettez à jour [DIFFERENCES_fr.md](./docs/DIFFERENCES_fr.md) en conséquence.
- Ne réécrivez pas la licence amont ni l'attribution dans [NOTICE_fr.md](./NOTICE_fr.md), et ne présentez pas le travail amont de bowenliang123 comme une création originale de ce projet.
- Avant d'ajouter un accès aux données, vérifiez les lignes rouges négatives de [COMPLIANCE_fr.md](./COMPLIANCE_fr.md) : pas d'accès aux données d'autrui, pas de contournement des licences, pas de fuite de données privées, pas de télémétrie cachée.
- Avant de porter un plugin tiers, passez d'abord la liste de veto de la documentation de conformité ; conservez sa licence et son attribution. Les licences à forte contagiosité doivent être évaluées séparément et isolées.
- Formulez les textes selon l'identité réelle de WorkBuddy / WorkBuddy Code, n'utilisez pas de termes superlatifs interdits par la loi publicitaire et ne reprenez pas la promotion trompeuse de l'amont.
- N'exécutez pas la collecte dans les sessions IA. La collecte relève du CLI et du processus de surveillance ; évitez de rattacher le traitement des sessions locales à l'arbre de processus de la session.

## Développement local

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` est le runtime Node 22 fourni avec le paquet ; pour le développement, vous pouvez également utiliser un Node 22 système ou une version supérieure. Le fonctionnement quotidien du paquet portable ne nécessite pas `node_modules` ; les artefacts de construction de `dist/web/assets/` ne sont pas versionnés et sont générés par la construction lors de la publication d'une Release, puis fournis avec le paquet.

Les modifications concernant les racines des répertoires de sessions sont centralisées dans `bin/lib/transcript.mjs` : répertoire de configuration du produit, espace de travail configuré, cwd de la base de sessions, mémoire historique locale et configuration explicite de l'utilisateur partagent un même jeu de normalisation et de déduplication, avec une sortie synchrone pour le watcher et une sortie asynchrone pour la collecte. Ne dupliquez pas la logique des racines dans plusieurs fichiers.

## Vérifications avant soumission

- [ ] Aucune modification de `upstream/`, hormis les fichiers exceptionnels de portage contrôlé ; le hachage de l'arborescence dans [PUBLISHING_fr.md](./docs/PUBLISHING_fr.md) correspond toujours (actuellement 217 fichiers).
- [ ] Les transforms de construction ajoutés ou modifiés comportent un commentaire précisant leur finalité ; les changements de structure amont sont exposés explicitement plutôt que de passer inaperçus.
- [ ] Le numéro de version n'est modifié que dans le champ `version` de `package.json` ; le badge de l'interface, la documentation et la Release en dérivent, sans numéro de version écrit en dur dans le texte.
- [ ] Aucune session réelle, détail de crédits, Cookie, Token, fichier tmp ou `node_modules` n'a été ajouté au contrôle de version.
- [ ] Les modifications affectant le comportement visible par l'utilisateur sont répercutées dans le README, les trois points d'entrée SKILL et les docs ; les informations d'affichage du plugin dans le frontmatter ne sont pas modifiées.
- [ ] Les modifications touchant à la sécurité ou aux frontières des données sont répercutées dans [SECURITY_fr.md](./SECURITY_fr.md) et [COMPLIANCE_fr.md](./COMPLIANCE_fr.md).
- [ ] Les modifications front-end ont été reconstruites et le bundle référencé par `dist/web/index.html` est présent dans le paquet portable.
- [ ] Tous les liens relatifs de la documentation sont résolvables ; les anciennes entrées, les anciennes hauteurs de liste et les anciennes affirmations sur les limites de publication ont été entièrement supprimées.

## Répartition des documents

| Document | Contenu |
| --- | --- |
| [README_fr.md](./README_fr.md) | Vitrine et navigation, sans répéter les détails d'exécution |
| [PROJECT_fr.md](./docs/PROJECT_fr.md) | Positionnement, identité, capacités, limites et aperçu de la licence |
| [OPERATIONS_fr.md](./docs/OPERATIONS_fr.md) | Référence unique pour le démarrage, le maintien en vie, l'arrêt, le dépannage, la collecte, les identifiants et l'ouverture système |
| [DIFFERENCES_fr.md](./docs/DIFFERENCES_fr.md) | Différences point par point avec la version d'origine |
| [EDGE-CASES_fr.md](./docs/EDGE-CASES_fr.md) | Tableau général des cas limites et des éléments non garantis |
| [UPSTREAM_fr.md](./docs/UPSTREAM_fr.md) | Identité amont, obligations de licence et processus de mise à niveau |
| [PUBLISHING_fr.md](./docs/PUBLISHING_fr.md) | Référence unique pour la liste de publication, le hachage de l'arborescence et les limites du dépôt |
| [SECURITY_fr.md](./SECURITY_fr.md) / [COMPLIANCE_fr.md](./COMPLIANCE_fr.md) | Sécurité, confidentialité et lignes rouges de conformité |
