import { track } from './analytics';

export function initializeLookbookFilters() {
  const form = document.querySelector<HTMLFormElement>('[data-lookbook-filters]');
  const count = document.querySelector<HTMLElement>('[data-look-count]');
  const empty = document.querySelector<HTMLElement>('[data-look-empty]');
  if (!form || !count || !empty) return;
  const cards = document.querySelectorAll<HTMLElement>('[data-lookbook]');
  const occasion = form.querySelector<HTMLSelectElement>('[name=occasion]')!;
  const style = form.querySelector<HTMLSelectElement>('[name=style]')!;
  const max = form.querySelector<HTMLInputElement>('[name=max]')!;

  function updateCards() {
    let visible = 0;
    const budget = max.valueAsNumber;
    for (const card of cards) {
      const itemOccasions = (card.dataset.occasion ?? '').split(' & ');
      const price = Number(card.dataset.budget);
      card.hidden = Boolean(
        (occasion.value && !itemOccasions.includes(occasion.value)) ||
        (style.value && card.dataset.style !== style.value) ||
        (Number.isFinite(budget) && (!Number.isFinite(price) || price > budget)),
      );
      if (!card.hidden) visible += 1;
    }
    count!.textContent = `${visible} lookbook`;
    empty!.hidden = visible > 0;
  }

  function readUrl() {
    const params = new URLSearchParams(location.search);
    for (const select of [occasion, style]) {
      const value = params.get(select.name);
      select.value = Array.from(select.options).some((option) => option.value === value) ? value! : '';
    }
    const amount = params.get(max.name) ?? '';
    max.value = /^[1-9][0-9]{0,8}$/.test(amount) ? amount : '';
    updateCards();
  }

  function writeUrl() {
    const url = new URL(location.href);
    for (const input of [occasion, style, max]) {
      if (input.value) url.searchParams.set(input.name, input.value);
      else url.searchParams.delete(input.name);
    }
    if (url.href !== location.href) {
      history.pushState(null, '', url);
      track('filter_applied', {category:'fashion', pageType:'lookbooks'});
    }
    updateCards();
  }

  form.hidden = false;
  readUrl();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    writeUrl();
  });
  form.addEventListener('reset', (event) => {
    event.preventDefault();
    occasion.value = '';
    style.value = '';
    max.value = '';
    writeUrl();
  });
  window.addEventListener('popstate', readUrl);
}
