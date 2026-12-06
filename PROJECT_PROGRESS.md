# PROJECT_PROGRESS — source de vérité de la mission

## Mission status

- **Mission** : transformer AlgoVerse (1.0.0) en plateforme complète d'apprentissage des algorithmes et structures de données (voir `GOAL.md` dans le dossier personnel, et `ROADMAP.md`).
- **Mission start time** : 2026-12-06 20:18 (heure locale, date de `GOAL.md`).
- **Last update** : 2026-12-06 (voir l'historique git pour l'heure exacte de chaque commit).
- **Elapsed execution time** : ~ 15 minutes au moment de ce point de contrôle.
- **Overall completion estimate** : ~ 8 % de la mission complète (lots 2 et 3 testés, sur une base 1.0.0).
- **Current development phase** : Phase 1 (analyse et architecture) bouclée ; Phase 3 (moteur de visualisation) en cours, avec un lot d'extension des traces.
- **Minimum 12 h requirement** : non atteint à ce stade. Ce document est tenu à jour pour qu'une reprise puisse continuer exactement où l'on s'est arrêté.

## Completed work

- Inspection du dépôt existant (`projects/evo/algoverse`, remote `origin`, branche `main` à `7693096`).
- Baseline vérifiée : 17 tests unitaires verts, `typecheck`, `lint`, `build` verts.
- Branche de travail `feat/curriculum-expansion` (créée depuis `main`, `main` non modifié).
- Documents de pilotage : `PROJECT_PROGRESS.md`, `ROADMAP.md`, `CURRICULUM.md`, `DECISIONS.md`.

## Current work

- Lot 4 : tri par comptage et tri radix avec traces et tests.

## Recent Git activity

Mis à jour à chaque commit (voir la section « Historique » plus bas).

| Commit    | Message                                                               | Push                |
| --------- | --------------------------------------------------------------------- | ------------------- |
| `7693096` | AlgoVerse 1.0.0: algorithms step by step (base de départ, sur `main`) | origin/main présent |

## Curriculum coverage

Statuts : `Not started` · `In progress` · `Implemented` · `Tested` · `Visualized` · `Documented`.
Une fonctionnalité n'est marquée complète que si elle fonctionne. Détail complet dans `CURRICULUM.md`.

| Sujet                                                         | Statut                                          |
| ------------------------------------------------------------- | ----------------------------------------------- |
| Tri à bulles, insertion, sélection, fusion, rapide, tas       | Visualized, Tested, Documented (héritage 1.0.0) |
| Recherche linéaire, binaire                                   | Visualized, Tested, Documented (héritage 1.0.0) |
| Parcours en largeur, en profondeur, Dijkstra (grille)         | Visualized, Tested, Documented (héritage 1.0.0) |
| Pile, file, file circulaire, liste chaînée (moteur de traces) | In progress                                     |
| Autres sujets du GOAL                                         | Not started                                     |

## Testing

- Tests exécutés : `npm test` (node:test, unitaires).
- Tests passés : 17 / 17 sur la baseline.
- Tests échoués : 0.
- Tests end-to-end (Playwright) : non exécutés à ce stade (à lancer avant la PR).
- Bugs connus : aucun identifié dans le code hérité. Limite connue : la fusion ne peut pas se rejouer en permutation à chaque étape (documentée dans `docs/ARCHITECTURE.md`).

## Problems and blockers

- **Périmètre** : le GOAL décrit un produit de plusieurs mois (plus de 100 sujets, 5 langages, éditeur, quiz, progression). Je le découpe en lots testables et pousse après chaque lot plutôt que de tout annoncer d'un coup.
- **Langages** : seuls JavaScript/TypeScript sont exécutables dans le navigateur de façon sûre. Python, Java, C++ et Rust ne sont pas exécutés dans la page ; ils ne seront ajoutés que comme code d'exemple affiché, et seulement s'ils sont testés (voir `DECISIONS.md`).
- **Pas de dépôt « existant » à part celui-ci** : le répertoire personnel n'est pas un dépôt git. Le dépôt utilisé est `projects/evo/algoverse`.

## Next actions

1. Terminer le lot 2 : `src/structures.ts` (pile, file, file circulaire, liste chaînée) avec traces et tests.
2. Lot 3 : recherches avancées (saut, interpolation, exponentielle, ternaire) avec traces et tests.
3. Lot 4 : tri par comptage et tri radix avec traces et tests.
4. Lot 5 : intégrer les nouveaux algorithmes dans l'interface (sélecteur, contrôles existants).
5. Lancer `npm run check` complet (dont e2e), mettre à jour `CHANGELOG.md`, ouvrir une PR vers `main` (CI sur PR).

## Decisions

Voir `DECISIONS.md`.

## Historique

Les commits sont la référence exacte ; ce tableau est mis à jour à chaque point de contrôle.
