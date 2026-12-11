# PROJECT_PROGRESS — source de vérité de la mission

## Mission status

- **Mission** : transformer AlgoVerse (1.0.0) en plateforme complète d'apprentissage des algorithmes et structures de données (voir `GOAL.md` dans le dossier personnel, et `ROADMAP.md`).
- **Mission start time** : 2026-12-06 20:18 (heure de Paris, date de `GOAL.md`).
- **Last update** : 2026-12-09 17:00.
- **Elapsed execution time** : environ 2 h 40 (20:18 → 22:55). Le minimum de 12 h du GOAL n'est pas atteint.
- **Overall completion estimate** : environ 34 % de la mission complète. Le socle (traces, interface, système d'apprentissage, tests) est en place ; la plupart des chapitres du programme restent à écrire.
- **Current development phase** : expérience d'apprentissage (phase 7) et chapitres structures, recherches, tris (phases 5 et 6).
- **Cycle de livraison** : toutes les 2 heures, fusion de la PR dans `main`, nouvelle PR, publication sur GitHub Pages (`DECISIONS.md`, D6 et D10). En ligne : https://evo-dev-solutions.github.io/algoverse/.

## Completed work

- 60 sujets jouables pas à pas, en français et en anglais :
  - **Recherche** : linéaire, dichotomique, par saut, exponentielle, par interpolation, ternaire, borne inférieure, deux pointeurs (somme d’une paire), fenêtre glissante.
  - **Tri** : bulles, sélection, insertion, Shell, fusion, rapide, tas, Timsort simplifié, IntroSort, comptage, radix, seau.
  - **Structures** : pile, file circulaire, file à double entrée, liste chaînée, table de hachage (chaînage), table à adressage ouvert, file de priorité (tas min), arbre binaire de recherche, arbre AVL (rotations tracées), trie, union-find, filtre de Bloom, arbre de Fenwick, arbre de segments.
  - **Graphes** : parcours en largeur, en profondeur, Dijkstra, A\* ; tri topologique, Kruskal (union-find), Prim, Bellman-Ford, détection de cycle, composantes fortement connexes, flot maximum sur un graphe dessiné.
  - **Retour arrière** : N reines, de 4 × 4 à 8 × 8.
  - **Chaînes** : Knuth–Morris–Pratt (table des préfixes, glissements).
  - **Programmation dynamique** : Fibonacci, rendu de monnaie, sous-tableau de somme maximale (Kadane), plus longue sous-suite croissante, plus longue sous-suite commune, distance d'édition, sac à dos 0/1, Floyd-Warshall (tableaux tracés, retour en arrière).
- Interface d'apprentissage :
  - barre latérale par catégorie, avec niveaux, recherche et progression mémorisée ;
  - liste « À revoir » : les sujets où une réponse récente au quiz était fausse, jusqu’à trois bonnes d’affilée (« maîtrisé ») ;
  - frise des étapes, raccourcis clavier, légende des couleurs ;
  - fiche de leçon : principe, quand l'utiliser, quand l'éviter, coûts honnêtes, sujet suivant ;
  - thème clair, sombre ou automatique ; tiroir sur mobile.
- Légendes des structures traduites (`src/trace-text.ts`).
- Quiz « Que se passe-t-il ensuite ? » sur tous les tris et recherches (`src/quiz.ts`), tiré de la vraie trace, avec score par sujet (commit `28e7d63`).
- Carte « Le code » sous la scène pour 33 sujets sur 33 (`src/listings.ts`, `src/code-panel.ts`) : code TypeScript commenté, coloré, avec la ligne de l'étape en cours éclairée et répétée sous la légende, plus un exemple (entrée et sortie attendue). Les tests exécutent chaque code et vérifient qu'il rend le même résultat que l'animation, avec les mêmes comparaisons et échanges.

## Current work

- PR #1 et PR #2 fusionnées (PR #2 à 21:45, commit `137756f`) ; la suite se fait sur `feat/dp-chapter`. Prochaine fusion vers minuit (D6).
- Passe de design Impeccable faite (commit `66ea5b4`, détecteur : 9 constats → 0). Site du studio : PR #10 fusionnée, PR #11 (GitHub Pages) ouverte.

## Recent Git activity

- PR #1 (`feat/curriculum-expansion`) fusionnée dans `main` le 2026-12-06 à 21:31 (commit de fusion `ccffe90`).
- PR #2 (`feat/design-pass`) fusionnée dans `main` le 2026-12-06 à 21:45 (commit de fusion `137756f`).
- PR #3 (`feat/dp-chapter`) fusionnée dans `main` le 2026-12-09 à 16:38 (commit de fusion `f42826f`) : programmation dynamique, N reines, KMP, graphes dessinés, carte de code des 33 sujets. Publication sur GitHub Pages juste après.
- PR #4 (`feat/learning-next`) fusionnée dans `main` le 2026-12-09 à 17:03 (commit de fusion `e611867`) : arbre AVL, trie, Bellman-Ford. GitHub Pages republié et vérifié en ligne.
- PR #5 (`feat/learning-more`) fusionnée dans `main` le 2026-12-11 à 15:45 (commit de fusion `43f3149`) : parcours, défis de code, audit d’accessibilité, Fibonacci, Floyd-Warshall. GitHub Pages republié et vérifié en ligne.
- PR #6 (`feat/curriculum-gaps`) fusionnée dans `main` le 2026-12-11 à 20:15 (commit de fusion `3ac558a`) : cycles, rendu de monnaie, A\*, LIS, deque, union-find, récursion, comparaison des tris. GitHub Pages republié et vérifié en ligne.
- Branche en cours : `feat/learning-more` (PR suivante).

| Commit    | Message                                                                      |
| --------- | ---------------------------------------------------------------------------- |
| `b2ffb0a` | feat(code): tested code listings for 16 topics, line-mapped to their traces  |
| `d89791d` | feat(graphs): topological sort, Kruskal and Prim on a drawn graph            |
| `b5cddc4` | feat(strings): Knuth-Morris-Pratt with its prefix table                      |
| `e142085` | feat(backtracking): N-Queens on a drawn board                                |
| `4a7dc12` | feat(dp): draw the tables and add the dynamic programming chapter            |
| `74ad2a0` | feat(dp): traced tables for LCS, edit distance and 0/1 knapsack              |
| `28e7d63` | feat(quiz): predict the next step on sorts and searches                      |
| `66ea5b4` | design pass (Impeccable)                                                     |
| `636b558` | feat(ui): curriculum sidebar, timeline, lesson panel and translated captions |
| `1848f4b` | feat(learning): add curriculum catalog, lesson text and preferences          |
| `1469516` | feat(structures): draw the binary search tree and open-addressing table      |
| `43f5a20` | feat(trees): add traced binary search tree                                   |
| `b051950` | feat(hashing): add traced open-addressing hash table                         |
| `f59db7b` | feat(heap): draw the min-heap priority queue as a tree                       |
| `b8f13ec` | feat(heap): add traced min-heap priority queue                               |
| `b612d7b` | feat(structures): draw stack, circular queue, linked list and hash table     |
| `5f1f192` | feat(hashing): add traced chained hash table                                 |
| `e9f61cf` | feat(sorting): add bucket sort with traces, menu entry and e2e coverage      |
| `3139ff4` | feat(sorting): add traced counting and radix sort                            |
| `351e423` | feat(search): add jump, interpolation, exponential and ternary search traces |
| `1fb75c3` | feat(structures): add traced stack, circular queue and linked list           |

## Curriculum coverage

Statuts : `Not started` · `In progress` · `Implemented` · `Tested` · `Visualized` · `Documented`.
Une fonctionnalité n'est marquée complète que si elle fonctionne. Détail complet dans `CURRICULUM.md`.

| Sujet                                                                    | Statut                         |
| ------------------------------------------------------------------------ | ------------------------------ |
| Tris (bulles, sélection, insertion, fusion, rapide, tas)                 | Visualized, Tested, Documented |
| Tris linéaires (comptage, radix, seau)                                   | Visualized, Tested, Documented |
| Recherches (linéaire, binaire, saut, exponentielle, interpolation, ter.) | Visualized, Tested, Documented |
| Graphes (largeur, profondeur, Dijkstra sur grille)                       | Visualized, Tested, Documented |
| Graphes (tri topologique, Kruskal, Prim)                                 | Visualized, Tested, Documented |
| Pile, file circulaire, liste chaînée                                     | Visualized, Tested, Documented |
| Tables de hachage (chaînage, adressage ouvert)                           | Visualized, Tested, Documented |
| File de priorité (tas min), arbre binaire de recherche                   | Visualized, Tested, Documented |
| Système d'apprentissage (parcours, progression, recherche, fiches)       | Implemented, Tested            |
| Programmation dynamique (LCS, distance d'édition, sac à dos 0/1)         | Visualized, Tested, Documented |
| Retour arrière (N reines)                                                | Visualized, Tested, Documented |
| Chaînes (KMP)                                                            | Visualized, Tested, Documented |
| Arbre AVL (insertion, recherche, rotations)                              | Visualized, Tested, Documented |
| Trie (insertion, mot, préfixe)                                           | Visualized, Tested, Documented |
| Rouge-noir, graphes avancés, glouton                                     | Not started                    |
| Quiz « étape suivante » (tris et recherches)                             | Implemented, Tested            |
| Quiz des structures et graphes, autres langages                          | Not started                    |
| Panneau de code (33 sujets sur 33), exemple entrée/sortie                | Implemented, Tested            |

## Testing

- Unitaires (`npm test`) : 255 / 255 passent ; 39 tests de bout en bout dont un audit d’accessibilité axe-core (clair et sombre), dont 21 sur le code affiché : chaque code est compilé et exécuté sur des entrées au hasard et comparé à la trace (résultat, comparaisons, échanges, lectures).
- End-to-end (`npm run test:e2e`) : 22 / 22 passent. Ils couvrent la carte de code (ligne éclairée qui suit les étapes), la recherche de sujets, le clavier, la frise, la progression, le thème, le sujet suivant, le tiroir mobile, le quiz, et chacun des 33 sujets joué jusqu'à sa dernière étape sans erreur console.
- Typecheck, lint, build, `prettier --check` : passent.
- Bugs corrigés dans ce lot : bouton Lecture resté sur « Pause » un temps après la dernière étape ; tiroir fermé encore atteignable au clavier.

## Problems and blockers

- **Hébergement** : Netlify abandonné à la demande de l'utilisateur ; publication sur GitHub Pages depuis `main` (D10).
- **Périmètre** : le GOAL décrit un produit de plusieurs mois. Je le découpe en lots testables.
- **Langages** : seul TypeScript est exécuté dans la page (D3).

## Next actions

1. Au cycle suivant : fusionner la PR en cours (CI verte), ouvrir la suivante, relancer la publication GitHub Pages et vérifier la page en ligne.
2. Fusionner la PR #11 du studio (passage à GitHub Pages) dès que sa CI est verte.
3. Quiz des structures et des graphes.
4. Chapitres suivants : Bellman-Ford, glouton (sélection d'activités, Huffman), fondamentaux (complexité).

## Decisions

Voir `DECISIONS.md` (D1 à D11).
