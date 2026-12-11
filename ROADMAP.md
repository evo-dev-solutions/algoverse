# ROADMAP

Plan d'implémentation de la mission (voir `GOAL.md`). Les phases suivent celles du GOAL, §12. Le statut courant est dans `PROJECT_PROGRESS.md`.

| Phase | Contenu                                                                                   | État                                                                                             |
| ----- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1     | Analyse du dépôt et architecture                                                          | Fait (ARCHITECTURE.md, DECISIONS.md)                                                             |
| 2     | Système de design et fondations de l'application (navigation, thèmes, responsive)         | Fait (barre latérale, thèmes, tiroir mobile, Impeccable)                                         |
| 3     | Moteur de visualisation (traces, lecture, contrôles)                                      | Fait : barres, grilles, structures, arbres, tableaux                                             |
| 4     | Fondamentaux (complexité, récursion)                                                      | Non commencé                                                                                     |
| 5     | Structures de données de base (tableaux, listes, piles, files, tables de hachage, arbres) | En cours (7 structures dessinées)                                                                |
| 6     | Tris et recherches complets                                                               | En grande partie (9 tris, 6 recherches)                                                          |
| 7     | Graphes (création, parcours, plus courts chemins, arbres couvrants)                       | En cours (BFS, DFS, Dijkstra, tri topologique, Kruskal, Prim, Bellman-Ford)                      |
| 8     | Programmation dynamique, glouton, retour arrière, chaînes                                 | En cours (LCS, distance d'édition, sac à dos 0/1, sélection d'activités, Huffman, N reines, KMP) |
| 9     | Structures et algorithmes avancés (tas, AVL, Union-Find, flots, etc.)                     | Non commencé                                                                                     |
| 10    | Système d'apprentissage (leçons, quiz, progression)                                       | En cours (fiches, progression, quiz tris/recherches, code des 33 sujets)                         |
| 11    | Assurance qualité (tests, performance, accessibilité)                                     | Non commencé                                                                                     |
| 12    | Finition et documentation                                                                 | Non commencé                                                                                     |

## Lots en cours

1. **Fait** — programmation dynamique : LCS, distance d'édition, sac à dos 0/1 (PR #3).
2. **Fait** — retour arrière : N reines sur un échiquier tracé (PR #3).
3. **Fait** — chaînes : KMP avec sa table des préfixes (PR #3).
4. **Fait** — graphes dessinés : tri topologique, Kruskal, Prim (PR #3).
5. **Fait** — carte de code testée pour les 33 sujets, ligne éclairée à chaque étape (PR #3).
6. **Fait** — arbre AVL avec rotations tracées (PR #4).
7. **Fait** — trie (PR #4).
8. **Fait** — Bellman-Ford, arbres AVL, trie, sélection d'activités ; quiz « prochaine décision » pour Kruskal, Bellman-Ford, ABR, AVL et activités.
9. **Fait** — codage de Huffman, quiz des tableaux, fondamentaux (croissance du travail, grand O).
10. **Fait** — parcours débutant, intermédiaire et avancé, prérequis de chaque sujet.
11. **Suivant** — quiz de Huffman et des recherches sur grille, récursivité dans les fondamentaux.

## Risques techniques

- **Taille de l'interface** : chaque nouveau sujet ajoute des contrôles. Le GOAL demande de garder l'espace de visualisation prioritaire ; à surveiller à chaque lot.
- **Mémoire des traces** : chaque étape est une copie complète. Acceptable pour les petites tailles pédagogiques (le README limite déjà à 40 valeurs) ; à revoir avant d'accepter de grands tableaux.
- **Tests e2e** : nécessitent Playwright et un navigateur ; à lancer avant chaque PR.
