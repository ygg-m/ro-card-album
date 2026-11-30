/**
 * Cards rendered on /lab.html (PLAN.md section 5): one per Card Class where possible,
 * plus a second normal Card for variety. Ids come from src/data/cards.json.
 */
export const LAB_SAMPLE_IDS = [
  4001, // normal (Poring)
  4018, // old
  4121, // mvp
  4451, // boss
  4480, // sealed
  4551, // enhanced
  4559, // morocc
  4908, // essence
  27021, // event
  31007, // collab
  101522, // book (untranslated Korean name)
  4003, // normal, second sample
] as const;

export { CARD_SIZES as LAB_SIZES } from './card-view';
