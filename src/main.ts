import './ui/album.css';
import './ui/pages.css';
import { parseRoute } from './model/route';
import { mountAlbum } from './ui/album';
import { renderCardPage, renderMonsterPage } from './ui/pages';

const root = document.querySelector<HTMLDivElement>('#app');

if (root) {
  // The Album stays mounted while a detail page is open, so filters and scroll survive.
  const albumRoot = document.createElement('div');
  const pageRoot = document.createElement('div');
  root.append(albumRoot, pageRoot);
  mountAlbum(albumRoot);

  let albumScroll = 0;
  let showingAlbum = true;

  const show = (): void => {
    const route = parseRoute(location.hash);
    if (route.page === 'album') {
      pageRoot.replaceChildren();
      albumRoot.hidden = false;
      if (!showingAlbum) window.scrollTo(0, albumScroll);
      showingAlbum = true;
      document.title = 'RO Card Album';
      return;
    }
    if (showingAlbum) albumScroll = window.scrollY;
    showingAlbum = false;
    albumRoot.hidden = true;
    pageRoot.replaceChildren(
      route.page === 'card' ? renderCardPage(route.id) : renderMonsterPage(route.id),
    );
    document.title = `${pageRoot.querySelector('h1')?.textContent ?? 'Not found'} — RO Card Album`;
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', show);
  show();
}
