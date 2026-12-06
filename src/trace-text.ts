// Captions for the data-structure traces, in English and French. Each structure records a caption key and its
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
