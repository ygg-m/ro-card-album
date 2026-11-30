/** Phone-width screens get smaller cards and collapsed filters. */
const NARROW = '(max-width: 480px)';

export const isNarrow = (): boolean => matchMedia(NARROW).matches;

export function onNarrowChange(callback: (narrow: boolean) => void): void {
  matchMedia(NARROW).addEventListener('change', (event) => callback(event.matches));
}
