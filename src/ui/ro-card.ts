import { CARD_SIZE_SCALE, cardFrame, isCardSize, parseEffect } from '../model/card-view';
import type { CardSize } from '../model/card-view';
import { getArtUrl, getCard, getCardText } from './card-store';
import { getConfig } from './config';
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
  static observedAttributes = ['card-id', 'size', 'upscaled'];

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
    cancelAnimationFrame(this.#glowFrame);
    this.#glowFrame = 0;
  }

  #tiltFrame = 0;
  #glowFrame = 0;
  #glowTarget = { x: 0.5, y: 0.5 };
  #glowAt = { x: 0.5, y: 0.5 };
  #glowOn = false;

  /** Without tilt, the glow sits on the pointer but trails it, easing toward it each frame. */
  #glowStep = (): void => {
    this.#glowFrame = 0;
    if (!this.#glowOn) return;
    const lag = 0.1;
    const at = this.#glowAt;
    at.x += (this.#glowTarget.x - at.x) * lag;
    at.y += (this.#glowTarget.y - at.y) * lag;
    this.#place(at.x, at.y, at.x, at.y);
    if (Math.hypot(this.#glowTarget.x - at.x, this.#glowTarget.y - at.y) > 0.002)
      this.#glowFrame = requestAnimationFrame(this.#glowStep);
  };

  /** `mx`/`my` drive the foil; `gx`/`gy` the glare. */
  #place(mx: number, my: number, gx: number, gy: number): void {
    this.style.setProperty('--ang', `${(mx * 360).toFixed(1)}deg`);
    this.style.setProperty('--mx', `${(mx * 100).toFixed(1)}%`);
    this.style.setProperty('--my', `${(my * 100).toFixed(1)}%`);
    this.style.setProperty('--gx', `${(gx * 100).toFixed(1)}%`);
    this.style.setProperty('--gy', `${(gy * 100).toFixed(1)}%`);
    this.style.setProperty('--glare', '1');
  }

  /** Lean toward the pointer (max 14deg); glare is placed on the opposite side. */
  readonly #onMove = (event: PointerEvent): void => {
    const tilt = this.hasAttribute('tilt');
    if (!(tilt || this.hasAttribute('glow')) || event.pointerType === 'touch') return;
    const rect = this.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    if (!tilt) {
      this.#glowTarget = { x, y };
      if (!this.#glowOn) {
        // Entering: start under the pointer, then trail it.
        this.#glowOn = true;
        this.#glowAt = { x, y };
        this.#place(x, y, x, y);
      }
      if (!this.#glowFrame) this.#glowFrame = requestAnimationFrame(this.#glowStep);
      return;
    }
    cancelAnimationFrame(this.#tiltFrame);
    this.#tiltFrame = requestAnimationFrame(() => {
      const max = 14;
      this.setAttribute('tilting', '');
      this.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      this.style.setProperty('--rx', `${(-(y - 0.5) * 2 * max).toFixed(2)}deg`);
      this.#place(x, y, 1 - x, 1 - y);
    });
  };

  readonly #onLeave = (): void => {
    if (this.#glowOn) {
      // Fade the glow out where it is.
      this.#glowOn = false;
      cancelAnimationFrame(this.#glowFrame);
      this.#glowFrame = 0;
      this.style.setProperty('--glare', '0');
    }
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
    const config = getConfig();
    if (config.cardFrame === 'off') frame.classList.add('no-frame');
    if (config.cardSocket === 'off') frame.classList.add('no-socket');
    if (config.cardEffect === 'off') frame.classList.add('no-effect');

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
    const url = getArtUrl(card, this.hasAttribute('upscaled'));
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

  /** Draw again, e.g. after the Config's card layers changed. */
  refresh(): void {
    if (this.isConnected) this.#render();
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
