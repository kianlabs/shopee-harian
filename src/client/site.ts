import { initializeAnalytics, track } from './analytics';
import { getCompare, getFavorites, setCompare, toggleFavorite } from './state';

function showMessage(message: string, visible = false) {
  const status = document.querySelector<HTMLElement>('#interaction-status');
  if (!status) return;
  status.classList.toggle('visually-hidden', !visible);
  status.classList.toggle('interaction-message', visible);
  status.textContent = message;
}
function refresh() {
  const picks = getCompare();
  const favorites = getFavorites();
  document.querySelectorAll<HTMLButtonElement>('button[data-favorite], button[data-compare]').forEach((button) => {
    const favorite = button.dataset.favorite;
    const selected = favorite ? favorites.includes(favorite) : picks.some(({id}) => id === button.dataset.compare);
    button.hidden = false;
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = favorite ? (selected ? 'Tersimpan' : 'Simpan') : (selected ? 'Hapus pilihan' : 'Bandingkan');
  });
  const tray = document.querySelector<HTMLElement>('.compare-tray');
  const count = tray?.querySelector('[data-compare-count]');
  if (tray && count) {
    tray.hidden = !picks.length || document.body.dataset.pageType === 'compare';
    count.textContent = `${picks.length} produk dipilih`;
  }
}
document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('button[data-favorite], button[data-compare]');
  if (!button) return;
  const { favorite, compare, group, kind, category } = button.dataset;
  if (favorite) {
    const added = toggleFavorite(favorite);
    if (added) track('favorite_added', kind === 'product' ? {productId:favorite,category} : {contentId:favorite,category});
    showMessage(added ? 'Disimpan ke favorit.' : 'Dihapus dari favorit.');
    return;
  }
  if (!compare || !group) return;
  const picks = getCompare();
  if (picks.some(({id}) => id === compare)) {
    setCompare(picks.filter(({id}) => id !== compare));
    showMessage('Produk dihapus dari perbandingan.');
  } else if (picks[0] && picks[0].group !== group) {
    showMessage('Pilih produk sejenis atau hapus pilihan saat ini untuk memulai perbandingan baru.', true);
  } else if (picks.length >= 3) {
    showMessage('Kamu dapat membandingkan hingga tiga produk.', true);
  } else {
    setCompare([...picks, {id:compare, group}]);
    showMessage('Produk ditambahkan ke perbandingan.');
  }
});
document.querySelectorAll<HTMLImageElement>('.picture img').forEach((img) => {
  const hideBrokenImage = () => { img.hidden = true; };
  img.addEventListener('error', hideBrokenImage, {once:true});
  if (img.complete && !img.naturalWidth) hideBrokenImage();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const menu = document.querySelector<HTMLDetailsElement>('.mobile-nav[open]');
  if (!menu) return;
  menu.open = false;
  menu.querySelector('summary')?.focus();
});
document.addEventListener('harian:state', refresh);
refresh();
initializeAnalytics();
