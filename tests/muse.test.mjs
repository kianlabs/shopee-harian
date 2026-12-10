import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';
import { applyProposal, proposalSchema, siteSchema, validateSite } from '../scripts/muse-schema.mjs';
import { createWorkflow, hash, repositoryRoot } from '../scripts/muse-workflow.mjs';

const catalog = () => JSON.parse(readFileSync(join(repositoryRoot,'src/data/site.json')));
const proposal = (operations, id = 'catalog-update') => ({
  version:1, id, proposedAt:'2026-12-11T01:02:03+07:00', reason:'Verifikasi catatan katalog', operations,
});
const productOperation = (record) => ({entity:'product',record});

test('snapshot hasil migrasi dan schema ekspor konsisten', () => {
  const site = validateSite(catalog(),repositoryRoot);
  assert.ok(site.products.length >= 58);
  assert.ok(site.content.length >= 16);
  for (const [id,schema] of [['proposal.v1',proposalSchema],['site.v1',siteSchema]]) {
    const file = new URL('../muse/schema/' + id + '.schema.json',import.meta.url);
    assert.deepEqual(JSON.parse(readFileSync(file)),
      {...z.toJSONSchema(schema,{target:'draft-2020-12', reused:'ref'}), $id:'urn:harian:muse:' + id});
  }
});
test('duplikat ID/slug/SKU dan penawaran beda tujuan atau akun ditolak', () => {
  const data = catalog();
  const item = data.products[0];
  data.products.push({...item, id:'brand-new'});
  assert.throws(() => validateSite(data,repositoryRoot),/Slug produk duplikat[\s\S]*Identitas Shopee duplikat/);
  data.products.pop();
  data.products[0].offers[0].url = item.offers[0].url.replace('affiliate_id=11369851901','affiliate_id=123');
  assert.throws(() => validateSite(data,repositoryRoot),/penawaran yang tidak cocok/);
  data.products[0].offers[0].url = catalog().products[2].offers[0].url;
  assert.throws(() => validateSite(data,repositoryRoot),/penawaran yang tidak cocok/);
});
test('foto baru membutuhkan hak, bukti, dan teks alternatif; harga baru memerlukan bukti baru', () => {
  const data = catalog();
  const item = data.products[0];
  const evidence = [...item.evidence, 'https://example.org/catalog-proof'];
  const stale = {...item, referencePrice:{...item.referencePrice,amount:1}};
  assert.throws(() => applyProposal(data,proposal([productOperation(stale)]),repositoryRoot),/referensi bukti baru/);
  const invalid = {...item,evidence,images:[{...item.images[0], alt:'Tutup botol'}]};
  assert.throws(() => applyProposal(data,proposal([productOperation(invalid)]),repositoryRoot),/bukti hak penggunaan/);
  const corrected = {...item,evidence,referencePrice:{...item.referencePrice, amount:25000}};
  const {diff,candidate} = applyProposal(data,proposal([productOperation(corrected)]),repositoryRoot);
  assert.deepEqual(diff[0].fields, ['referencePrice','evidence']);
  assert.equal(candidate.products[0].offers[0].url,item.offers[0].url);
});
test('relasi terbit yang rusak, perpindahan slug, dan input lepas skema ditolak', () => {
  const data = catalog();
  const look = data.content.find(({type}) => type === 'lookbook');
  const item = data.products.find(({id}) => id === look.productIds[0]);
  assert.throws(() => applyProposal(data,proposal([productOperation({...item,status:'archived'})]),repositoryRoot),/referensi tidak valid/);
  assert.throws(() => applyProposal(data,proposal([productOperation({...item,slug:'url-baru'})]),repositoryRoot),/jalur publik/);
  assert.throws(() => applyProposal(data,proposal([productOperation({...item,noSuchField:'unknown'})]),repositoryRoot),/noSuchField/);
});
test('kategori baru bisa disimpan sebagai draf dan hanya terbit bersama produk dan konten', () => {
  const data = catalog();
  const record = {
    id:'travel',name:'Travel',title:'Persiapan perjalanan',description:'Panduan perlengkapan perjalanan.',
    subcategories:{organizer:'Organizer'},status:'draft',evidence:['https://example.org/travel'],
  };
  const staged = applyProposal(data,proposal([{entity:'category',record}]),repositoryRoot);
  assert.equal(staged.candidate.categories.travel.status,'draft');
  assert.throws(() => applyProposal(data,proposal([{entity:'category',record:{...record,status:'published'}}]),repositoryRoot),
    /memerlukan produk dan konten terbit/);
});

