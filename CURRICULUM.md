# CURRICULUM

Programme visé (GOAL.md, §2). Statuts : `Not started` · `In progress` · `Implemented` · `Tested` · `Visualized` · `Documented`.

Niveaux : **Fondamental** (débutant à intermédiaire) ou **Avancé** (compétition, spécialisé). Les sujets avancés sont séparés pour que le parcours d'apprentissage reste lisible.

## A. Fondamentaux

| Sujet                                                                      | Niveau      | Statut                                                   |
| -------------------------------------------------------------------------- | ----------- | -------------------------------------------------------- |
| Complexité temporelle et spatiale, Big O, Ω, Θ                             | Fondamental | Not started                                              |
| Meilleur, moyen, pire cas ; analyse amortie                                | Fondamental | Not started                                              |
| Récursion et pile d’appels (arbre d’appels, mémoïsation)                   | Fondamental | Visualized, Tested (nombre d’appels, profondeur de pile) |
| Itération, diviser pour régner                                             | Fondamental | Not started                                              |
| Glouton, programmation dynamique, retour arrière, force brute, mémoïsation | Fondamental | Not started                                              |

## B. Structures de données

| Structure                                                                | Niveau        | Statut                                                                 |
| ------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------------------- |
| Pile (stack)                                                             | Fondamental   | Visualized (lot 2 ; dessinée dans l'interface, e2e tested)             |
| File (queue)                                                             | Fondamental   | Tested (lot 2, traces + tests)                                         |
| File circulaire                                                          | Fondamental   | Visualized (lot 2 ; dessinée dans l'interface, e2e tested)             |
| Liste chaînée simple                                                     | Fondamental   | Visualized (lot 2 ; dessinée dans l'interface, e2e tested)             |
| Tableau, tableau dynamique, chaînes                                      | Fondamental   | Not started                                                            |
| File à double entrée (deque, anneau)                                     | Intermédiaire | Visualized, Tested (opérations au hasard contre le code)               |
| Liste doublement chaînée, circulaire                                     | Fondamental   | Not started                                                            |
| File de priorité (tas min)                                               | Intermédiaire | Visualized (lot 9 : traces, tests, dessinée en arbre, e2e tested)      |
| Tables de hachage (chaînage)                                             | Fondamental   | Visualized (lot 6 : traces + tests, dessinée dans l'interface)         |
| Tables de hachage (adressage ouvert, sondage linéaire, pierres tombales) | Intermédiaire | Visualized (lot 10 : traces, tests, dessinée, e2e tested)              |
| Ensembles, dictionnaires                                                 | Fondamental   | Not started                                                            |
| Arbres binaires de recherche (ABR)                                       | Intermédiaire | Visualized (lot 11 : traces, tests, dessinée en arbre, e2e tested)     |
| Arbre AVL                                                                | Avancé        | Visualized, Tested, Documented (`src/avl.ts`, code testé)              |
| Arbre rouge-noir                                                         | Intermédiaire | Not started                                                            |
| Trie                                                                     | Intermédiaire | Visualized, Tested, Documented (`src/trie.ts`, code testé)             |
| B-arbres, B+ arbres                                                      | Avancé        | Not started                                                            |
| Union-Find (union par taille, compression de chemin)                     | Avancé        | Visualized, Tested (contre un réétiquetage naïf, hauteur ≤ log₂ n)     |
| Arbre de Fenwick (sommes de préfixes)                                    | Avancé        | Visualized, Tested (contre des sommes directes, log₂ n + 1 cases)      |
| Filtre de Bloom (16 bits, 3 hachages)                                    | Avancé        | Visualized, Tested (jamais de faux non, faux oui exactement prédits)   |
| Arbre de segments (minimum sur une plage)                                | Avancé        | Visualized, Tested (contre un parcours direct, O(log n) nœuds visités) |
| Graphes (matrice et liste d'adjacence)                                   | Fondamental   | Partiel (grille, héritage 1.0.0)                                       |

## C. Tris

| Tri                          | Niveau        | Statut                                                       |
| ---------------------------- | ------------- | ------------------------------------------------------------ |
| Bulles, sélection, insertion | Fondamental   | Visualized (héritage 1.0.0)                                  |
| Fusion, rapide, tas          | Intermédiaire | Visualized (héritage 1.0.0)                                  |
| Comptage, radix, seau        | Intermédiaire | Comptage, radix, seau : Visualized (lots 4 et 7, e2e tested) |
| Shell, Timsort, IntroSort    | Avancé        | Shell, Timsort simplifié, IntroSort : Visualized, Tested     |

## D. Recherches

| Recherche                                    | Niveau        | Statut                                                             |
| -------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| Linéaire, binaire                            | Fondamental   | Visualized (héritage 1.0.0)                                        |
| Saut, interpolation, exponentielle, ternaire | Intermédiaire | Visualized (lot 3, in the search menu, e2e tested)                 |
| Borne inférieure (première valeur ≥ cible)   | Intermédiaire | Visualized, Tested (doublons, point d’insertion, quiz)             |
| Deux pointeurs (somme d’une paire)           | Intermédiaire | Visualized, Tested (contre toutes les paires, légendes chiffrées)  |
| Fenêtre glissante (k voisins les meilleurs)  | Intermédiaire | Visualized, Tested (contre toutes les fenêtres, lectures comptées) |
| Recherche par hachage, recherche dans un ABR | Intermédiaire | Not started                                                        |

## E. Graphes

| Algorithme                                    | Niveau        | Statut                                                         |
| --------------------------------------------- | ------------- | -------------------------------------------------------------- |
| Parcours en largeur, en profondeur            | Fondamental   | Visualized (héritage 1.0.0, sur grille)                        |
| Dijkstra                                      | Intermédiaire | Visualized (héritage 1.0.0, sur grille)                        |
| Floyd-Warshall (toutes les paires, tableau)   | Avancé        | Visualized, Tested (contre Bellman-Ford de chaque nœud)        |
| A\* (estimation de Manhattan)                 | Avancé        | Visualized, Tested (même coût que Dijkstra, moins de visites)  |
| Tri topologique, Kruskal, Prim                | Intermédiaire | Visualized, Tested (graphe nœuds-arêtes, union-find)           |
| Codage de Huffman (glouton)                   | Avancé        | Visualized, Tested (codes sans préfixe, coût minimal)          |
| Croissance du travail, grand O (fondamentaux) | Débutant      | Visualized, Tested (comptes réels des boucles)                 |
| Tri de Shell                                  | Intermédiaire | Visualized, Tested (comparaisons et échanges)                  |
| Timsort simplifié (séries de 4, puis fusions) | Avancé        | Visualized, Tested (séries triées avant fusion, code exécuté)  |
| IntroSort (rapide, puis tas si trop profond)  | Avancé        | Visualized, Tested (passage au tas sur entrée triée)           |
| Sélection d’activités (glouton)               | Intermédiaire | Visualized, Tested (contre tous les sous-ensembles)            |
| Bellman-Ford (poids négatifs)                 | Avancé        | Visualized, Tested (contre Floyd-Warshall)                     |
| Composantes fortement connexes (Kosaraju)     | Avancé        | Visualized, Tested (contre l’accessibilité dans les deux sens) |
| Flot maximum (Edmonds-Karp) et coupe minimum  | Avancé        | Visualized, Tested (conservation, flot = coupe)                |
| Tarjan                                        | Avancé        | Not started                                                    |

## F. Programmation dynamique

| Problème                                              | Niveau        | Statut                                                               |
| ----------------------------------------------------- | ------------- | -------------------------------------------------------------------- |
| Plus longue sous-suite commune (LCS)                  | Intermédiaire | Visualized, Tested (tableau tracé, retour en arrière, mots au choix) |
| Distance d'édition (Levenshtein)                      | Intermédiaire | Visualized, Tested (liste des modifications rejouée dans les tests)  |
| Sac à dos 0/1                                         | Avancé        | Visualized, Tested (comparé à toutes les combinaisons d'objets)      |
| Fibonacci (tabulation, appels de la récursion simple) | Fondamental   | Visualized, Tested (valeurs et nombre d’appels comptés)              |
| Rendu de monnaie (le moins de pièces)                 | Intermédiaire | Visualized, Tested (contre la recherche exhaustive, glouton comparé) |
| Plus longue sous-suite croissante                     | Intermédiaire | Visualized, Tested (contre tous les sous-ensembles)                  |
| Sous-tableau de somme maximale (Kadane)               | Intermédiaire | Visualized, Tested (contre toutes les suites, quiz)                  |

## H. Retour arrière

| Problème                             | Niveau        | Statut                                                                              |
| ------------------------------------ | ------------- | ----------------------------------------------------------------------------------- |
| N reines                             | Intermédiaire | Visualized, Tested (échiquier 4 à 8, conflits et retours, comparé aux permutations) |
| Sudoku, sous-ensembles, permutations | Intermédiaire | Not started                                                                         |

## I. Chaînes

| Algorithme                          | Niveau | Statut                                                                              |
| ----------------------------------- | ------ | ----------------------------------------------------------------------------------- |
| Knuth–Morris–Pratt (KMP)            | Avancé | Visualized, Tested (table des préfixes, glissements, comparé à la recherche simple) |
| Rabin–Karp, Z, tableau des suffixes | Avancé | Not started                                                                         |

## G. Glouton, J. Avancé

Non commencé. Voir `ROADMAP.md` (phases 8 et 9).
