// Text for the dynamic-programming chapter: topic names, lessons, costs, legend and the word fields.
// Merged into DICTS in strings.ts, so the i18n tests check that English and French have the same keys.

export const DP_STRINGS: Record<'en' | 'fr', Record<string, string>> = {
  en: {
    g_dp: 'Dynamic programming',
    alg_lcs: 'Longest common subsequence',
    alg_edit: 'Edit distance',
    alg_knapsack: '0/1 knapsack',
    d_lcs:
      'Find the longest series of letters found in both words in the same order, not necessarily side by side. Each cell answers the question for two shorter beginnings, so every answer is built from smaller ones already in the table.',
    d_edit:
      'Count the fewest one-letter changes (insert, delete or replace) that turn one word into the other. Each cell takes the cheapest of three smaller cases; the traceback then lists the edits themselves.',
    d_knapsack:
      'Pick items so their total weight w fits the bag and their total value v is as high as possible. Each item is taken whole or left out. Each row adds one item; each column is one capacity.',
    use_lcs: 'Comparing two versions of a text (diff tools), aligning DNA, spotting copied passages.',
    avoid_lcs: 'The inputs are long: the table holds n × m numbers. If you only need the length, keep two rows.',
    use_edit: 'Spell checkers and “did you mean”, fuzzy search, measuring how far apart two strings are.',
    avoid_edit:
      'You compare one word with a whole dictionary: index the words first (a BK-tree or a trie) so most are never compared.',
    use_knapsack: 'Budget choices with whole items: which tasks fit in a sprint, which files fit on a disk.',
    avoid_knapsack: 'The capacity is huge or not a whole number: the table has one column per unit of capacity.',
    note_lcs: 'n and m are the lengths of the two words. Every cell is filled, so the best and worst cases cost the same.',
    note_knapsack:
      'n is the number of items and W the capacity. The cost grows with the size of W itself, not with its number of digits, which is why it is called pseudo-polynomial.',
    m_cells: 'Cells filled',
    m_answer: 'Answer',
    legend_dp_cell: 'Current cell',
    legend_dp_read: 'Read to compute it',
    legend_dp_path: 'Traceback',
    legend_dp_pick: 'Part of the answer',
    wordA: 'First word',
    wordB: 'Second word',
  },
  fr: {
    g_dp: 'Programmation dynamique',
    alg_lcs: 'Plus longue sous-suite commune',
    alg_edit: 'Distance d’édition',
    alg_knapsack: 'Sac à dos 0/1',
    d_lcs:
      'Trouver la plus longue suite de lettres présente dans les deux mots dans le même ordre, pas forcément côte à côte. Chaque case répond à la question pour deux débuts plus courts : chaque réponse est construite à partir de plus petites, déjà dans le tableau.',
    d_edit:
      'Compter le moins de changements d’une lettre (insérer, supprimer ou remplacer) pour passer d’un mot à l’autre. Chaque case prend le moins cher de trois cas plus petits ; le retour en arrière donne ensuite la liste des modifications.',
    d_knapsack:
      'Choisir des objets dont le poids total w tient dans le sac et dont la valeur totale v est la plus grande possible. Chaque objet est pris en entier ou laissé. Chaque ligne ajoute un objet ; chaque colonne est une capacité.',
    use_lcs: 'Comparer deux versions d’un texte (outils de diff), aligner de l’ADN, repérer des passages copiés.',
    avoid_lcs: 'Les entrées sont longues : le tableau contient n × m nombres. Pour la longueur seule, garde deux lignes.',
    use_edit: 'Correcteurs orthographiques et « vouliez-vous dire », recherche approchée, mesurer l’écart entre deux textes.',
    avoid_edit:
      'Tu compares un mot à tout un dictionnaire : indexe d’abord les mots (arbre BK ou trie) pour ne pas tous les comparer.',
    use_knapsack:
      'Choix de budget avec des éléments entiers : quelles tâches tiennent dans un sprint, quels fichiers sur un disque.',
    avoid_knapsack: 'La capacité est énorme ou n’est pas un nombre entier : le tableau a une colonne par unité de capacité.',
    note_lcs:
      'n et m sont les longueurs des deux mots. Toutes les cases sont remplies : le meilleur et le pire cas coûtent pareil.',
    note_knapsack:
      'n est le nombre d’objets et W la capacité. Le coût grandit avec la valeur de W, pas avec son nombre de chiffres : on dit qu’il est pseudo-polynomial.',
    m_cells: 'Cases remplies',
    m_answer: 'Réponse',
    legend_dp_cell: 'Case en cours',
    legend_dp_read: 'Lue pour la calculer',
    legend_dp_path: 'Retour en arrière',
    legend_dp_pick: 'Dans la réponse',
    wordA: 'Premier mot',
    wordB: 'Second mot',
  },
};
