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

## D6 — Fusion dans `main` toutes les 2 heures (remplace D4)

- **Décision** : toutes les 2 heures environ, la PR en cours est fusionnée dans `main` (CI verte obligatoire, commit de fusion, jamais de force-push), puis une nouvelle branche et une nouvelle PR sont ouvertes pour la suite. Le site est ensuite republié depuis `main` (GitHub Pages depuis D10).
- **Raison** : demande explicite de l'utilisateur le 2026-12-06 (« each two hours before deploying to Netlify, merge the pull request into main, then start a new pull request »). `main` reste ainsi à jour avec tout ce qui est testé.

## D7 — Déploiement Netlify bloqué par les crédits (remplacé par D10)

- **Constat** : le 2026-12-06 à 21:05, `netlify deploy --prod` sur le site `evo-dev-solutions` a été refusé : « Account credit usage exceeded - new deploys are blocked until credits are added ». Le compte est sur l'offre gratuite (300 crédits par période).
- **Décision** : aucun crédit n'est acheté (règle « jamais de paiement »). La période suivante commence le 2026-12-10 à 09:00 (heure de Paris) ; le déploiement est refait à ce moment-là. Le site assemblé (`evo-dev-solutions/site/`) est prêt localement.

- **Correction (21:46)** : un déploiement d'essai a de nouveau été accepté le même soir. La date du 10/12 était une supposition que je n'avais pas revérifiée ; le site en ligne est resté ancien pendant ce temps.

## D8 — Légendes des structures traduisibles

- **Décision** : les structures enregistrent une clé de légende et ses valeurs (`say: { key, vars }`) en plus du message anglais. La page affiche `t(key, vars)` dans la langue choisie. Les gabarits anglais et français sont dans `src/trace-text.ts` ; un test vérifie que les deux langues ont les mêmes clés et les mêmes valeurs.
- **Raison** : le message anglais reste lisible dans les tests, et les structures ne dépendent pas de l'interface.

## D9 — Passe de design avec le skill Impeccable

- **Décision** : le skill Impeccable (impeccable.style, Apache 2.0) est installé globalement dans `~/.claude/skills/impeccable` à la demande de l'utilisateur, après relecture de `SKILL.md`, du lanceur et des instructions. Son moteur (binaire 0.1.35) est téléchargé depuis les releases GitHub officielles et vérifié par SHA-256 contre la liste figée dans le skill.
- **Choix faits en mode autonome** :
  - télémétrie coupée (option la plus protectrice pour la vie privée) ;
  - hooks automatiques non activés : le détecteur est lancé à la main après chaque changement ;
  - les questions d'entretien du skill sont remplacées par le brief (`GOAL.md`), et `PRODUCT.md` signale les faits déduits.
- **Ce qui a changé** :
  - polices Atkinson Hyperlegible Next et Mono auto-hébergées (OFL), à la place d'Inter non chargé ;
  - plus d'étiquette au-dessus du titre, plus de bandeau latéral sur les blocs arrondis, plus de cartes imbriquées, plus de dégradé décoratif ;
  - l'explication passe juste sous le canevas, en grand ;
  - les barres glissent quand elles s'échangent et changent de taille quand une valeur est écrite (désactivé si l'utilisateur réduit les animations) ;
  - couleurs relevées au-dessus de 4,5:1 ;
  - sélection, barres de défilement et curseur aux couleurs du site.
- **Vérification** : le détecteur Impeccable passe de 9 constats (7 sur la page rendue, 3 dans le code) à 0, en 1440 × 900 comme en 390 × 844.

## D10 — Publication sur GitHub Pages au lieu de Netlify

- **Décision** : le site est publié sur GitHub Pages, à <https://evo-dev-solutions.github.io/algoverse/>, et Netlify n'est plus utilisé.
  - Le dépôt `evo-dev-solutions/evo-dev-solutions.github.io` construit le site du studio et chaque produit depuis leur branche `main`, puis publie.
  - Il tourne à la demande (`gh workflow run deploy.yml -R evo-dev-solutions/evo-dev-solutions.github.io`), à chaque push sur ce dépôt et toutes les 2 heures.
