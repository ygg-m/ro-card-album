// M2 lab page: every sample Card at each size.
import { LAB_SAMPLE_IDS, LAB_SIZES } from '../model/lab-samples';
import './ro-card';

const root = document.querySelector<HTMLElement>('#lab');
if (root) {
  for (const size of LAB_SIZES) {
    const row = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = size;
    const cards = document.createElement('div');
    cards.className = 'row';
    for (const id of LAB_SAMPLE_IDS) {
      const card = document.createElement('ro-card');
      card.setAttribute('card-id', String(id));
      card.setAttribute('size', size);
      cards.append(card);
    }
    row.append(heading, cards);
    root.append(row);
  }
}
