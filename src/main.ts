import './ui/album.css';
import './ui/config.css';
import './ui/pages.css';
import { parseRoute } from './model/route';
import { mountAlbum } from './ui/album';
import { initLocale, t } from './ui/locale';
import { renderSettingsPanel } from './ui/config-page';
import { renderCardPage, renderMonsterPage } from './ui/pages';
import { renderHeader } from './ui/shell';
import { applyTheme, getTheme } from './ui/theme';

async function main(): Promise<void> {
  const root = document.querySelector<HTMLDivElement>('#app');
  if (!root) return;

  applyTheme(getTheme());
  await initLocale();

  // The Album stays mounted while a detail page is open, so filters and scroll survive.
  const albumRoot = document.createElement('div');
  const pageRoot = document.createElement('main');
  const content = document.createElement('div');
  content.className = 'content';
  content.append(albumRoot, pageRoot);
  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  const album = mountAlbum(albumRoot);
  // The Album's controls only apply to the Album; the settings are always there.
  sidebar.append(renderHeader(), album.toolbar, renderSettingsPanel());
  root.append(sidebar, content);

  let albumScroll = 0;
  let showingAlbum = true;

  const show = (): void => {
    const route = parseRoute(location.hash);
    if (route.page === 'album') {
      pageRoot.replaceChildren();
      albumRoot.hidden = false;
      album.toolbar.hidden = false;
      if (!showingAlbum) window.scrollTo(0, albumScroll);
      showingAlbum = true;
      album.refresh();
      document.title = t('app.title');
      return;
    }
    if (showingAlbum) albumScroll = window.scrollY;
    showingAlbum = false;
    albumRoot.hidden = true;
    album.toolbar.hidden = true;
    pageRoot.replaceChildren(
      route.page === 'card' ? renderCardPage(route.id) : renderMonsterPage(route.id),
    );
    const heading = pageRoot.querySelector('h1')?.textContent;
    document.title = heading ? `${heading} — ${t('app.title')}` : t('app.title');
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', show);
  show();
}

void main();
