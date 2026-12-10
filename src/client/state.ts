const namespace = 'harian:v1:';
export interface Pick {id: string; group: string}
function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 120 && /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(value);
}
function read(key: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(namespace + key) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
const readFavorites = () => read('favorites').filter(validId);
export function compatiblePicks(picks: Pick[]) {
  return picks.filter((pick, index) => pick.group === picks[0]?.group &&
    picks.findIndex(({id}) => id === pick.id) === index).slice(0, 3);
}
const readCompare = () => compatiblePicks(read('compare').filter((pick): pick is Pick =>
  Boolean(pick && typeof pick === 'object' && 'id' in pick && validId(pick.id) &&
    'group' in pick && typeof pick.group === 'string' && /^[a-z0-9-]+:[a-z0-9-]+$/.test(pick.group))
));
let favorites = readFavorites();
let compare = readCompare();
export const getFavorites = () => favorites;
export const getCompare = () => compare;
function announceChange() {
  document.dispatchEvent(new Event('harian:state'));
}
function save(key: string, data: unknown) {
  try { localStorage.setItem(namespace + key, JSON.stringify(data)); } catch { /* Keep session state. */ }
  announceChange();
}
export function toggleFavorite(id: string) {
  const add = !favorites.includes(id);
  favorites = add ? [...favorites, id] : favorites.filter((favorite) => favorite !== id);
  save('favorites', favorites);
  return add;
}
export function setCompare(picks: Pick[]) {
  compare = compatiblePicks(picks);
  save('compare', compare);
}
window.addEventListener('storage', (event) => {
  if (event.key !== null && !event.key.startsWith(namespace)) return;
  favorites = readFavorites();
  compare = readCompare();
  announceChange();
});
