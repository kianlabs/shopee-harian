import { track } from './analytics';

const form = document.querySelector<HTMLFormElement>('[data-search]')!;
const grid = document.querySelector<HTMLElement>('[data-result-grid]')!;
const rows = Array.from(grid.querySelectorAll<HTMLElement>('[data-result]'));
const count = document.querySelector<HTMLElement>('[data-count]')!;
const empty = document.querySelector<HTMLElement>('[data-no-results]')!;
const suggestions = document.querySelector<HTMLElement>('[data-suggestions]')!;
const params = ['q', 'category', 'sub', 'kind', 'type', 'min', 'max', 'sort'];
const control = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const searchable = rows.map((row) => ({
  row, data: row.dataset, title:normalize(row.dataset.title ?? ''), text:normalize(row.dataset.text ?? ''),
}));
const validPrice = (value: string) => /^\d{1,10}$/.test(value) && Number(value) <= 1000000000;
const scopedFilters = [control('sub') as HTMLSelectElement, control('kind') as HTMLSelectElement];

function updateSubcategories() {
  const category = control('category').value;
  for (const input of scopedFilters) {
    for (const option of Array.from(input.options).slice(1)) {
      option.hidden = Boolean(category && category !== option.dataset.category);
      option.disabled = option.hidden;
      if (option.disabled && input.value === option.value) input.value = '';
    }
  }
}
function restore() {
  const query = new URLSearchParams(location.search);
  for (const name of params) {
    const value = (query.get(name) ?? '').slice(0, 100);
    control(name).value = ['min','max'].includes(name) && !validPrice(value) ? '' : value;
    if (control(name) instanceof HTMLSelectElement && !control(name).value) control(name).value = '';
  }
  updateSubcategories();
}
function render() {
  const query = normalize(control('q').value.trim().slice(0, 100));
  const keywords = query.split(/\s+/).filter(Boolean);
  const category = control('category').value;
  const sub = control('sub').value;
  const type = control('type').value;
  const kind = control('kind').value;
  const low = control('min').value;
  const high = control('max').value;
  const sort = control('sort').value;
  const sortByPrice = sort.startsWith('price-');
  const priced = validPrice(low) || validPrice(high);
  const matches = [];
  for (const item of searchable) {
    const { data, row, text } = item;
    const price = data.price ? Number(data.price) : undefined;
    const selected = (!category || data.category === category) && (!sub || data.sub === sub) &&
      (!type || data.type === type) && (!kind || data.kind === kind) && keywords.every((word) => text.includes(word)) &&
      (!priced || (price !== undefined && (!validPrice(low) || price >= Number(low)) && (!validPrice(high) || price <= Number(high))));
    row.hidden = !selected;
    if (selected) matches.push({...item, price});
  }
  if (sort === 'name') matches.sort((a, b) => a.title.localeCompare(b.title, 'id'));
  else if (sortByPrice) matches.sort((a, b) => {
    if (a.price === undefined) return b.price === undefined ? 0 : 1;
    if (b.price === undefined) return -1;
    return sort === 'price-asc' ? a.price - b.price : b.price - a.price;
  });
  else if (keywords.length) matches.sort((a, b) => Number(b.title.includes(query)) - Number(a.title.includes(query)));
  const visible = Array.from(grid.querySelectorAll<HTMLElement>('[data-result]:not([hidden])'));
  if (matches.some(({row}, index) => visible[index] !== row)) {
    grid.append(...matches.map(({row}) => row));
  }
  count.textContent = `${matches.length} hasil`;
  empty.hidden = matches.length > 0;
  suggestions.hidden = matches.length > 0;
}
function submit() {
  updateSubcategories();
  if (!form.reportValidity()) return;
  const query = new URLSearchParams(location.search);
  for (const name of params) {
    const value = control(name).value.trim().slice(0, 100);
    if (value) query.set(name, value);
    else query.delete(name);
  }
  const target = location.pathname + (query.size ? '?' + query : '');
  if (target !== location.pathname + location.search) history.pushState(null, '', target);
  render();
  if (query.has('q')) track('search');
  if (params.slice(1).some((name) => query.has(name))) track('filter_applied', {category:control('category').value});
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  submit();
});
form.addEventListener('change', (event) => {
  if ((event.target as HTMLInputElement).name !== 'q') submit();
});
window.addEventListener('popstate', () => { restore(); render(); });
restore();
render();
if (control('q').value) track('search');
if (params.slice(1).some((name) => control(name).value)) track('filter_applied', {category:control('category').value});
