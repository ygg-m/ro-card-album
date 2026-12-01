import { byDistanceFrom, isFastScroll, scrollSpeed } from '../model/scroll';
import type { ScrollSample } from '../model/scroll';
import type { RoCard } from './ro-card';
import './ro-card';

/** Start loading when a cell is this close to the viewport... */
const NEAR_MARGIN = '500px 0px';
/** ...and drop its card (DOM and decoded Art) once it is this far away. */
const FAR_MARGIN = '2500px 0px';
/** After a fling, wait for the page to stop moving this long before loading. */
const SETTLE_MS = 150;
/** Scroll samples further apart than this say nothing about the current speed. */
const SPEED_WINDOW_MS = 150;

interface Options {
  /** Size attribute for new cards (it changes between phone and desktop widths). */
  cardSize: () => string;
  /** Whether new cards use the upscaled Art. */
  upscaled: () => boolean;
}

/**
 * Lazy Cards for the Album grid. Each cell starts as a placeholder (the card back, from CSS).
 * A `<ro-card>` is mounted only when its cell is near the viewport AND the page is not being
 * flung; it fades in over the placeholder once its Art has decoded. A cell that leaves before
 * its Art arrived is cancelled, and cells far from the viewport are unloaded again.
 */
export function createCellLoader({ cardSize, upscaled }: Options) {
  /** Cells near the viewport that have no card yet. */
  const pending = new Set<HTMLElement>();
  /** Every observed cell, so `refresh` can look at them without waiting for an observer. */
  const cells = new Set<HTMLElement>();
  let lastSample: ScrollSample | undefined;
  let currentSpeed = 0;
  let settleTimer: number | undefined;

  const cardOf = (cell: HTMLElement) => cell.querySelector<RoCard>('ro-card');

  function mount(cell: HTMLElement): void {
    if (cardOf(cell) || !cell.dataset.id) return;
    const card = document.createElement('ro-card');
    card.setAttribute('card-id', cell.dataset.id);
    card.setAttribute('size', cardSize());
    card.toggleAttribute('upscaled', upscaled());
    card.addEventListener('art-ready', () => cell.classList.add('ready'), { once: true });
    cell.append(card);
  }

  function unmount(cell: HTMLElement): void {
    const card = cardOf(cell);
    if (!card) return;
    card.cancel();
    card.remove();
    cell.classList.remove('ready');
  }

  function flush(): void {
    const viewportCenter = window.innerHeight / 2;
    const ordered = byDistanceFrom(
      [...pending],
      (cell) => {
        const box = cell.getBoundingClientRect();
        return box.top + box.height / 2;
      },
      viewportCenter,
    );
    for (const cell of ordered) mount(cell);
    pending.clear();
  }

  function scheduleFlush(): void {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(flush, SETTLE_MS);
  }

  const near = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const cell = target as HTMLElement;
        if (isIntersecting) {
          if (!cardOf(cell)) pending.add(cell);
        } else {
          pending.delete(cell);
          // Flew past before the Art arrived: stop the download.
          if (!cell.classList.contains('ready')) unmount(cell);
        }
      }
      // Slow scrolling and the first paint load right away; a fling waits for it to settle.
      if (pending.size === 0) return;
      if (isFastScroll(currentSpeed)) scheduleFlush();
      else flush();
    },
    { rootMargin: NEAR_MARGIN },
  );

  const far = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) continue;
        pending.delete(target as HTMLElement);
        unmount(target as HTMLElement);
      }
    },
    { rootMargin: FAR_MARGIN },
  );

  window.addEventListener(
    'scroll',
    () => {
      const sample = { y: window.scrollY, t: performance.now() };
      // The first event after a pause has no usable previous sample, and a long jump can
      // arrive as one event: treat that as a fling until a real speed is measured.
      const fresh = lastSample && sample.t - lastSample.t <= SPEED_WINDOW_MS;
      currentSpeed = fresh ? scrollSpeed(lastSample, sample) : Number.POSITIVE_INFINITY;
      lastSample = sample;
      if (pending.size === 0) return;
      // Still flinging: keep postponing. Slowed down: load what is waiting.
      if (isFastScroll(currentSpeed)) scheduleFlush();
      else flush();
    },
    { passive: true },
  );

  return {
    observe(cell: HTMLElement): void {
      cells.add(cell);
      near.observe(cell);
      far.observe(cell);
    },
    /**
     * Look at the cells again and load the ones near the viewport. Observers only report
     * changes, so call this after something they cannot see: the Album being un-hidden.
     */
    refresh(): void {
      const limit = Number.parseInt(NEAR_MARGIN, 10);
      for (const cell of cells) {
        const box = cell.getBoundingClientRect();
        const near = box.bottom > -limit && box.top < window.innerHeight + limit;
        if (near && !cardOf(cell)) pending.add(cell);
      }
      if (pending.size > 0) scheduleFlush();
    },
    /** Forget every cell (call before replacing the grid's children). */
    reset(): void {
      cells.clear();
      near.disconnect();
      far.disconnect();
      pending.clear();
      currentSpeed = 0;
      window.clearTimeout(settleTimer);
    },
  };
}
