# ROADMAP

Plan d'implémentation de la mission (voir `GOAL.md`). Les phases suivent celles du GOAL, §12. Le statut courant est dans `PROJECT_PROGRESS.md`.

| Phase | Contenu                                                                                   | État                                                                                                                           |
| ----- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1     | Analyse du dépôt et architecture                                                          | Fait (ARCHITECTURE.md, DECISIONS.md)                                                                                           |
| 2     | Système de design et fondations de l'application (navigation, thèmes, responsive)         | Fait (barre latérale, thèmes, tiroir mobile, Impeccable)                                                                       |
| 3     | Moteur de visualisation (traces, lecture, contrôles)                                      | Fait : barres, grilles, structures, arbres, tableaux                                                                           |
| 4     | Fondamentaux (complexité, récursion)                                                      | En cours (croissance du travail, grand O ; récursion à faire)                                                                  |
| 5     | Structures de données de base (tableaux, listes, piles, files, tables de hachage, arbres) | Fait (pile, file, deque, liste, deux tables de hachage, ABR)                                                                   |
| 6     | Tris et recherches complets                                                               | En grande partie (10 tris, 6 recherches, carte de comparaison)                                                                 |
| 7     | Graphes (création, parcours, plus courts chemins, arbres couvrants)                       | En grande partie (BFS, DFS, Dijkstra, A\*, tri topologique, cycles, Kruskal, Prim, Bellman-Ford, Floyd-Warshall)               |
| 8     | Programmation dynamique, glouton, retour arrière, chaînes                                 | En cours (Fibonacci, rendu de monnaie, LIS, LCS, distance d'édition, sac à dos, sélection d'activités, Huffman, N reines, KMP) |
| 9     | Structures et algorithmes avancés (tas, AVL, Union-Find, flots, etc.)                     | En cours (tas, AVL, trie, union-find dans Kruskal ; flots à faire)                                                             |
| 10    | Système d'apprentissage (leçons, quiz, progression)                                       | En cours (fiches, parcours, prérequis, quiz, indices, 12 défis de code, code des 47 sujets)                                    |
| 11    | Assurance qualité (tests, performance, accessibilité)                                     | En cours (212 tests unitaires, 30 de bout en bout, audit axe-core)                                                             |
| 12    | Finition et documentation                                                                 | Non commencé                                                                                                                   |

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
11. **Fait** — défis de code dans un bac à sable, audit d’accessibilité, tri de Shell, Fibonacci, Floyd-Warshall (PR #5).
12. **Fait** — détection de cycle, rendu de monnaie, A\*, plus longue sous-suite croissante, deque, carte de comparaison des tris (PR #6).
13. **Suivant** — union-find comme sujet à part, récursivité dans les fondamentaux, composantes fortement connexes, quiz de Huffman, Floyd-Warshall qui montre aussi le graphe.

## Risques techniques

- **Taille de l'interface** : chaque nouveau sujet ajoute des contrôles. Le GOAL demande de garder l'espace de visualisation prioritaire ; à surveiller à chaque lot.
- **Mémoire des traces** : chaque étape est une copie complète. Acceptable pour les petites tailles pédagogiques (le README limite déjà à 40 valeurs) ; à revoir avant d'accepter de grands tableaux.
- **Tests e2e** : nécessitent Playwright et un navigateur ; à lancer avant chaque PR.
