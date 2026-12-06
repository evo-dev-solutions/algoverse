// Captions for the data-structure and dynamic-programming traces, in English and French. Each structure records a caption key and its
// values; the English text is also kept on the step (tests and logs read it), and the page shows the learner's
// language. Templates use the same {name} placeholders as the rest of the interface.

export type Vars = Record<string, string | number>;

const EN = {
  tr_done: 'Done',
  tr_empty: 'empty',

  tr_st_created: 'Stack created',
  tr_st_overflow: 'Overflow: cannot push {v}, stack is full',
  tr_st_push: 'Push {v}: TOP moves to index {i}',
  tr_st_underflow: 'Underflow: cannot pop from an empty stack',
  tr_st_pop: 'Pop {v}: TOP moves down to index {i}',
  tr_st_peek: 'Peek: the top value is {v}',

  tr_q_created: 'Circular queue created with {n} slots',
  tr_q_overflow: 'Overflow: queue is full, {v} is rejected',
  tr_q_enqueue: 'Enqueue {v} at slot {i}, REAR wraps if needed',
  tr_q_underflow: 'Underflow: queue is empty',
  tr_q_dequeue: 'Dequeue {v} from slot {i}, FRONT moves forward',

  tr_l_created: 'Linked list created',
  tr_l_head: 'Insert {v} at the head: new node points to the old HEAD',
  tr_l_walk: 'Walk to the tail: at node {i}',
  tr_l_tail: 'Link {v} after the old tail at index {i}',
  tr_l_check: 'Check node {i}: value {v}',
  tr_l_unlink: 'Unlink node {i} ({v}): its predecessor now points past it',
  tr_l_miss: '{v} is not in the list',
  tr_l_compare: 'Compare node {i} ({x}) with {v}',
  tr_l_found: 'Found {v} at index {i}',

  tr_h_hash: 'h({key}) = {key} mod {m} = {b}',
  tr_h_update: '{key} is already in bucket {b}: its value is replaced',
  tr_h_collision: 'Collision: bucket {b} already holds {n} key(s); chain it at the front',
  tr_h_insert: '{key} inserted at the front of bucket {b}',
  tr_h_look: 'h({key}) = {b}: look in bucket {b}',
  tr_h_compare: 'Compare {k} with {key}',
  tr_h_found: 'Found {key} in bucket {b}',
  tr_h_miss: '{key} is not in bucket {b}',
  tr_h_miss_del: '{key} is not in bucket {b}: nothing to delete',
  tr_h_delete: '{key} unlinked from bucket {b}',
  tr_h_grow: 'Load factor above 0.75: capacity doubles to {n}',
  tr_h_rehash: 'Every key is rehashed into {n} buckets',
  tr_h_done: 'Done: {n} keys in {m} buckets',

  tr_o_place: '{key} placed in slot {i}',
  tr_o_place_reuse: '{key} placed in slot {i} (reusing a tombstone)',
  tr_o_place_tomb: '{key} placed in slot {i}, a tombstone',
  tr_o_tomb: 'Slot {i} holds a tombstone: keep looking for {key}',
  tr_o_update: '{key} is already in slot {i}',
  tr_o_collision: 'Slot {i} holds {x}: collision, probe the next slot',
  tr_o_start: 'h({key}) = {b}: start probing there',
  tr_o_found: 'Found {key} in slot {i}',
  tr_o_next: 'Slot {i} holds {x}, not {key}: probe the next slot',
  tr_o_miss: '{key} is not in the table',
  tr_o_miss_del: '{key} is not in the table: nothing to delete',
  tr_o_delete: '{key} removed from slot {i}, which becomes a tombstone',
  tr_o_grow: 'Table is more than half full: capacity doubles to {n}',
  tr_o_rehash: 'Every live key is rehashed into {n} slots',
  tr_o_done: 'Done: {n} keys in {m} slots',

  tr_p_start: 'Empty min-heap',
  tr_p_insert: 'Insert {v} at the end (index {i}), then sift it up',
  tr_p_parent: 'Compare {a} with its parent {b}',
  tr_p_peek: 'Peek: the root is the smallest value, {v}',
  tr_p_last: 'Extract {v}: the heap is now empty',
  tr_p_extract: 'Extract {v}: move {x} to the root, then sift it down',
  tr_p_left: 'Compare left child {a} with {b}',
  tr_p_right: 'Compare right child {a} with {b}',
  tr_p_swap: 'Swap {a} and {b}',
  tr_p_done: 'Done: {n} values in the heap',

  tr_b_root: '{v} becomes the root',
  tr_b_compare: 'Compare {v} with {x}',
  tr_b_dup: '{v} is already in the tree',
  tr_b_left: '{v} is smaller: it becomes the left child of {x}',
  tr_b_right: '{v} is larger: it becomes the right child of {x}',
  tr_b_found: 'Found {v}',
  tr_b_miss: '{v} is not in the tree',
  tr_b_delete: '{v} removed',
  tr_b_succ: '{v} has two children: its in-order successor is {x}',
  tr_b_visit: 'Visit {v} (in order)',
  tr_b_done: 'Done: {n} keys, height {h}',

  tr_dp_lcs_start: 'Cell (i, j) will hold the longest common subsequence of the first i letters of {a} and the first j of {b}',
  tr_dp_lcs_base: 'Against an empty word nothing is shared: row 0 and column 0 are 0',
  tr_dp_lcs_match: '{x} = {x}: one more than the cell up-left, {v}',
  tr_dp_lcs_skip: '{x} ≠ {y}: keep the larger of the cells above and to the left, {v}',
  tr_dp_lcs_take: '{x} is shared: it joins the answer, step up-left',
  tr_dp_lcs_up: 'No match here and the value came from above: step up',
  tr_dp_lcs_left: 'No match here and the value came from the left: step left',
  tr_dp_lcs_done: 'Longest common subsequence: {s}, {n} letter(s)',
  tr_dp_lcs_none: 'No letter in common: the longest common subsequence is empty',

  tr_dp_ed_start: 'Cell (i, j) will hold the fewest edits that turn the first i letters of {a} into the first j of {b}',
  tr_dp_ed_base: 'To or from an empty word, one edit per letter: row 0 and column 0 count up',
  tr_dp_ed_same: '{x} = {x}: nothing to change, copy the cell up-left, {v}',
  tr_dp_ed_diff: '{x} ≠ {y}: 1 + the smallest of replace {r}, delete {d}, insert {i}, so {v}',
  tr_dp_ed_keep: 'Keep {x} and step up-left',
  tr_dp_ed_replace: 'Replace {x} with {y} and step up-left',
  tr_dp_ed_delete: 'Delete {x} and step up',
  tr_dp_ed_insert: 'Insert {y} and step left',
  tr_dp_ed_done: 'Edit distance {n}: that many edits turn {a} into {b}',

  tr_dp_ks_start: '{n} items, a bag of capacity {cap}. Cell (i, c) will hold the best value from the first i items with room c',
  tr_dp_ks_base: 'No item or no room: row 0 and column 0 are worth 0',
  tr_dp_ks_nofit: 'Item {i} weighs {w}, more than {c}: copy the value above, {v}',
  tr_dp_ks_best: 'Item {i}: leave it for {skip} or take it for {take}, keep {v}',
  tr_dp_ks_take: 'The value differs from the row above: item {i} is in the bag',
  tr_dp_ks_skip: 'Same value as the row above: item {i} stays out',
  tr_dp_ks_done: 'Best value {v}, with item(s) {items}',
  tr_dp_ks_empty: 'Nothing fits: the best value is 0',

  tr_bt_start: 'Place {n} queens so that no two share a row, a column or a diagonal: one queen per row, from the top',
  tr_bt_try: 'Row {r}: try column {c}',
  tr_bt_col: 'Row {r}, column {c}: the queen in row {q} already holds this column',
  tr_bt_diag: 'Row {r}, column {c}: the queen in row {q} attacks along a diagonal',
  tr_bt_place: 'Row {r}, column {c} is safe: place a queen and go to the next row',
  tr_bt_back: 'Row {r} has no safe column left: take back the queen in row {p} and move it right',
  tr_bt_solved: 'All {n} queens are safe, found after {k} squares tried',
  tr_bt_none: 'No layout works: {n} queens cannot all be safe on this board',

  tr_kmp_start: 'First the prefix table of {p}: for each letter, the longest start of the pattern that also ends there',
  tr_kmp_first: 'One letter has no shorter start that is also an end: the first entry is 0',
  tr_kmp_extend: '{a} extends the prefix: entry {i} is {v}',
  tr_kmp_fallback: '{a} ≠ {b}: fall back to the shorter prefix the table already knows, {v}',
  tr_kmp_zero: '{a} starts no prefix: entry {i} is 0',
  tr_kmp_search: 'Now scan the text. The position in the text never moves back',
  tr_kmp_match: '{a} matches: letter {t} of the text, letter {j} of the pattern',
  tr_kmp_slide: '{a} ≠ {b}: the table says {v} letter(s) still match, so the pattern slides on without going back in the text',
  tr_kmp_step: '{a} ≠ {b} at the start of the pattern: move one letter on in the text',
  tr_kmp_found: 'Match at position {s}. Keep the {v} letter(s) already matched and carry on',
  tr_kmp_done: '{n} match(es) in {k} comparisons, table included. Restarting after every mismatch takes {naive}',
} as const;

