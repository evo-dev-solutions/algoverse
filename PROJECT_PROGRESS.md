# PROJECT_PROGRESS — source de vérité de la mission

## Mission status

- **Mission** : transformer AlgoVerse (1.0.0) en plateforme complète d'apprentissage des algorithmes et structures de données (voir `GOAL.md` dans le dossier personnel, et `ROADMAP.md`).
- **Mission start time** : 2026-12-06 20:18 (heure locale, date de `GOAL.md`).
- **Last update** : 2026-12-06 (commit `5f1f192`).
- **Elapsed execution time** : ~ 10 minutes de temps réel (20:18 → 20:27). Le minimum de 12 h du GOAL n'est donc pas atteint.
- **Overall completion estimate** : ~ 10 % de la mission complète.
- **Current development phase** : Phase 5 à 6 (structures, recherches et tris) ; phase 3 (moteur de visualisation) à étendre aux structures.
- **Minimum 12 h requirement** : non atteint à ce stade. Ce document est tenu à jour pour qu'une reprise puisse continuer exactement où l'on s'est arrêté.

## Completed work

- Inspection du dépôt existant (`projects/evo/algoverse`, remote `origin`, branche `main` à `7693096`).
- Baseline vérifiée : 17 tests unitaires verts, `typecheck`, `lint`, `build` verts.
- Branche de travail `feat/curriculum-expansion` (créée depuis `main`, `main` non modifié).
- Documents de pilotage : `PROJECT_PROGRESS.md`, `ROADMAP.md`, `CURRICULUM.md`, `DECISIONS.md`.

## Current work

- Aucun lot en cours. Prochain lot : dessiner la pile, la file circulaire et la liste chaînée dans l'interface (ils ont déjà leurs traces et tests).

## Recent Git activity

Branche `feat/curriculum-expansion`, poussée sur `origin`. PR ouverte : https://github.com/evo-dev-solutions/algoverse/pull/1 (non fusionnée).

| Commit    | Message                                                                      | Push   |
| --------- | ---------------------------------------------------------------------------- | ------ |
| `43f5a20` | feat(trees): add traced binary search tree                                   | poussé |
| `b051950` | feat(hashing): add traced open-addressing hash table                         | poussé |
| `f59db7b` | feat(heap): draw the min-heap priority queue as a tree                       | poussé |
| `b8f13ec` | feat(heap): add traced min-heap priority queue                               | poussé |
| `b612d7b` | feat(structures): draw stack, circular queue, linked list and hash table     | poussé |
| `5f1f192` | feat(hashing): add traced chained hash table                                 | poussé |
| `e9f61cf` | feat(sorting): add bucket sort with traces, menu entry and e2e coverage      | poussé |
| `5f21bb4` | feat(ui): expose counting, radix and four advanced searches in the menus     | poussé |
| `3139ff4` | feat(sorting): add traced counting and radix sort                            | poussé |
| `6d09544` | docs(progress): record lots 2 and 3, format markdown                         | poussé |
| `351e423` | feat(search): add jump, interpolation, exponential and ternary search traces | poussé |
| `1fb75c3` | feat(structures): add traced stack, circular queue and linked list           | poussé |
| `06d0644` | docs(progress): add mission tracking, roadmap, curriculum and decisions      | poussé |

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

- Unitaires (`npm test`) : 46 / 46 passent (17 hérités, 29 nouveaux).
- Typecheck, lint, build : passent.
- End-to-end (`npm run test:e2e`) : 8 / 8 passent, dont un test qui joue chaque nouvel algorithme jusqu'à sa dernière étape sans erreur console.
- `prettier --check` : passe sur les fichiers suivis (seul `HANDOFF.md`, fichier local exclu de git, est signalé).
- Bugs connus : aucun identifié. Limites : la fusion ne se rejoue pas en permutation (documenté) ; le tri par comptage et radix comptent les lectures comme comparaisons (documenté dans l'interface).

## Problems and blockers

- **Périmètre** : le GOAL décrit un produit de plusieurs mois (plus de 100 sujets, 5 langages, éditeur, quiz, progression). Je le découpe en lots testables et pousse après chaque lot plutôt que de tout annoncer d'un coup.
- **Langages** : seuls JavaScript/TypeScript sont exécutables dans le navigateur de façon sûre. Python, Java, C++ et Rust ne sont pas exécutés dans la page ; ils ne seront ajoutés que comme code d'exemple affiché, et seulement s'ils sont testés (voir `DECISIONS.md`).
- **Pas de dépôt « existant » à part celui-ci** : le répertoire personnel n'est pas un dépôt git. Le dépôt utilisé est `projects/evo/algoverse`.

## Next actions

1. Dessiner pile, file circulaire et liste chaînée dans l'interface (nouvelle option de menu, rendu dédié, contrôles de lecture).
2. Lot : tri par seau (bucket) avec traces et tests.
3. Lot : tables de hachage (chaînage et adressage ouvert) avec traces.
4. Ajouter un test unitaire de cohérence des dictionnaires i18n pour les nouvelles clés.
5. Après relecture de la PR par l'utilisateur : rebaser sur `main` si nécessaire, puis continuer les lots suivants.

## Decisions

Voir `DECISIONS.md`.

## Historique

Les commits sont la référence exacte ; ce tableau est mis à jour à chaque point de contrôle.