const sandboxes = [];
after(() => sandboxes.forEach((folder) => rmSync(folder,{recursive:true,force:true})));
test('preview aktual, persetujuan terikat hash, publikasi lokal, dan rollback atomik', () => {
  const folder = mkdtempSync(join(tmpdir(),'harian-muse-test-'));
  sandboxes.push(folder);
  for (const dir of ['muse/inbox','src/pages','src/data']) mkdirSync(join(folder,dir),{recursive:true});
  symlinkSync(join(repositoryRoot,'node_modules'),join(folder,'node_modules'),'dir');
  writeFileSync(join(folder,'package.json'),'{"name":"muse-preview-test","type":"module"}\n');
  writeFileSync(join(folder,'astro.config.mjs'),"export default {base:'/shopee-harian'};\n");
  writeFileSync(join(folder,'src/pages/index.astro'),`---
import site from '../data/site.json';
---
<p>{site.products[0].name}</p>`);
  const source = catalog().products[0];
  const baseline = JSON.stringify({version:1,products:[source],content:[]});
  const snapshot = join(folder,'src/data/site.json');
  const currentHash = () => hash(readFileSync(snapshot));
  writeFileSync(snapshot,baseline);
  const writeInput = (name) => {
    const document = proposal([productOperation({...source,name,evidence:[...source.evidence,source.sourceUrl]})]);
    writeFileSync(join(folder,'muse/inbox',document.id + '.json'),JSON.stringify(document));
    return document.id;
  };
  const id = writeInput('Produk Harian pertama');
  const workflow = createWorkflow(folder);
  assert.throws(() => workflow.run('validate','../escape'));
  assert.match(workflow.run('validate',id),/Valid/);
  assert.match(workflow.run('dry-run',id),/diff\.json/);
  assert.throws(() => workflow.run('publish',id),/Jalankan preview/);
  const preview = workflow.run('preview',id);
  assert.equal(currentHash(),hash(baseline));
  const path = preview.match(/Preview: ([^\n]+)/)[1];
  const digest = preview.match(/[a-f0-9]{64}$/)[0];
  assert.match(readFileSync(join(path,'shopee-harian/index.html'),'utf8'),/Produk Harian pertama/);
  assert.throws(() => workflow.run('approve',id,'a'.repeat(64)),/hash kandidat/);
  assert.match(workflow.run('approve',id,digest),/approval\.json/);
  writeInput('Produk Harian kedua');
  assert.throws(() => workflow.run('publish',id),/kedaluwarsa/);
  writeInput('Produk Harian pertama');
  const markup = join(folder,'src/pages/index.astro');
  const original = readFileSync(markup);
  writeFileSync(markup,'Tampilan berubah');
  assert.throws(() => workflow.run('publish',id),/kedaluwarsa/);
  writeFileSync(markup,original);
  assert.match(workflow.run('publish',id),/Publikasi lokal/);
  assert.equal(currentHash(),digest);
  const manifestPath = join(folder,'muse/work/publication-manifest.json');
  const published = JSON.parse(readFileSync(manifestPath));
  writeFileSync(join(folder,'muse/work/pending.json'),JSON.stringify(published.events[0]));
  rmSync(manifestPath);
  assert.throws(() => workflow.run('rollback'),/transaksi lokal/);
  assert.match(workflow.run('recover'),/Transaksi lokal dipulihkan/);
  assert.deepEqual(JSON.parse(readFileSync(manifestPath)),published);
  assert.match(workflow.run('rollback'),/Rollback lokal/);
  assert.equal(currentHash(),hash(baseline));
  assert.throws(() => workflow.run('rollback'),/Tidak ada publikasi aktif/);
  const state = JSON.parse(readFileSync(manifestPath));
  assert.deepEqual(state.events.map(({kind}) => kind),['publish','rollback']);
});
