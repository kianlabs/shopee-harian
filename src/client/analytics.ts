type Metadata = Record<string, string | undefined>;

const allowed = new Set([
  'page_view', 'category_view', 'product_view', 'search', 'filter_applied',
  'affiliate_click', 'comparison_view', 'lookbook_view', 'shop_the_look_click',
  'buying_guide_view', 'collection_view', 'favorite_added', 'pinterest_share',
]);
const pageViews: Record<string, string> = {
  category:'category_view', product:'product_view', compare:'comparison_view', lookbook:'lookbook_view',
  buying_guide:'buying_guide_view', collection:'collection_view',
};
const fields = ['productId', 'category', 'contentId', 'pageType', 'ctaPosition', 'marketplace', 'campaignSource'];
const campaign = new URLSearchParams(location.search).get('utm_source');
const campaignSources = new Set(['pinterest','threads','instagram','google','newsletter']);

export function track(name: string, metadata: Metadata = {}) {
  if (!allowed.has(name)) return;
  const context: Metadata = {
    ...document.body.dataset, ...metadata,
    campaignSource: campaign && campaignSources.has(campaign.toLowerCase()) ? campaign.toLowerCase() : undefined,
  };
  const detail = Object.fromEntries(fields.flatMap((key) => context[key] ? [[key, context[key]]] : []));
  window.dispatchEvent(new CustomEvent('harian:analytics', { detail: {name, ...detail} }));
}

export function initializeAnalytics() {
  track('page_view');
  track(pageViews[document.body.dataset.pageType ?? '']);
  function outbound(event: MouseEvent) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = (event.target as Element | null)?.closest<HTMLElement>('a[data-track]');
    if (!link) return;
    const name = link.dataset.track ?? '';
    track(name, link.dataset);
    if (name === 'shop_the_look_click') track('affiliate_click', link.dataset);
  }
  document.addEventListener('click', outbound);
  document.addEventListener('auxclick', outbound);
}