export type TraceKey = keyof typeof EN;

const FR: Record<TraceKey, string> = {
  tr_done: 'Terminé',
  tr_empty: 'vide',

  tr_st_created: 'Pile créée',
  tr_st_overflow: 'Débordement : impossible d’empiler {v}, la pile est pleine',
  tr_st_push: 'Empiler {v} : TOP passe à l’indice {i}',
  tr_st_underflow: 'Pile vide : rien à dépiler',
  tr_st_pop: 'Dépiler {v} : TOP redescend à l’indice {i}',
  tr_st_peek: 'Consulter le sommet : la valeur du haut est {v}',

  tr_q_created: 'File circulaire créée avec {n} cases',
  tr_q_overflow: 'Débordement : la file est pleine, {v} est refusé',
  tr_q_enqueue: 'Enfiler {v} dans la case {i} ; REAR revient au début si besoin',
  tr_q_underflow: 'File vide : rien à défiler',
  tr_q_dequeue: 'Défiler {v} depuis la case {i} ; FRONT avance',

  tr_l_created: 'Liste chaînée créée',
  tr_l_head: 'Insérer {v} en tête : le nouveau nœud pointe vers l’ancienne tête (HEAD)',
  tr_l_walk: 'Parcours jusqu’à la fin : nœud {i}',
  tr_l_tail: 'Relier {v} après l’ancien dernier nœud, à l’indice {i}',
  tr_l_check: 'Examiner le nœud {i} : valeur {v}',
  tr_l_unlink: 'Détacher le nœud {i} ({v}) : son prédécesseur pointe désormais au-delà',
  tr_l_miss: '{v} n’est pas dans la liste',
  tr_l_compare: 'Comparer le nœud {i} ({x}) à {v}',
  tr_l_found: '{v} trouvé à l’indice {i}',

  tr_h_hash: 'h({key}) = {key} mod {m} = {b}',
  tr_h_update: '{key} est déjà dans le seau {b} : sa valeur est remplacée',
  tr_h_collision: 'Collision : le seau {b} contient déjà {n} clé(s) ; on chaîne en tête',
  tr_h_insert: '{key} inséré en tête du seau {b}',
  tr_h_look: 'h({key}) = {b} : on cherche dans le seau {b}',
  tr_h_compare: 'Comparer {k} à {key}',
  tr_h_found: '{key} trouvé dans le seau {b}',
  tr_h_miss: '{key} n’est pas dans le seau {b}',
  tr_h_miss_del: '{key} n’est pas dans le seau {b} : rien à supprimer',
  tr_h_delete: '{key} retiré du seau {b}',
  tr_h_grow: 'Taux de remplissage au-dessus de 0,75 : la capacité double, à {n}',
  tr_h_rehash: 'Chaque clé est recalculée dans {n} seaux',
  tr_h_done: 'Terminé : {n} clés dans {m} seaux',

  tr_o_place: '{key} rangé dans la case {i}',
  tr_o_place_reuse: '{key} rangé dans la case {i} (réutilise une pierre tombale)',
  tr_o_place_tomb: '{key} rangé dans la case {i}, une pierre tombale',
  tr_o_tomb: 'La case {i} contient une pierre tombale : on continue à chercher {key}',
  tr_o_update: '{key} est déjà dans la case {i}',
  tr_o_collision: 'La case {i} contient {x} : collision, on sonde la case suivante',
  tr_o_start: 'h({key}) = {b} : on commence à sonder ici',
  tr_o_found: '{key} trouvé dans la case {i}',
  tr_o_next: 'La case {i} contient {x}, pas {key} : on sonde la case suivante',
  tr_o_miss: '{key} n’est pas dans la table',
  tr_o_miss_del: '{key} n’est pas dans la table : rien à supprimer',
  tr_o_delete: '{key} retiré de la case {i}, qui devient une pierre tombale',
  tr_o_grow: 'La table est remplie à plus de moitié : la capacité double, à {n}',
  tr_o_rehash: 'Chaque clé vivante est recalculée dans {n} cases',
  tr_o_done: 'Terminé : {n} clés dans {m} cases',

  tr_p_start: 'Tas min vide',
  tr_p_insert: 'Insérer {v} à la fin (indice {i}), puis le faire remonter',
  tr_p_parent: 'Comparer {a} à son parent {b}',
  tr_p_peek: 'Consulter : la racine est la plus petite valeur, {v}',
  tr_p_last: 'Extraire {v} : le tas est maintenant vide',
  tr_p_extract: 'Extraire {v} : placer {x} à la racine, puis le faire descendre',
  tr_p_left: 'Comparer l’enfant gauche {a} à {b}',
  tr_p_right: 'Comparer l’enfant droit {a} à {b}',
  tr_p_swap: 'Échanger {a} et {b}',
  tr_p_done: 'Terminé : {n} valeurs dans le tas',

  tr_b_root: '{v} devient la racine',
  tr_b_compare: 'Comparer {v} à {x}',
  tr_b_dup: '{v} est déjà dans l’arbre',
  tr_b_left: '{v} est plus petit : il devient l’enfant gauche de {x}',
  tr_b_right: '{v} est plus grand : il devient l’enfant droit de {x}',
  tr_b_found: '{v} trouvé',
  tr_b_miss: '{v} n’est pas dans l’arbre',
  tr_b_delete: '{v} supprimé',
  tr_b_succ: '{v} a deux enfants : son successeur dans l’ordre croissant est {x}',
  tr_b_visit: 'Visiter {v} (parcours dans l’ordre)',
  tr_b_done: 'Terminé : {n} clés, hauteur {h}',

  tr_dp_lcs_start:
    'La case (i, j) contiendra la plus longue sous-suite commune aux i premières lettres de {a} et aux j premières de {b}',
  tr_dp_lcs_base: 'Face à un mot vide, rien n’est commun : la ligne 0 et la colonne 0 valent 0',
  tr_dp_lcs_match: '{x} = {x} : un de plus que la case en haut à gauche, {v}',
  tr_dp_lcs_skip: '{x} ≠ {y} : on garde la plus grande des cases du dessus et de gauche, {v}',
  tr_dp_lcs_take: '{x} est commun : il entre dans la réponse, on remonte en diagonale',
  tr_dp_lcs_up: 'Pas de correspondance et la valeur vient du dessus : on monte',
  tr_dp_lcs_left: 'Pas de correspondance et la valeur vient de la gauche : on va à gauche',
  tr_dp_lcs_done: 'Plus longue sous-suite commune : {s}, {n} lettre(s)',
  tr_dp_lcs_none: 'Aucune lettre commune : la plus longue sous-suite commune est vide',

  tr_dp_ed_start:
    'La case (i, j) contiendra le moins de modifications pour changer les i premières lettres de {a} en les j premières de {b}',
  tr_dp_ed_base: 'Vers ou depuis un mot vide, une modification par lettre : la ligne 0 et la colonne 0 comptent',
  tr_dp_ed_same: '{x} = {x} : rien à changer, on recopie la case en haut à gauche, {v}',
  tr_dp_ed_diff: '{x} ≠ {y} : 1 + le plus petit de remplacer {r}, supprimer {d}, insérer {i}, donc {v}',
  tr_dp_ed_keep: 'On garde {x} et on remonte en diagonale',
  tr_dp_ed_replace: 'On remplace {x} par {y} et on remonte en diagonale',
  tr_dp_ed_delete: 'On supprime {x} et on monte',
  tr_dp_ed_insert: 'On insère {y} et on va à gauche',
  tr_dp_ed_done: 'Distance d’édition {n} : autant de modifications changent {a} en {b}',

  tr_dp_ks_start:
    '{n} objets, un sac de capacité {cap}. La case (i, c) contiendra la meilleure valeur avec les i premiers objets et une place c',
  tr_dp_ks_base: 'Aucun objet ou aucune place : la ligne 0 et la colonne 0 valent 0',
  tr_dp_ks_nofit: 'L’objet {i} pèse {w}, plus que {c} : on recopie la valeur du dessus, {v}',
  tr_dp_ks_best: 'Objet {i} : le laisser donne {skip}, le prendre donne {take}, on garde {v}',
  tr_dp_ks_take: 'La valeur diffère de la ligne du dessus : l’objet {i} est dans le sac',
  tr_dp_ks_skip: 'Même valeur que la ligne du dessus : l’objet {i} reste dehors',
  tr_dp_ks_done: 'Meilleure valeur {v}, avec le ou les objets {items}',
  tr_dp_ks_empty: 'Rien ne rentre : la meilleure valeur est 0',

  tr_bt_start:
    'Placer {n} reines sans que deux partagent une ligne, une colonne ou une diagonale : une reine par ligne, depuis le haut',
  tr_bt_try: 'Ligne {r} : on essaie la colonne {c}',
  tr_bt_col: 'Ligne {r}, colonne {c} : la reine de la ligne {q} occupe déjà cette colonne',
  tr_bt_diag: 'Ligne {r}, colonne {c} : la reine de la ligne {q} attaque en diagonale',
  tr_bt_place: 'Ligne {r}, colonne {c} est sûre : on pose une reine et on passe à la ligne suivante',
  tr_bt_back: 'La ligne {r} n’a plus de colonne sûre : on reprend la reine de la ligne {p} et on la décale à droite',
  tr_bt_solved: 'Les {n} reines sont en sécurité, trouvées après {k} cases essayées',
  tr_bt_none: 'Aucune disposition ne marche : {n} reines ne peuvent pas toutes être en sécurité sur cet échiquier',

  tr_kmp_start: 'D’abord la table des préfixes de {p} : pour chaque lettre, le plus long début du motif qui finit aussi là',
  tr_kmp_first: 'Une lettre seule n’a pas de début plus court qui soit aussi une fin : la première case vaut 0',
  tr_kmp_extend: '{a} prolonge le préfixe : la case {i} vaut {v}',
  tr_kmp_fallback: '{a} ≠ {b} : on se replie sur le préfixe plus court que la table connaît déjà, {v}',
  tr_kmp_zero: '{a} ne commence aucun préfixe : la case {i} vaut 0',
  tr_kmp_search: 'On parcourt maintenant le texte. La position dans le texte ne recule jamais',
  tr_kmp_match: '{a} correspond : lettre {t} du texte, lettre {j} du motif',
  tr_kmp_slide: '{a} ≠ {b} : la table dit que {v} lettre(s) correspondent encore, le motif glisse sans reculer dans le texte',
  tr_kmp_step: '{a} ≠ {b} au début du motif : on avance d’une lettre dans le texte',
  tr_kmp_found: 'Trouvé à la position {s}. On garde les {v} lettre(s) déjà reconnue(s) et on continue',
  tr_kmp_done: '{n} occurrence(s) en {k} comparaisons, table comprise. Tout recommencer après chaque échec en demande {naive}',
};

export const TRACE_STRINGS: { en: Record<TraceKey, string>; fr: Record<TraceKey, string> } = { en: EN, fr: FR };

/** What a step says, as a key and its values, so the page can show it in any language. */
export interface Say {
  key: TraceKey;
  vars: Vars;
}

/** Fills {name} placeholders. */
export function format(template: string, vars: Vars): string {
  let s = template;
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** The English message and the language-neutral caption of one step. */
export function caption(key: TraceKey, vars: Vars = {}): { message: string; say: Say } {
  return { message: format(EN[key], vars), say: { key, vars } };
}