- **Raison** : demande explicite de l'utilisateur le 2026-12-06 vers 21:48 (« utilise github.io et publie là-bas. On va plus utiliser Netlify »). GitHub Pages n'a pas de crédits de déploiement.
- **Conséquence pour D6** : après chaque fusion dans `main`, je lance le workflow et je vérifie la page en ligne dans le navigateur.

## D11 — Carte de code : TypeScript testé, sous la scène

- **Décision** : chaque sujet affiche son code en TypeScript seulement (conforme à D3), sous la scène, avec la ligne de l'étape en cours éclairée.
  - Le code est écrit pour être lu : pas d'astuces d'écriture, des commentaires courts en anglais. Les commentaires restent en anglais aussi dans l'interface française, comme dans la plupart du code réel.
  - La ligne éclairée est répétée en une ligne sous la légende de l'étape, car sur un écran de 1440 × 900 la carte de code commence sous le bas de l'écran.
  - Les étapes de tri reçoivent une étiquette (`tag`) quand l'action seule désignerait une autre ligne (pivot du tri rapide, extraction du tri par tas, restes de la fusion).
- **Raison** : le GOAL (§5) demande un code cohérent avec le visualiseur. Les tests exécutent chaque code et le comparent à la trace : résultat identique, mêmes comparaisons et mêmes échanges. Ils vérifient aussi que chaque étape éclaire une ligne. Le code ne peut donc pas diverger de l'animation sans faire échouer les tests.
- **État** : les 33 sujets ont leur code ; un test vérifie que chaque sujet du catalogue en a un.

## D12 — Défis de code dans un bac à sable (2026-12-09)

Le code de l’apprenant tourne dans un worker, dans une iframe `sandbox="allow-scripts"` chargée par `srcdoc` (origine opaque, pas d’accès à la page ni au stockage), avec une CSP qui bloque le réseau, et un arrêt au bout de 2 s. `srcdoc` plutôt qu’un fichier `sandbox.html` : le navigateur intégré refusait d’exécuter une page chargée par URL dans une iframe sandboxée, alors que le même contenu en `srcdoc` fonctionnait, avec la même isolation. Les réponses attendues viennent d’implémentations indépendantes, et chaque solution de référence est testée.

## D13 — Timsort et IntroSort : versions simplifiées, dites comme telles (2026-12-11)

- **Timsort** : séries de taille fixe 4 triées par insertion, puis fusions par paires en doublant la largeur. Pas de recherche de séries naturelles, pas de pile de séries ni de « galop ». La table des coûts donne le meilleur cas de **cette** version (O(n log n)), et la note dit que le vrai Timsort fait O(n) sur une entrée triée. Raison : le code affiché doit être celui qui tourne (GOAL §5), et un vrai Timsort de 300 lignes ne s'apprend pas en un écran.
- **IntroSort** : budget réel de 2·⌊log2 n⌋ découpes (comme en C++), plages de 4 valeurs ou moins triées par insertion (16 en vrai), et pivot = dernière valeur (médiane de trois en vrai). Avec ce pivot, le préréglage « trié » épuise le budget sur 12 valeurs, ce qui montre le passage au tri par tas. Un vrai pivot médiane de trois le cacherait presque toujours.

## D14 — Boucle de révision : une règle simple et visible (2026-12-11)

- **Décision** : chaque sujet garde ses 5 dernières réponses au quiz. Une réponse fausse parmi elles le met dans « À revoir ». Trois bonnes d’affilée l’en retirent et affichent « maîtrisé ». La liste montre d’abord les sujets avec le plus d’erreurs récentes.
- **Raison** : le GOAL demande un parcours qui aide à progresser. Un vrai algorithme de répétition espacée (SM-2, intervalles en jours) demanderait des dates et des rappels, alors que la plateforme n’a ni compte ni serveur. Une règle que l’apprenant peut lire dans l’aide (« trois bonnes d’affilée en retirent un ») vaut mieux qu’un score caché.
- **Stockage** : `localStorage` (`algoverse:quiz`). Les données mal formées sont ignorées, sujet par sujet.
