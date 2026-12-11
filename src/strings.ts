import { UI_STRINGS } from './strings-ui';
import { TRACE_STRINGS } from './trace-text';
import { CHAPTER_STRINGS } from './strings-chapters';

const BASE: Record<'en' | 'fr', Record<string, string>> = {
  en: {
    title: 'AlgoVerse',
    tagline: 'See how algorithms and data structures really work, one recorded step at a time.',
    notice: 'Pick an algorithm, press play or step through it. Every step is recorded, so you can go back as well.',
    langSwitch: 'FR',
    // The name starts with the visible text, so speech users can say what they see.
    langLabel: 'FR: read in French',
    skip: 'Skip to content',
    algorithm: 'Algorithm',
    g_sort: 'Sorting',
    g_search: 'Searching',
    g_graph: 'Graph search',
    g_struct: 'Data structures',
    alg_stack: 'Stack',
    alg_queue: 'Circular queue',
    alg_deque: 'Deque (double-ended queue)',
    alg_list: 'Linked list',
    alg_hash: 'Hash table',
    alg_pq: 'Priority queue (min-heap)',
    alg_open: 'Hash table (open addressing)',
    alg_bst: 'Binary search tree',
    m_items: 'Items',
    d_stack:
      'Last in, first out. Push puts a value on top, pop takes the top value off. TOP always points at the newest value, and an empty stack has nothing to pop.',
    d_queue:
      'First in, first out in a fixed ring of slots. When the last slot is used, REAR wraps back to the start, and the slots freed by dequeue are reused.',
    d_deque:
      'A queue open at both ends, in a ring of slots. Adding in front moves FRONT back one slot, wrapping round to the end of the ring; adding at the back fills the slot after BACK. Either end can also give its value up, so it works as a stack and as a queue at once.',
    d_list:
      'A chain of nodes, each pointing to the next. Inserting at the head is one step; finding or deleting walks from HEAD node by node.',
    d_hash:
      'Key mod capacity picks a bucket. Keys that land in the same bucket form a chain. When the table is more than 75 percent full, it doubles and every key is rehashed.',
    d_pq: 'Insert puts a value at the end and sifts it up past larger parents. Extract removes the root, moves the last value there and sifts it down. The root is always the smallest value.',
    d_open:
      'Every key lives in the slot array itself. On a collision, try the next slot (linear probing). Deleting leaves a tombstone so keys further along the run can still be found.',
    d_bst:
      'Smaller keys go left, larger keys go right, so an in-order walk visits them sorted. Search, insert and delete follow one path from the root: fast when the tree is balanced, slow when it degenerates into a line.',
    size: 'Array size',
    target: 'Value to find',
    targetSum: 'Sum to find',
    targetWidth: 'Window width',
    newData: 'New data',
    play: 'Play',
    pause: 'Pause',
    back: 'Back',
    forward: 'Forward',
    reset: 'Restart',
    speed: 'Speed',
    slow: 'Slow',
    normal: 'Normal',
    fast: 'Fast',
    stage: 'Visualisation of the algorithm',
    stepOf: 'Step {n} of {total}',
    controls: 'Controls',
    valuesLabel: 'Your values',
    valuesHelp: '2 to 40 whole numbers from 0 to 99, separated by commas or spaces.',
    valuesBad: 'Not used: give 2 to 40 whole numbers from 0 to 99.',
    presetsLabel: 'Or start from:',
    preset_random: 'Random',
    preset_sorted: 'Sorted',
    preset_reversed: 'Reversed',
    preset_nearly: 'Nearly sorted',
    preset_few: 'Few distinct',
    measures: 'Measures',
    about: 'About this algorithm',
    explainTitle: 'What is happening',
    m_step: 'Step',
    m_compare: 'Comparisons or looks',
    m_swap: 'Swaps',
    m_visits: 'Cells visited',
    m_dijkstra_visits: 'Dijkstra visits',
    m_cost: 'Path cost',
    m_length: 'Path length',
    none: '—',
    legend_wall: 'Wall',
    legend_frontier: 'Waiting',
    legend_visited: 'Visited or other values',
    legend_path: 'Path',
    legend_settled: 'In place',
    legend_active: 'Looking at',
    alg_bubble: 'Bubble sort',
    alg_insertion: 'Insertion sort',
    alg_shell: 'Shell sort',
    alg_selection: 'Selection sort',
    alg_merge: 'Merge sort',
    alg_tim: 'Timsort (simplified)',
    alg_intro: 'IntroSort',
    alg_quick: 'Quick sort',
    alg_heap: 'Heap sort',
    alg_linear: 'Linear search',
    alg_binary: 'Binary search',
    alg_counting: 'Counting sort',
    alg_radix: 'Radix sort',
    alg_bucket: 'Bucket sort',
    alg_jump: 'Jump search',
    alg_interpolation: 'Interpolation search',
    alg_exponential: 'Exponential search',
    alg_lower: 'Lower bound (first value ≥ target)',
    alg_ternary: 'Ternary search',
    alg_pair: 'Two pointers (pair sum)',
    alg_window: 'Sliding window (best k in a row)',
    alg_bfs: 'Breadth-first search',
    alg_dfs: 'Depth-first search',
    alg_dijkstra: 'Dijkstra',
    alg_astar: 'A* search',
    d_bubble:
      'Swap neighbours that are out of order. Each pass carries the largest unsorted value to the end. Simple, and slow on large arrays.',
    d_insertion:
      'Take the next value and slide it left into the sorted part at the start. Fast on nearly sorted data, with no swaps on sorted input.',
    d_selection:
      'Find the smallest unsorted value and put it at the front. Few swaps, but it always compares every remaining value.',
    d_merge:
      'Split the array in halves, sort each half, then merge them. Predictable work on every input, but it needs a buffer.',
    d_quick:
      'Pick the last value as a pivot and move smaller values before it. Then sort each side. Usually fast; it settles one value per partition.',
    d_heap:
      'Build a max-heap, then repeatedly move the largest value to the end and restore the heap. Good worst-case speed without extra memory.',
    d_linear: 'Look at each position in turn until the value is found. Works on any array.',
    d_binary:
      'On sorted data, look at the middle and discard the half that cannot hold the value. Each look halves the search space.',
    d_counting:
      'Count how often each value appears, then place every value at its position. No values are compared, so the counter here counts reads. Fast for a small range of integers; needs memory for the counts.',
    d_radix:
      'Sort the numbers one digit at a time, starting from the last digit. Each pass is a stable counting sort on that digit. Fast for integers with few digits.',
    d_bucket:
      'Split the value range into equal buckets and drop each value into its bucket. Sort each small bucket, then write the buckets out in order. Fast when values are spread evenly across the range.',
    d_jump:
      'On sorted data, check block boundaries (about the square root of n), then scan the one block that may hold the value. Fewer looks than linear search, and it never moves backwards.',
    d_interpolation:
      'On sorted data, guess the position from the value itself, as you would in a phone book. Very fast when values are spread evenly; slow in the worst case.',
    d_lower:
      'The binary search that libraries actually ship (C++ lower_bound, Python bisect_left). It does not stop at a match: it keeps the range [lo, hi) holding the answer, the first position whose value is at least the target, and halves it until it is empty. With repeated values it finds the first one; with an absent target it finds where to insert it. Each step compares once, never twice.',
    d_exponential:
      'On sorted data, double an index until it passes the value, then binary search that range. Useful when the value is near the start of a long or unbounded list.',
    d_window:
      'The k neighbouring values with the largest sum, say the best k days in a row. Summing every window again costs k reads each. A sliding window sums the first one, then moves one place at a time: the value coming in is added and the value going out taken off, so each move costs two reads, whatever k is. Here the values are not sorted, and the window width is set in the field.',
    d_pair:
      'Find two values that add up to the target, in a sorted array. One pointer starts at each end. If the pair is too small, the left value is too small even with the largest partner left, so it can never be in a pair: the left pointer moves right. If it is too big, the right pointer moves left for the same reason. Each look rules out one value, so at most n − 1 looks instead of trying every pair.',
    d_ternary:
      'On sorted data, split the range into three and keep the third that can hold the value. Each step makes two looks, so it does more work than binary search.',
    d_bfs:
      'Explore the grid in rings of equal hop count from the start. The first path found uses the fewest steps, whatever the costs.',
    d_dfs: 'Follow one path as far as it goes, then backtrack. It finds a path quickly, but not necessarily a short one.',
    d_dijkstra:
      'Always expand the cheapest known cell next. It finds the path with the lowest total cost when entering a cell has a cost.',
    d_astar:
      'Dijkstra with a sense of direction: expand the cell whose cost so far plus an estimate of the cost left is smallest. The estimate here counts the steps to the goal ignoring walls; it never overestimates, so the path is still the cheapest, and the search wanders less.',
    explain_start: 'The data is ready. Press play or step forward.',
    explain_compare: 'Two positions are compared. The highlighted bars are the ones being looked at.',
    explain_swap: 'Two values swap places because they are out of order.',
    explain_write: 'A value is written into its new position (merge sort copies values back in order).',
    explain_found: 'The value is here, at the highlighted position.',
    explain_miss: 'The value is not in the array.',
    explain_done: 'Everything is in place. The array is sorted.',
    explain_gstart: 'Start in the top-left cell. The goal is the bottom-right cell.',
    explain_visit: 'This cell is taken from the waiting list. Its neighbours are added to the waiting list.',
    explain_gfound: 'The goal is reached. The highlighted cells are the path.',
    explain_none: 'The goal cannot be reached: walls block every route.',
    onboardTitle: 'Welcome to AlgoVerse',
    onboardBody:
      'Pick a topic in the list, then press Play or step with the arrow keys. Drag the timeline to jump to any step. The caption under the picture says what happens, and the lesson panel explains when to use it and what it costs. Topics you play to the end get a tick.',
    onboardClose: 'Start',
  },
  fr: {
    title: 'AlgoVerse',
    tagline: 'Vois comment fonctionnent vraiment les algorithmes et les structures de données, une étape enregistrée à la fois.',
    notice:
      'Choisis un algorithme, lance-le ou avance pas à pas. Chaque étape est enregistrée, tu peux donc aussi revenir en arrière.',
    langSwitch: 'EN',
    langLabel: 'EN : lire en anglais',
    skip: 'Aller au contenu',
    algorithm: 'Algorithme',
    g_sort: 'Tri',
    g_search: 'Recherche',
    g_graph: 'Recherche dans un graphe',
    g_struct: 'Structures de données',
    alg_stack: 'Pile',
    alg_queue: 'File circulaire',
    alg_deque: 'File à double entrée (deque)',
    alg_list: 'Liste chaînée',
    alg_hash: 'Table de hachage',
    alg_pq: 'File de priorité (tas min)',
    alg_open: 'Table de hachage (adressage ouvert)',
    alg_bst: 'Arbre binaire de recherche',
    m_items: 'Éléments',
    d_stack:
      'Dernier entré, premier sorti. Push pose une valeur au sommet, pop retire la valeur du sommet. TOP pointe toujours la valeur la plus récente ; une pile vide n’a rien à retirer.',
    d_queue:
      'Premier entré, premier sorti, dans un anneau de cases fixe. Quand la dernière case est utilisée, REAR revient au début, et les cases libérées par dequeue sont réutilisées.',
    d_deque:
      'Une file ouverte aux deux bouts, dans un anneau de cases. Ajouter devant fait reculer FRONT d’une case, en revenant à la fin de l’anneau ; ajouter derrière remplit la case après BACK. Chaque bout peut aussi rendre sa valeur : c’est à la fois une pile et une file.',
    d_list:
      'Une chaîne de nœuds, chacun pointant vers le suivant. Insérer en tête prend une étape ; chercher ou supprimer parcourt les nœuds un par un depuis HEAD.',
    d_hash:
      'La clé modulo la capacité choisit un seau. Les clés qui tombent dans le même seau forment une chaîne. Au-delà de 75 % de remplissage, la table double et chaque clé est recalculée.',
    d_pq: 'Insérer place la valeur en fin de tas puis la fait remonter devant les parents plus grands. Extraire retire la racine, déplace la dernière valeur à sa place puis la fait descendre. La racine est toujours la plus petite valeur.',
    d_open:
      'Chaque clé est rangée directement dans le tableau de cases. En cas de collision, on essaie la case suivante (sondage linéaire). Une suppression laisse une pierre tombale pour que les clés plus loin restent trouvables.',
    d_bst:
      'Les clés plus petites vont à gauche, les plus grandes à droite : un parcours infixe les visite donc dans l’ordre. Chercher, insérer et supprimer suivent un seul chemin depuis la racine : rapide si l’arbre est équilibré, lent s’il dégénère en ligne.',
    size: 'Taille du tableau',
    target: 'Valeur à trouver',
    targetSum: 'Somme à trouver',
    targetWidth: 'Largeur de la fenêtre',
    newData: 'Nouvelles données',
    play: 'Lancer',
    pause: 'Pause',
    back: 'Reculer',
    forward: 'Avancer',
    reset: 'Recommencer',
    speed: 'Vitesse',
    slow: 'Lente',
    normal: 'Normale',
    fast: 'Rapide',
    stage: 'Visualisation de l’algorithme',
    stepOf: 'Étape {n} sur {total}',
    controls: 'Commandes',
    valuesLabel: 'Tes valeurs',
    valuesHelp: '2 à 40 nombres entiers de 0 à 99, séparés par des virgules ou des espaces.',
    valuesBad: 'Non utilisé : donne 2 à 40 nombres entiers de 0 à 99.',
    presetsLabel: 'Ou pars de :',
    preset_random: 'Au hasard',
    preset_sorted: 'Triées',
    preset_reversed: 'À l’envers',
    preset_nearly: 'Presque triées',
    preset_few: 'Peu de valeurs différentes',
    measures: 'Mesures',
    about: 'À propos de cet algorithme',
    explainTitle: 'Ce qui se passe',
    m_step: 'Étape',
    m_compare: 'Comparaisons ou lectures',
    m_swap: 'Échanges',
    m_visits: 'Cases visitées',
    m_dijkstra_visits: 'Visites de Dijkstra',
    m_cost: 'Coût du chemin',
    m_length: 'Longueur du chemin',
    none: '—',
    legend_wall: 'Mur',
    legend_frontier: 'En attente',
    legend_visited: 'Visitée ou autre valeur',
    legend_path: 'Chemin',
    legend_settled: 'À sa place',
    legend_active: 'Regardée',
    alg_bubble: 'Tri à bulles',
    alg_insertion: 'Tri par insertion',
    alg_shell: 'Tri de Shell',
    alg_selection: 'Tri par sélection',
    alg_merge: 'Tri fusion',
    alg_tim: 'Timsort (simplifié)',
    alg_intro: 'IntroSort (tri introspectif)',
    alg_quick: 'Tri rapide',
    alg_heap: 'Tri par tas',
    alg_linear: 'Recherche linéaire',
    alg_binary: 'Recherche dichotomique',
    alg_counting: 'Tri par comptage',
    alg_radix: 'Tri radix',
    alg_bucket: 'Tri par seau',
    alg_jump: 'Recherche par saut',
    alg_interpolation: 'Recherche par interpolation',
    alg_exponential: 'Recherche exponentielle',
    alg_lower: 'Borne inférieure (première valeur ≥ cible)',
    alg_ternary: 'Recherche ternaire',
    alg_pair: 'Deux pointeurs (somme d’une paire)',
    alg_window: 'Fenêtre glissante (k voisins les meilleurs)',
    alg_bfs: 'Parcours en largeur',
    alg_dfs: 'Parcours en profondeur',
    alg_dijkstra: 'Dijkstra',
    alg_astar: 'Recherche A*',
    d_bubble:
      'Échange les voisins mal rangés. Chaque passage envoie la plus grande valeur non triée à la fin. Simple, mais lent sur de grands tableaux.',
    d_insertion:
      'Prend la valeur suivante et la glisse vers la gauche dans la partie triée. Rapide sur des données presque triées, sans échange si elles le sont déjà.',
    d_selection:
      'Trouve la plus petite valeur non triée et la place devant. Peu d’échanges, mais compare toujours toutes les valeurs restantes.',
    d_merge:
      'Coupe le tableau en deux, trie chaque moitié, puis les fusionne. Travail prévisible sur toutes les données, mais demande un tampon.',
    d_quick:
      'Prend la dernière valeur comme pivot et place les plus petites avant elle, puis trie chaque côté. Souvent rapide ; un pivot est à sa place à chaque partition.',
    d_heap:
      'Construit un tas-max, puis envoie répétitivement la plus grande valeur à la fin en rétablissant le tas. Bonne vitesse au pire cas, sans mémoire supplémentaire.',
    d_linear: 'Regarde chaque position à tour de rôle jusqu’à trouver la valeur. Fonctionne sur tout tableau.',
    d_binary:
      'Sur des données triées, regarde le milieu et écarte la moitié qui ne peut pas contenir la valeur. Chaque regard divise l’espace par deux.',
    d_counting:
      'Compte combien de fois chaque valeur apparaît, puis place chaque valeur à sa position. Aucune valeur n’est comparée : le compteur ici compte les lectures. Rapide pour un petit intervalle d’entiers ; demande de la mémoire pour les compteurs.',
    d_radix:
      'Trie les nombres chiffre par chiffre, en commençant par le dernier chiffre. Chaque passage est un tri par comptage stable sur ce chiffre. Rapide pour des entiers ayant peu de chiffres.',
    d_bucket:
      'Découpe l’intervalle des valeurs en seaux égaux et range chaque valeur dans son seau. Trie chaque petit seau, puis écris les seaux dans l’ordre. Rapide quand les valeurs sont bien réparties.',
    d_jump:
      'Sur des données triées, regarde les bornes de blocs (environ la racine de n), puis parcourt le seul bloc qui peut contenir la valeur. Moins de regards que la recherche linéaire, et jamais de retour en arrière.',
    d_interpolation:
      'Sur des données triées, devine la position à partir de la valeur elle-même, comme dans un annuaire. Très rapide si les valeurs sont réparties régulièrement ; lente au pire cas.',
    d_lower:
      'La recherche dichotomique que les bibliothèques fournissent vraiment (lower_bound en C++, bisect_left en Python). Elle ne s’arrête pas sur une égalité : elle garde la plage [lo, hi) qui contient la réponse, la première position dont la valeur est au moins la cible, et la coupe en deux jusqu’à ce qu’elle soit vide. Avec des valeurs répétées, elle trouve la première ; avec une cible absente, elle trouve où l’insérer. Chaque étape compare une seule fois.',
    d_exponential:
      'Sur des données triées, double un indice jusqu’à dépasser la valeur, puis cherche par dichotomie dans cet intervalle. Utile quand la valeur est près du début d’une liste longue ou illimitée.',
    d_window:
      'Les k valeurs voisines dont la somme est la plus grande, par exemple les k meilleurs jours d’affilée. Refaire la somme de chaque fenêtre coûte k lectures à chaque fois. Une fenêtre glissante additionne la première, puis avance d’une place à la fois : la valeur qui entre est ajoutée et celle qui sort retirée, donc chaque pas coûte deux lectures, quel que soit k. Ici les valeurs ne sont pas triées, et la largeur de la fenêtre se règle dans le champ.',
    d_pair:
      'Trouver deux valeurs dont la somme vaut la cible, dans un tableau trié. Un pointeur part de chaque bout. Si la paire est trop petite, la valeur de gauche est trop petite même avec le plus grand partenaire restant : elle ne peut faire partie d’aucune paire, et le pointeur de gauche avance. Si elle est trop grande, le pointeur de droite recule pour la même raison. Chaque regard écarte une valeur : au plus n − 1 regards, au lieu d’essayer toutes les paires.',
    d_ternary:
      'Sur des données triées, coupe l’intervalle en trois et garde le tiers qui peut contenir la valeur. Chaque étape fait deux regards, donc plus de travail que la recherche dichotomique.',
    d_bfs:
      'Explore la grille en anneaux de même nombre de pas depuis le départ. Le premier chemin trouvé a le moins de pas, quels que soient les coûts.',
    d_dfs: 'Suit un chemin aussi loin que possible, puis revient en arrière. Il trouve vite un chemin, pas forcément un court.',
    d_dijkstra:
      'Développe toujours la case la moins coûteuse connue. Il trouve le chemin de coût total minimal quand entrer dans une case a un coût.',
    d_astar:
      'Dijkstra avec le sens de l’orientation : on développe la case dont le coût déjà payé plus une estimation du coût restant est le plus petit. L’estimation compte ici les pas jusqu’au but sans les murs ; elle ne surestime jamais, donc le chemin reste le moins cher, et la recherche s’égare moins.',
    explain_start: 'Les données sont prêtes. Lance la lecture ou avance pas à pas.',
    explain_compare: 'Deux positions sont comparées. Les barres en surbrillance sont celles qui sont regardées.',
    explain_swap: 'Deux valeurs échangent leur place car elles sont mal rangées.',
    explain_write: 'Une valeur est écrite à sa nouvelle position (le tri fusion recopie les valeurs dans l’ordre).',
    explain_found: 'La valeur est ici, à la position en surbrillance.',
    explain_miss: 'La valeur n’est pas dans le tableau.',
    explain_done: 'Tout est à sa place. Le tableau est trié.',
    explain_gstart: 'Départ dans la case en haut à gauche. Le but est la case en bas à droite.',
    explain_visit: 'Cette case sort de la liste d’attente. Ses voisines y entrent.',
    explain_gfound: 'Le but est atteint. Les cases en surbrillance forment le chemin.',
    explain_none: 'Le but est inaccessible : des murs bloquent tous les chemins.',
    onboardTitle: 'Bienvenue dans AlgoVerse',
    onboardBody:
      'Choisis un sujet dans la liste, puis lance la lecture ou avance avec les flèches du clavier. Fais glisser la frise pour aller à n’importe quelle étape. La légende sous le dessin dit ce qui se passe, et la fiche explique quand l’utiliser et ce qu’il coûte. Les sujets joués jusqu’au bout reçoivent une coche.',
    onboardClose: 'Commencer',
  },
};

/** All interface text: the original strings plus the learning-interface strings in strings-ui.ts. */
export const DICTS: Record<'en' | 'fr', Record<string, string>> = {
  en: { ...BASE.en, ...UI_STRINGS.en, ...CHAPTER_STRINGS.en, ...TRACE_STRINGS.en },
  fr: { ...BASE.fr, ...UI_STRINGS.fr, ...CHAPTER_STRINGS.fr, ...TRACE_STRINGS.fr },
};
