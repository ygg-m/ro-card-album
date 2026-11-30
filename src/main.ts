import './ui/album.css';
import { mountAlbum } from './ui/album';

const root = document.querySelector<HTMLDivElement>('#app');
if (root) mountAlbum(root);
