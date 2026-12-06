# ROADMAP

Plan d'implémentation de la mission (voir `GOAL.md`). Les phases suivent celles du GOAL, §12. Le statut courant est dans `PROJECT_PROGRESS.md`.

| Phase | Contenu                                                                                   | État                                                   |
| ----- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1     | Analyse du dépôt et architecture                                                          | Fait (ARCHITECTURE.md, DECISIONS.md)                   |
| 2     | Système de design et fondations de l'application (navigation, thèmes, responsive)         | Hérité en partie (1.0.0) ; à étendre                   |
| 3     | Moteur de visualisation (traces, lecture, contrôles)                                      | En cours : traces étendues aux structures              |
| 4     | Fondamentaux (complexité, récursion)                                                      | Non commencé                                           |
| 5     | Structures de données de base (tableaux, listes, piles, files, tables de hachage, arbres) | En cours (pile/file/liste)                             |
| 6     | Tris et recherches complets                                                               | En cours (tri par comptage/radix, recherches avancées) |
| 7     | Graphes (création, parcours, plus courts chemins, arbres couvrants)                       | Partiel (BFS, DFS, Dijkstra hérités)                   |
| 8     | Programmation dynamique, glouton, retour arrière, chaînes                                 | Non commencé                                           |
| 9     | Structures et algorithmes avancés (tas, AVL, Union-Find, flots, etc.)                     | Non commencé                                           |
| 10    | Système d'apprentissage (leçons, quiz, progression)                                       | Non commencé                                           |
| 11    | Assurance qualité (tests, performance, accessibilité)                                     | Non commencé                                           |
| 12    | Finition et documentation                                                                 | Non commencé                                           |

## Lots en cours

1. **Lot 2** — `src/structures.ts` : pile, file, file circulaire, liste chaînée, avec traces et tests.
2. **Lot 3** — recherches avancées (saut, interpolation, exponentielle, ternaire).
3. **Lot 4** — tri par comptage et tri radix.
4. **Lot 5** — intégration dans l'interface.

## Risques techniques

- **Taille de l'interface** : chaque nouveau sujet ajoute des contrôles. Le GOAL demande de garder l'espace de visualisation prioritaire ; à surveiller à chaque lot.
- **Mémoire des traces** : chaque étape est une copie complète. Acceptable pour les petites tailles pédagogiques (le README limite déjà à 40 valeurs) ; à revoir avant d'accepter de grands tableaux.
- **Tests e2e** : nécessitent Playwright et un navigateur ; à lancer avant chaque PR.
