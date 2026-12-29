# RAPPORT — session du 2026-12-06

## Fait

- Mission rattachée au dépôt existant AlgoVerse (`DECISIONS.md`, D1), branche `feat/curriculum-expansion`, PR #1.
- 25 sujets jouables pas à pas, tous testés jusqu'à leur dernière étape :
  - recherches : linéaire, dichotomique, saut, exponentielle, interpolation, ternaire ;
  - tris : bulles, sélection, insertion, fusion, rapide, tas, comptage, radix, seau ;
  - structures : pile, file circulaire, liste chaînée, deux tables de hachage, tas min, arbre binaire de recherche ;
  - graphes : largeur, profondeur, Dijkstra.
- Refonte de l'expérience, à la demande de l'utilisateur (« very amazing, very intuitive ») :
  - barre latérale par catégorie, avec niveaux, recherche et progression mémorisée ;
  - frise des étapes, raccourcis clavier, légende des couleurs ;
  - fiche de leçon (principe, quand l'utiliser, quand l'éviter, coûts, sujet suivant) ;
  - thèmes, tiroir mobile ;
  - arbres dessinés en grands nœuds ronds ;
  - légendes traduites en français.

- Passe de design avec le skill Impeccable, installé globalement après relecture (`DECISIONS.md`, D9) :
  - polices Atkinson Hyperlegible auto-hébergées ;
  - explication en grand sous le canevas ;
  - barres qui glissent lors d'un échange ;
  - plus d'étiquette au-dessus des titres ni de cartes imbriquées ;
  - contrastes relevés.
    Le détecteur Impeccable passe de 9 constats à 0.
- Site du studio retravaillé avec Impeccable, dans le respect de la charte graphique : PR https://github.com/evo-dev-solutions/evo-dev-solutions/pull/10.
- Cycle de 2 h (D6) : PR #1 fusionnée dans `main` à 21:31, PR #2 ouverte pour la suite.

## Vérification

- 99 tests unitaires et 16 tests e2e passent ; typecheck, lint, build et prettier passent.
- Vérifié à l'œil dans le navigateur :
  - bureau en 1440 × 900, en thème clair et sombre ;
  - mobile en 375 × 812, en français, tiroir compris ;
  - aucune erreur console.

## Ce qui reste

- Fusionner la PR #2 d'AlgoVerse et la PR #10 du studio au prochain cycle (vers 23:30), si la CI est verte.
- Chapitres non commencés : AVL, rouge-noir, trie, graphes avancés, programmation dynamique, glouton, retour arrière, chaînes, quiz, panneau de code. Voir `CURRICULUM.md`.
- Le GOAL demande au moins 12 heures de travail. Environ 1 h 30 a été faite : **l'objectif n'est pas atteint**.

## Blocages

- **Netlify (résolu)** : le site est maintenant publié sur GitHub Pages, à https://evo-dev-solutions.github.io/algoverse/ (D10). Historique : le déploiement du 2026-12-06 à 21:05 a été refusé (« Account credit usage exceeded »). Le compte gratuit a épuisé ses 300 crédits de la période. Continuer exigerait d'acheter des crédits, ce que je ne fais pas. La nouvelle période commence le **2026-12-10 à 09:00** (heure de Paris) ; un essai à 21:46 a pourtant été accepté : je n'avais pas revérifié, et le site en ligne est resté ancien trop longtemps.

## Décisions

Voir `DECISIONS.md` (D1 à D8). Nouveau :

- D6 : fusion dans `main` toutes les 2 heures, puis nouvelle PR et déploiement.
- D7 : Netlify bloqué (remplacé par D10).
- D10 : publication sur GitHub Pages, Netlify abandonné.
- D8 : légendes traduisibles.

## 2026-12-09 — carte de code, fusion de la PR #3, GitHub Pages

- **Fait** : carte « Le code » pour les 33 sujets. Chaque code est exécuté par les tests et comparé à l'animation : même résultat, mêmes comparaisons, échanges et lectures, même état interne pour les structures. La ligne de l'étape en cours est éclairée.
- **Corrigé** : débordement horizontal sur téléphone causé par une longue ligne de code.
- **Liens** : `package.json`, sitemap, robots, SECURITY et kit de lancement pointent vers GitHub Pages.
- **Fusion** : PR #3 fusionnée dans `main` à 16:38 (CI verte), PR #4 ouverte, GitHub Pages republié et vérifié en ligne : <https://evo-dev-solutions.github.io/algoverse/>.
- **Tests** : 163 unitaires et 22 end-to-end passent.
- **En attente de décision** : la suppression du site Netlify `evo-dev-solutions`. On ne peut pas supprimer seulement `/algoverse/` : il faut supprimer le site entier, studio compris. `regex-for-humans-rosetta` et `blob-physarum` ne sont pas encore sur GitHub Pages.
- **Honnêteté sur le temps** : environ 3 h 30 de travail effectif en tout ; le minimum de 12 h du GOAL n'est pas atteint.

