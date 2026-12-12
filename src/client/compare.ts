import { compatiblePicks, getCompare, setCompare, type Pick } from './state';

const form = document.querySelector<HTMLFormElement>('[data-comparison-form]')!;
const select = form.querySelector('select')!;
const addButton = form.querySelector('button')!;
const output = document.querySelector<HTMLElement>('[data-comparison-table]')!;
const cue = document.querySelector<HTMLElement>('[data-comparison-cue]')!;
const status = document.querySelector<HTMLElement>('[data-comparison-status]')!;
const empty = document.querySelector<HTMLElement>('[data-comparison-empty]')!;
const templates = new Map(Array.from(document.querySelectorAll<HTMLTemplateElement>('template[data-product]'))
  .map((template) => [template.dataset.product!, template]));
const localizedDate = new Intl.DateTimeFormat('id-ID', {dateStyle:'long',timeZone:'UTC'});
function fromIds(ids: string[]): Pick[] {
  return compatiblePicks(ids.flatMap((id) => {
    const group = templates.get(id)?.dataset.group;
    return group ? [{id,group}] : [];
  }));
}
function fromLocation(): Pick[] {
  const value = new URLSearchParams(location.search).get('ids');
  return value === null ? fromIds(getCompare().map(({id}) => id)) : fromIds(value.slice(0, 500).split(','));
}
let picks = fromLocation();
function clone(template: HTMLTemplateElement, selector: string) {
  return template.content.querySelector(selector)!.cloneNode(true);
}
function render() {
  const data = picks.map(({id}) => templates.get(id)!);
  for (const option of Array.from(select.options).slice(1)) {
    option.disabled = picks.length >= 3 || picks.some(({id}) => id === option.value) ||
      Boolean(picks[0] && picks[0].group !== option.dataset.group);
    option.hidden = option.disabled;
  }
  addButton.disabled = picks.length >= 3;
  status.textContent = picks.length ? `${picks.length} produk dipilih` : '';
  empty.hidden = data.length > 1;
  empty.textContent = data.length ? 'Tambahkan satu produk sejenis untuk membandingkan.' : 'Pilih produk untuk mulai membandingkan.';
  output.hidden = !data.length;
  cue.hidden = data.length < 2;
  const header = output.querySelector('thead tr')!;
  header.replaceChildren(header.firstElementChild!);
  for (const template of data) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    const name = clone(template, '[data-product-link]');
    const remove = clone(template, '[data-remove]') as HTMLButtonElement;
    remove.setAttribute('aria-label', 'Hapus ' + name.textContent);
    cell.append(name, document.createElement('br'), remove);
    header.append(cell);
  }
  const body = output.querySelector('tbody')!;
  body.replaceChildren();
  function row(label: string, values: (string | Node | undefined)[], differences = false) {
    const tr = document.createElement('tr');
    const title = document.createElement('th');
    title.scope = 'row';
    title.textContent = label;
    tr.append(title);
    tr.classList.toggle('different', differences && new Set(values.filter(Boolean)).size > 1);
    for (const value of values) {
      const cell = document.createElement('td');
      cell.append(value ?? 'Belum tercatat');
      tr.append(cell);
    }
    body.append(tr);
  }
  row('Harga referensi', data.map(({dataset}) => dataset.price), true);
  row('Tanggal dari sumber', data.map(({dataset}) => dataset.date ? localizedDate.format(new Date(dataset.date)) : undefined));
  row('Subkategori', data.map(({dataset}) => dataset.subcategory), true);
  const specs: Record<string, string>[] = data.map(({dataset}) => JSON.parse(dataset.specifications ?? '{}'));
  for (const key of new Set(specs.flatMap((spec) => Object.keys(spec)))) {
    row(key, specs.map((spec) => Object.hasOwn(spec, key) ? spec[key] : undefined), true);
  }
  row('Tautan affiliate', data.map((template) => clone(template, '[data-product-offer]')));
}
function update(next: Pick[]) {
  picks = next;
  const url = new URL(location.href);
  url.searchParams.set('ids', picks.map(({id}) => id).join(','));
  history.replaceState(null, '', url);
  setCompare(picks);
  render();
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const next = fromIds([...picks.map(({id}) => id), select.value]);
  if (next.length === picks.length) return;
  update(next);
  select.value = '';
});
output.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-remove]');
  if (!button) return;
  update(picks.filter(({id}) => id !== button.dataset.remove));
  select.focus();
});
window.addEventListener('popstate', () => { picks = fromLocation(); render(); });
render();
form.hidden = false;
