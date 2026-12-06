# DECISIONS

Choix pris en autonomie, avec la raison. Chaque entrée peut être remise en cause par un commit ultérieur.

## D1 — Réutiliser le dépôt AlgoVerse existant

- **Décision** : la mission s'exécute dans `projects/evo/algoverse` (branche `feat/curriculum-expansion`), pas dans un nouveau projet.
- **Raison** : AlgoVerse 1.0.0 est déjà une plateforme d'algorithmes visualisés (même objectif, architecture de traces saine, tests et CI en place). Repartir de zéro gaspillerait ce travail. Le GOAL demande d'« inspecter le dépôt existant et d'identifier ce qui est à conserver » : c'est ce qui est fait.

## D2 — Conserver le modèle de traces et les dépendances nulles

- **Décision** : chaque algorithme renvoie une liste de snapshots immuables (`Trace`). L'interface rejoue les snapshots ; elle ne ré-exécute jamais l'algorithme. Pas de dépendance d'exécution ajoutée.
- **Raison** : c'est ce qui rend « Retour arrière » exact et ce qui garantit que la visualisation reflète la vraie exécution (exigence du GOAL, §3). Le README annonce « zero runtime dependencies » ; garder cette promesse.

## D3 — Langages de code

- **Décision** : TypeScript dans le navigateur. Python, Java, C++ et Rust ne sont pas exécutés dans la page. Ils ne seront ajoutés que sous forme d'exemples affichés, et seulement lorsqu'ils seront testés.
- **Raison** : exécuter du code arbitraire dans la page pose des risques de sécurité et d'exactitude. Un faux support multi-langage « superficiel » est explicitement interdit par le GOAL (§5).

## D4 — Pas de push sur `main`

- **Décision** : tout le travail est poussé sur `feat/curriculum-expansion`, puis une PR est ouverte vers `main`. `main` n'est pas modifié directement.
- **Raison** : les commits restent réversibles, la CI tourne sur la PR (`.github/workflows/ci.yml` ne se déclenche que sur `main` et sur les PR). La fusion reste une décision de l'utilisateur.

## D5 — Découpage en lots

- **Décision** : le GOAL vise plus de 100 sujets. Chaque lot est testé et poussé séparément. Aucune fonctionnalité n'est marquée « complète » sans test.
- **Raison** : le GOAL interdit les fonctionnalités factices et exige des commits fréquents. Un lot petit mais vrai vaut mieux qu'un lot large non vérifié.