## 2026-12-09 (suite) — AVL, trie, Bellman-Ford, fusion de la PR #4

- **Nouveaux sujets** : arbre AVL (rotations simples et doubles), trie (mots et préfixes), Bellman-Ford (poids négatifs, passes jusqu’à stabilité). 36 sujets, chacun avec son code testé contre l’animation.
- **Dessin** : les poids s’affichent maintenant sur les graphes orientés quand ils comptent.
- **Fusion** : PR #4 fusionnée dans `main` à 17:03 (CI verte), branche `feat/learning-more` ouverte, GitHub Pages republié et vérifié en ligne.
- **En attente de ta réponse** : supprimer le site Netlify `evo-dev-solutions` (studio + `/algoverse/`) est irréversible et efface aussi le studio ; rien n’a été supprimé.

## 2026-12-11 — Fibonacci, Floyd-Warshall, fusion de la PR #5

- **Livré dans la PR #5** (fusionnée à 15:45, CI verte, commit de fusion `43f3149`) : parcours d’apprentissage, prérequis, indices de quiz, 12 défis de code dans un bac à sable isolé, audit d’accessibilité axe-core (clair et sombre), croissance du travail (grand O), sélection d’activités, Huffman, tri de Shell, Fibonacci et Floyd-Warshall. 42 sujets, 201 tests unitaires, 29 tests de bout en bout.
- **CI** : l’échec venait du logo ajouté sur `main` par une autre session (`index.html` mal formaté une fois fusionné). Branche resynchronisée avec `main`, fichier formaté ; la CI affiche maintenant le diff Prettier quand ce contrôle échoue.
- **En ligne** : GitHub Pages republié, Fibonacci et Floyd-Warshall vérifiés sur <https://evo-dev-solutions.github.io/algoverse/>.
- **Suite** : branche `feat/curriculum-gaps` (A\*, union-find, détection de cycle, escaliers, deque).
- **Toujours en attente** : la suppression du site Netlify reste à ta confirmation explicite.

## 2026-12-11 (soir) — fusion de la PR #6

- **Livré dans la PR #6** (fusionnée à 20:15, CI verte, commit de fusion `3ac558a`) : détection de cycle, rendu de monnaie, A\*, plus longue sous-suite croissante, deque, union-find (forêt de liens parents), récursion et pile d’appels (avec mémoïsation), carte de comparaison des tris (course contre un rival), graphe dessiné au-dessus du tableau de Floyd-Warshall. 49 sujets, 218 tests unitaires, 30 tests de bout en bout.
- **En ligne** : GitHub Pages republié ; huit des nouveaux sujets ouverts et joués jusqu’au bout sur <https://evo-dev-solutions.github.io/algoverse/>, sans erreur.
- **Retard** : la fusion prévue vers 17:45 a eu lieu à 20:15, la session ayant été coupée par la limite d’usage entre-temps.
- **Suite** : branche `feat/learning-depth` (composantes fortement connexes, quiz de Huffman, diviser pour régner).
- **Toujours en attente** : la suppression du site Netlify reste à ta confirmation explicite.

## 2026-12-11 (nuit) — fusion de la PR #7

- **Livré dans la PR #7** (fusionnée à 21:54, CI verte, commit de fusion `e8a7be9`) : 10 sujets de plus, 59 au total.
  - Graphes : composantes fortement connexes (Kosaraju), flot maximum (Edmonds-Karp, jusqu’à la coupe minimale).
  - Structures : arbre de Fenwick, arbre de segments, filtre de Bloom.
  - Tris : Timsort simplifié, IntroSort.
  - Techniques sur tableaux : deux pointeurs, fenêtre glissante.
  - Programmation dynamique : sous-tableau de somme maximale (Kadane).
- **Bac à sable** : tes propres valeurs, ou des formes prêtes (triées, inversées, presque triées, peu de valeurs distinctes) pour voir le meilleur et le pire cas de chaque tri.
- **Quiz** : neuf de plus, chacun avec un indice : rendu de monnaie, sous-suite croissante, union-find, récursion, Prim, deux pointeurs, fenêtre glissante, Kadane et Timsort. Timsort reprend le quiz générique des tris.
- **Choix notés dans DECISIONS (D13)** : Timsort et IntroSort sont des versions simplifiées, et la page le dit. La table des coûts donne le coût de la version montrée.
- **Tests** : 248 unitaires, 37 de bout en bout (dont l’audit d’accessibilité).
- **En ligne** : GitHub Pages republié à 21:55. Les dix nouveaux sujets ont été ouverts sur <https://evo-dev-solutions.github.io/algoverse/> et joués jusqu’à leur dernière étape, sans erreur ; la barre latérale compte 59 sujets.
- **Suite** : branche `feat/practice-loop`.
- **Toujours en attente** : la suppression du site Netlify reste à ta confirmation explicite.
