import { parseEffect } from '../model/card-view';

/** Small element builder shared by the pages. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const { class: className, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

/** Effect text with the client's colour codes rendered as coloured spans. */
export function effectNodes(description: string): HTMLSpanElement[] {
  return parseEffect(description).map(({ text, color }) => {
    const span = h('span', { textContent: text });
    if (color) span.style.color = color;
    return span;
  });
}

/** Fill an <img> from an async URL; hide it when there is no such asset. */
export function loadImage(img: HTMLImageElement, url: Promise<string> | undefined): void {
  img.loading = 'lazy';
  img.decoding = 'async';
  if (!url) {
    // Keep the space so rows of sprites stay aligned.
    img.style.visibility = 'hidden';
    return;
  }
  void url.then((src) => {
    img.src = src;
  });
}
