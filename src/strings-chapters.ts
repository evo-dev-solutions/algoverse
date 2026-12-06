// Text for the later chapters (dynamic programming, backtracking, strings): topic names, lessons, costs, legends and fields.
// Merged into DICTS in strings.ts, so the i18n tests check that English and French have the same keys.

export const CHAPTER_STRINGS: Record<'en' | 'fr', Record<string, string>> = {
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

    g_backtrack: 'Backtracking',
    alg_queens: 'N-Queens',
    d_queens:
      'Place n queens on an n × n board so that none can attack another: no two in the same row, column or diagonal. Go row by row and put each queen in the first safe column. When a row has no safe column left, take back the queen above and move it further right.',
    use_queens: 'Puzzles and constraint problems where choices can be undone: sudoku, timetables, seating plans, mazes.',
    avoid_queens:
      'The search space is huge and you only need a good answer, not a perfect one: heuristics or local search get there faster.',
    note_queens:
      'n! bounds the layouts with one queen per row and column. Cutting a branch as soon as a queen is attacked keeps the real count far lower, but it still grows very fast with n.',
    m_tries: 'Squares tried',
    m_backs: 'Steps back',
    legend_q_try: 'Square being tried',
    legend_q_attack: 'Attacking queen',
    legend_q_queen: 'Queen',
    legend_q_solved: 'Solution',
    boardSize: 'Board size',

    g_string: 'String matching',
    alg_kmp: 'Knuth–Morris–Pratt (KMP)',
    d_kmp:
      'Find every place a pattern appears in a text. First build the prefix table: for each letter of the pattern, how long a start of the pattern also ends there. Then scan the text: after a mismatch, the table says how many letters still match, so the pattern slides forward and the text is never read backwards.',
    use_kmp: 'Searching a long text or a stream for a pattern that repeats parts of itself: logs, DNA, network packets.',
    avoid_kmp:
      'Short texts or patterns with no repeated parts: the plain search is just as fast and simpler. For many patterns at once, use Aho–Corasick.',
    note_kmp:
      'n is the length of the text and m of the pattern. The prefix table costs up to 2m comparisons and the scan up to 2n, so on short inputs KMP can compare more than the plain search.',
    m_matches: 'Matches',
    legend_kmp_compare: 'Being compared',
    legend_kmp_match: 'Letters that match',
    legend_kmp_miss: 'Mismatch',
    textLabel: 'Text',
    patternLabel: 'Pattern',
    kmpRowText: 'text',
    kmpRowPattern: 'pattern',
    kmpRowTable: 'table',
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

    g_backtrack: 'Retour sur trace',
    alg_queens: 'N reines',
    d_queens:
      'Placer n reines sur un échiquier n × n sans qu’aucune ne puisse en attaquer une autre : jamais deux sur la même ligne, colonne ou diagonale. On avance ligne par ligne et on pose chaque reine dans la première colonne sûre. Quand une ligne n’a plus de colonne sûre, on reprend la reine du dessus et on la décale à droite.',
    use_queens:
      'Casse-têtes et problèmes de contraintes où l’on peut revenir sur un choix : sudoku, emplois du temps, plans de table, labyrinthes.',
    avoid_queens:
      'L’espace de recherche est immense et une bonne réponse suffit : des heuristiques ou une recherche locale y arrivent plus vite.',
    note_queens:
      'n! borne le nombre de dispositions avec une reine par ligne et par colonne. Couper une branche dès qu’une reine est attaquée réduit beaucoup le nombre réel, mais il grandit encore très vite avec n.',
    m_tries: 'Cases essayées',
    m_backs: 'Retours en arrière',
    legend_q_try: 'Case essayée',
    legend_q_attack: 'Reine qui attaque',
    legend_q_queen: 'Reine',
    legend_q_solved: 'Solution',
    boardSize: 'Taille de l’échiquier',

    g_string: 'Recherche de motif',
    alg_kmp: 'Knuth–Morris–Pratt (KMP)',
    d_kmp:
      'Trouver toutes les positions d’un motif dans un texte. D’abord la table des préfixes : pour chaque lettre du motif, la longueur du plus long début du motif qui finit aussi là. Puis on parcourt le texte : après un échec, la table dit combien de lettres correspondent encore, le motif glisse en avant et le texte n’est jamais relu en arrière.',
    use_kmp:
      'Chercher dans un long texte ou un flux un motif qui répète des morceaux de lui-même : journaux, ADN, paquets réseau.',
    avoid_kmp:
      'Textes courts ou motifs sans répétition : la recherche simple est aussi rapide et plus simple. Pour beaucoup de motifs à la fois, utilise Aho–Corasick.',
    note_kmp:
      'n est la longueur du texte et m celle du motif. La table des préfixes coûte jusqu’à 2m comparaisons et le parcours jusqu’à 2n : sur de petites entrées, KMP peut comparer plus que la recherche simple.',
    m_matches: 'Occurrences',
    legend_kmp_compare: 'Comparées',
    legend_kmp_match: 'Lettres qui correspondent',
    legend_kmp_miss: 'Échec',
    textLabel: 'Texte',
    patternLabel: 'Motif',
    kmpRowText: 'texte',
    kmpRowPattern: 'motif',
    kmpRowTable: 'table',
  },
};
