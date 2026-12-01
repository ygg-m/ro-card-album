import { CARD_SIZE_SCALE, cardFrame, isCardSize, parseEffect } from '../model/card-view';
import type { CardSize } from '../model/card-view';
import { getArtUrl, getCard, getCardText } from './card-store';
import { t } from './locale';
import styles from './ro-card.css?inline';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * `<ro-card card-id="4001" size="sm|md|lg">`: one Card, framed per Card Class.
 * Layers: class background, masked Art, title, Socket Position badge, effect text.
 */
export class RoCard extends HTMLElement {
  static observedAttributes = ['card-id', 'size'];

  readonly #root = this.attachShadow({ mode: 'open' });
  #renderToken = 0;
  #art: HTMLImageElement | undefined;

  get size(): CardSize {
    const value = this.getAttribute('size');
    return isCardSize(value) ? value : 'md';
  }

  connectedCallback(): void {
    this.addEventListener('pointermove', this.#onMove);
    this.addEventListener('pointerleave', this.#onLeave);
    this.#render();
  }

  disconnectedCallback(): void {
    this.removeEventListener('pointermove', this.#onMove);
    this.removeEventListener('pointerleave', this.#onLeave);
  }

  #tiltFrame = 0;

  /** Lean toward the pointer (max 14deg); glare is placed on the opposite side. */
  readonly #onMove = (event: PointerEvent): void => {
    if (!this.hasAttribute('tilt') || event.pointerType === 'touch') return;
    const rect = this.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    cancelAnimationFrame(this.#tiltFrame);
    this.#tiltFrame = requestAnimationFrame(() => {
      const max = 14;
      this.setAttribute('tilting', '');
      this.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      this.style.setProperty('--rx', `${(-(y - 0.5) * 2 * max).toFixed(2)}deg`);
      this.style.setProperty('--ang', `${(x * 360).toFixed(1)}deg`);
      this.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      this.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      this.style.setProperty('--gx', `${((1 - x) * 100).toFixed(1)}%`);
      this.style.setProperty('--gy', `${((1 - y) * 100).toFixed(1)}%`);
      this.style.setProperty('--glare', '1');
    });
  };

  readonly #onLeave = (): void => {
    cancelAnimationFrame(this.#tiltFrame);
    this.removeAttribute('tilting');
    for (const name of ['--rx', '--ry', '--ang', '--mx', '--my', '--gx', '--gy', '--glare'])
      this.style.removeProperty(name);
  };

  attributeChangedCallback(): void {
    if (this.isConnected) this.#render();
  }

  #render(): void {
    const token = ++this.#renderToken;
    this.style.setProperty('--s', String(CARD_SIZE_SCALE[this.size]));

    const style = document.createElement('style');
    style.textContent = styles;
    const card = getCard(Number(this.getAttribute('card-id')));
    const text = card && getCardText(card.id);
    const frame = el('div', 'card');

    if (!card || !text) {
      frame.append(el('div', 'missing', t('card.unknown')));
      this.#root.replaceChildren(style, frame);
      return;
    }

    const design = cardFrame(card.class);
    frame.classList.add(`f-${design.frame}`, design.titleLayout);
    if (!design.masked) frame.classList.add('unmasked');

    const title = el('div', 'title');
    title.append(el('span', 'name', text.name), el('span', 'id', `#${card.id}`));

    const badges = el('div', 'badges');
    badges.append(el('span', 'badge', t(`socket.${card.socketPosition}`)));
    if (design.badge) badges.append(el('span', 'badge', t(`card.badge.${design.badge}`)));

    const art = el('img', 'art');
    art.alt = '';
    art.decoding = 'async';

    frame.append(art, title, badges);
    if (text.description) {
      const effect = el('div', 'effect');
      for (const { text: part, color } of parseEffect(text.description)) {
        const span = el('span', 'part', part);
        if (color) span.style.color = color;
        effect.append(span);
      }
      frame.append(effect);
    }
    frame.append(el('div', 'foil'), el('div', 'glare'));
    this.#root.replaceChildren(style, frame);

    this.#art = art;
    const url = getArtUrl(card);
    if (!url) {
      this.#signalReady(token);
      return;
    }
    art.src = url;
    // Decode first, so the Art appears fully drawn instead of painting in row by row.
    art.decode().then(
      () => this.#signalReady(token),
      () => this.#signalReady(token), // a broken file still shows the frame
    );
  }

  /** Stop loading the Art (used when a grid cell scrolls away before it finished). */
  cancel(): void {
    this.#renderToken++;
    this.#art?.removeAttribute('src');
  }

  #signalReady(token: number): void {
    if (token !== this.#renderToken) return;
    this.dispatchEvent(new CustomEvent('art-ready', { bubbles: true, composed: true }));
  }
}

if (!customElements.get('ro-card')) customElements.define('ro-card', RoCard);

declare global {
  interface HTMLElementTagNameMap {
    'ro-card': RoCard;
  }
}
