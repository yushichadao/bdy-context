# Préparation de la publication sur GitHub

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ce document est la seule liste de contrôle avant publication et la source de référence du hachage de l'arborescence `upstream/` — les autres documents qui mentionnent cette valeur renvoient ici, afin d'éviter des incohérences entre plusieurs endroits. Adresse du dépôt : https://github.com/yushichadao/bdy-context , licence Apache-2.0. L'identité et les obligations d'attribution amont figurent dans [UPSTREAM_fr.md](./UPSTREAM_fr.md), les lignes rouges de conformité dans [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).


## État actuel

| Élément | État |
| --- | --- |
| Git | Dépôt local initialisé, avec un historique de commits continu ; distant : origin / https://github.com/yushichadao/bdy-context.git |
| Branche | Utilisation locale de main ; à la publication, `git push -u origin main` |
| Version | Seule source : `version` de `package.json` ; badge de l'interface et documentation en dérivent, sans valeur écrite en dur dans le texte |
| Périmètre pris en charge | Windows + WorkBuddy / WorkBuddy Code, sans prétendre être multiplateforme |
| Données de session | `app/data/` ne versionne que la coquille d'exécution vide `sessions.js` ; ni live-index, ni credits, ni details |
| Artefacts de construction | `dist/web/assets/` non versionné, généré par `npm run build` ; la Release portable doit contenir le bundle courant |
| Runtime intégré | `bin/runtime/node.exe` et `NODE-LICENSE`, ainsi que le runtime Python allégé `bin/runtime/python/`, sont versionnés et fournis avec la Release |
| Instantané amont | 217 fichiers source (y compris les fichiers d'interaction de la chronologie en mise à jour contrôlée), plus `LICENSE` ; hachage de l'arborescence ci-dessous |
| Maintien en vie | Implémenté par tâche planifiée Windows, code terminé ; l'enregistrement réel dépend des droits utilisateur, sans garantie de résidence absolue sur n'importe quel ordinateur |

Le hachage de l'arborescence `upstream/` de ce dépôt est calculé selon « chemin relatif + contenu du fichier » : `b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`. Cet instantané est constitué des sources du projet dsh-context ; les fichiers d'interaction de la chronologie proviennent de mises à jour contrôlées ultérieures (voir EDGE-CASES_fr.md) et ne sont donc pas octet pour octet identiques à un seul tag amont ; les trois répertoires d'installation et le paquet portable doivent être cohérents entre eux. Commande de vérification :

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

La sortie attendue est `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`.

La version du projet reste v0.99.0 et le paquet de compétence est en 0.99.0. La Release v0.99.0 contient désormais deux pièces jointes : le paquet portable `bdy-context-v0.99.0.zip` (SHA-256 `0bb68d74635df3ca1182f640711b74fa2539f3e1c2ec5aeba931b745630292f4`) et le paquet de compétence `bdy-context-skill-bootstrap-v0.99.0.zip` (SHA-256 `8bc74fe389de09bdd03df76af38a71999c188b2c3bc35c07ffcda925984abce2`). Les deux téléchargements figurent sur les deux pages d'atterrissage, dans les huit README et dans le corps de la Release ; le hash attendu de l'installateur est synchronisé avec le nouveau paquet portable. Les modifications substantielles du 12.5 dans le paquet se trouvent dans `bin/lib/transcript.mjs` (base des crédits, dernier message), `bin/lib/update-check.mjs` (double source), `bin/lib/autostart.mjs` (encodage VBS), `bin/lib/browser-cookie.mjs` (fenêtre masquée), `bin/lib/live-credits.py` (noms de processus), `upstream/client/styles/stats.css` (point d'interrogation 1px) et `bin/cli.mjs` (`--full` reconstruction forcée). Le même jour, l’appariement parent-enfant, les responsables et les statuts des tâches de flotte, le faux chargement sur filtre vide, les titres de session enfant, la marque amont résiduelle et les boutons dupliqués ont aussi été corrigés, et les cartes ajustées au contenu. Le 23.12, la version a été alignée sur v0.99.0 de l’amont, WorkBuddy Code est devenu le nom public et un numéro séquentiel a été ajouté aux noms temporaires de writeAtomic pour supprimer la course de rename ; les deux paquets sont en 0.99.0 avec des hashes synchronisés.


## Frontières entre le dépôt et la Release

Le dépôt public doit rester petit, propre et reconstruisible, tout en intégrant les runtimes nécessaires au fonctionnement sans installation :

- Versionner les sources, l'instantané `upstream/`, `shims/`, `app/`, `bin/`, `adapters/`, `docs/`, `dist/web/index.html` et le logo statique.
- Versionner `bin/runtime/node.exe` et `bin/runtime/NODE-LICENSE`, ainsi que le runtime Python allégé sous `bin/runtime/python/` (`python.exe`, DLL essentielles, fermeture de la bibliothèque standard, extension pywin32, `python314._pth`, licences) : après téléchargement des sources, l'exécution est immédiate, sans installer Node ou Python.
- Versionner les cinq scripts batch Windows : `打开看板.bat`, `停止看板.bat`, `开启保活.bat`, `关闭保活.bat`, `安装技能.bat`.
- Ne pas versionner `node_modules/`.
- Ne pas versionner `app/data/live-index.json`, `base-index.json`, `sessions.json`, `credits.json`, `details/` ni `*.tmp-*`.
- Ne pas versionner `.bdy-server.json`, `.bdy-guard.pid`, `.bdy-guard.log`, `.bdy-stopped`, `.bdy-roots.json`, `session-roots.txt`, `bin/keepalive.vbs`.
- Ne pas versionner `dist/web/assets/`, mais conserver `dist/web/index.html` et le logo statique.

Le paquet Release portable contient en outre, par rapport au contenu du dépôt :

- `dist/web/assets/` préconstruit, ne conservant que le JS/CSS principal actuellement référencé par `index.html` et les packs de langues Shiki, sans bundle obsolète des constructions précédentes.
- `app/data/` factice, ne contenant aucune session réelle ni instantané de crédits appartenant à quiconque.

Reconstruire le front-end depuis les sources :

```bash
npm install
npm run build
```

La construction n'écrit que dans `dist/web/` et ne modifie pas `upstream/`. Les modifications des sources front-end ne prennent effet dans le paquet portable qu'après reconstruction.

## Vérifications avant publication

### Licence et attribution

- [ ] Le `LICENSE` racine contient le texte intégral Apache-2.0, avec les mentions `Copyright 2025 bowenliang123 (dsh-context)` et `Copyright 2026 yushichadao (bdy-context)`.
- [ ] `upstream/LICENSE` est inchangé et contient `Copyright 2025 bowenliang123`.
- [ ] [NOTICE_fr.md](../NOTICE_fr.md) énumère l'attribution amont et les modifications de la couche d'adaptation.
- [ ] La fiche d'information du plugin et la page de paramètres affichent toujours l'attribution à l'auteur d'origine et le lien vers le dépôt amont ; les champs d'affichage du frontmatter n'ont pas été modifiés.
- [ ] Les textes emploient uniformément « version portée du projet dsh-context », sans revendiquer d'autorisation ni de caution officielle.
- [ ] Aucun terme superlatif interdit par la loi publicitaire, aucun élément graphique buddy de Tencent utilisé sans autorisation.

### Version et artefacts

- [ ] Le numéro de version n'est mis à jour que dans `version` de `package.json` ; le frontmatter de `SKILL.md` et le badge de l'interface sont cohérents ; le texte de la documentation n'écrit aucune version en dur et suit les publications amont.
- [ ] Les JS/CSS référencés par `dist/web/index.html` sont présents dans le paquet portable, et les packs de langues Shiki importés dynamiquement par le bundle principal sont complets.
- [ ] `dist/web/assets/` du paquet portable ne contient que les artefacts courants : les anciens `index-*.js` / `index-*.css` hors liste ont été supprimés.
- [ ] Tous les scores de correspondance des transforms de `npm run build` sont non nuls, la liste requise est complète et la construction ne signale aucune erreur.
- [ ] `bin/cli.mjs status` renvoie en lecture seule, le mtime du fichier d'index est inchangé ; une commande inconnue provoque une erreur et ne déclenche pas de collecte.
- [ ] `bin/runtime/node.exe` et `bin/runtime/python/python.exe` sont tous deux dans le paquet, et ce dernier peut importer `win32api` et `ssl` dans un environnement où PATH, PYTHONHOME et PYTHONPATH sont vidés, puis exécuter `live-credits.py` avec une sortie UTF-8.
- [ ] Le hachage de l'arborescence amont est cohérent avec le présent document.
- [ ] `git status --short` ne montre aucune donnée de session, Token, Cookie, fichier tmp, `node_modules` ni configuration de répertoire local.

### Confidentialité et frontières

- [ ] Aucun corps de session réel, détail de crédits, Cookie, Token ni base de données de navigateur.
- [ ] [SECURITY_fr.md](../SECURITY_fr.md) et [COMPLIANCE_fr.md](../COMPLIANCE_fr.md) décrivent fidèlement les deux chemins d'identifiants automatiques et l'interrupteur de désactivation.
- [ ] Le README indique explicitement que les données sont traitées uniquement sur la machine et que la seule requête sortante est la consultation en lecture seule du solde.
- [ ] En cas d'échec d'enregistrement de la tâche planifiée, la raison est affichée, sans prétendre qu'un maintien en vie est actif ni garantir une résidence absolue sur n'importe quel ordinateur.

### Cohérence documentaire

- [ ] Anciennes entrées, anciennes hauteurs de liste, anciennes frontières de publication et affirmations du type « UI amont totalement inchangée » ont été entièrement supprimées.
- [ ] Les documents précisent l'adaptation limitée à Windows + WorkBuddy / WorkBuddy Code.
- [ ] Les documents précisent que la première exécution doit collecter les données locales.
- [ ] Tous les liens relatifs des dix documents sont résolvables.

## Étapes de publication (push)

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

Lors de la création de la Release, compressez le répertoire portable en zip et téléversez-le ; la note de publication précise clairement :

- Ce projet est sous Apache-2.0, le projet amont dsh-context est sous Apache-2.0, auteur bowenliang123.
- Les données sont traitées uniquement sur la machine ; la seule requête sortante est la consultation du solde de crédits.
- La lecture automatique des identifiants peut être désactivée avec `WORKBUDDY_NO_AUTO_CREDENTIALS=1`.
- La première ouverture collecte les sessions locales ; le paquet de publication ne contient l'instantané de personne.
- Le maintien en vie dépend des droits d'enregistrement de la tâche planifiée Windows ; en cas d'échec, le tableau de bord reste ouvrable manuellement.

## Maintenance ultérieure

Lors d'une mise à niveau amont, vérifiez d'abord les correspondances des transforms de construction selon [UPSTREAM_fr.md](./UPSTREAM_fr.md), puis comparez les artefacts page par page. En cas de signalement de sécurité ou de confidentialité, suivez la procédure de [SECURITY_fr.md](../SECURITY_fr.md) et vérifiez d'abord les lignes rouges fonctionnelles de [COMPLIANCE_fr.md](../COMPLIANCE_fr.md).
