import { createHash, randomUUID } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, openSync, closeSync,
  readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { applyProposal, proposalIdSchema, validateSite } from './muse-schema.mjs';
import { brand } from '../src/config/brand.mjs';

export const hash = (contents) => createHash('sha256').update(contents).digest('hex');
const json = (value) => JSON.stringify(value, null, 2) + '\n';
const now = () => new Date().toISOString();
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const sourceFolders = ['src','public'];
const sourceFiles = ['astro.config.mjs','package.json','package-lock.json','tsconfig.json','docs/url-mapping.json'];

function sourceHash(root) {
  const digest = createHash('sha256');
  function visit(path) {
    const file = join(root,path);
    if (!existsSync(file)) return;
    const entry = lstatSync(file);
    if (entry.isDirectory()) {
      for (const name of readdirSync(file).sort()) visit(join(path,name));
    } else if (entry.isFile()) {
      digest.update(JSON.stringify([path,hash(readFileSync(file))]));
    } else {
      throw new Error('File nonreguler di sumber preview: ' + path);
    }
  }
  for (const path of [...sourceFolders,...sourceFiles]) visit(path);
  return digest.digest('hex');
}

function atomic(file, contents, mode = 0o600) {
  mkdirSync(dirname(file), {recursive: true});
  const temporary = file + '.tmp-' + randomUUID();
  try {
    writeFileSync(temporary, contents, {mode, flag: 'wx', flush: true});
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, {force: true});
  }
}

export function createWorkflow(root) {
  const snapshot = join(root, 'src/data/site.json');
  const work = join(root, 'muse/work');
  const inbox = join(root, 'muse/inbox');
  const activeManifest = join(work, 'publication-manifest.json');
  const pending = join(work, 'pending.json');
  const lock = join(work, 'workflow.lock');

  function readManifest() {
    return existsSync(activeManifest) ? read(activeManifest) : {version:1, active: null, events: []};
  }
  function withLock(run) {
    mkdirSync(work, {recursive:true});
    const fd = openSync(lock, 'wx', 0o600);
    try {
      writeFileSync(fd, String(process.pid));
      return run();
    } finally {
      closeSync(fd);
      rmSync(lock);
    }
  }
  function prepare(proposalId) {
    const id = proposalIdSchema.parse(proposalId);
    const file = join(inbox, id + '.json');
    const info = lstatSync(file);
    if (!info.isFile() || info.size > 2_000_000) throw new Error('Proposal harus berupa file JSON biasa dengan ukuran maksimal 2 MB');
    const raw = readFileSync(file);
    const baseline = readFileSync(snapshot);
    const {proposal, diff, candidate} = applyProposal(validateSite(JSON.parse(baseline), root), JSON.parse(raw), root);
    if (proposal.id !== id) throw new Error('ID proposal berbeda dari nama file');
    const candidateText = json(candidate);
    return {proposal, diff, candidateText, baseline, base:hash(baseline), input:hash(raw), output:hash(candidateText)};
  }
  function outputPaths(id) {
    return {diffFile:join(work,id,'diff.json'), candidateFile:join(work,id,'candidate.json'),
      reviewFile:join(work,id,'preview.json'), approvalFile:join(work,id,'approval.json')};
  }
  function report(plan) {
    return {version:1, proposal:plan.proposal.id, base:plan.base, input:plan.input,
      output:plan.output, changes:plan.diff};
  }
  function samePlan(record, plan) {
    return ['base','input','output'].every((key) => record[key] === plan[key]);
  }
  function writeDryRun(plan) {
    const {diffFile, candidateFile} = outputPaths(plan.proposal.id);
    atomic(diffFile, json(report(plan)));
    atomic(candidateFile, plan.candidateText);
    return diffFile;
  }
  function safeBasePath(base) {
    return typeof base === 'string' && (!base || base.split('/').every((name) => /^[a-zA-Z0-9_-]+$/.test(name)));
  }
  function buildPreview(plan) {
    const {reviewFile} = outputPaths(plan.proposal.id);
    const source = sourceHash(root);
    writeDryRun(plan);
    const folder = mkdtempSync(join(dirname(reviewFile),'build-'));
    const sandbox = join(folder,'source');
    const previewRoot = join(folder,'preview');
    mkdirSync(sandbox);
    try {
      for (const folderName of sourceFolders) {
        if (existsSync(join(root,folderName))) cpSync(join(root,folderName),join(sandbox,folderName),{recursive:true});
      }
      for (const file of sourceFiles) {
        if (existsSync(join(root,file))) {
          mkdirSync(dirname(join(sandbox,file)),{recursive:true});
          copyFileSync(join(root,file),join(sandbox,file));
        }
      }
      symlinkSync(join(root,'node_modules'),join(sandbox,'node_modules'),'dir');
      atomic(join(sandbox,'src/data/site.json'),plan.candidateText);
      const base = brand.base.replace(/^\/+|\/+$/g, '');
      if (!safeBasePath(base)) {
        throw new Error('Base URL tidak aman untuk build preview');
      }
      const out = join(previewRoot,base);
      const astroRoot = join(root,'node_modules/astro');
      const astro = join(astroRoot,read(join(astroRoot,'package.json')).bin.astro);
      const run = spawnSync(process.execPath, [astro,'build','--outDir',out], {
        cwd:sandbox, stdio:'inherit', env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'},
      });
      if (run.error) throw run.error;
      if (run.status !== 0 || !existsSync(join(out,'index.html'))) throw new Error('Build preview gagal');
      if (sourceHash(root) !== source) throw new Error('Sumber build berubah selama preview; ulangi build');
      atomic(reviewFile,json({version:1,proposal:plan.proposal.id,base:plan.base,input:plan.input,
        output:plan.output,builtAt:now(),folder:basename(folder),basePath:base,source}));
      return {previewRoot, output:plan.output};
    } catch (error) {
      rmSync(folder,{recursive:true, force:true});
      throw error;
    } finally {
      rmSync(sandbox,{recursive:true, force:true});
    }
  }
  function getReview(plan) {
    const {reviewFile} = outputPaths(plan.proposal.id);
    if (!existsSync(reviewFile)) throw new Error('Jalankan preview sebelum persetujuan');
    const review = read(reviewFile);
    if (!samePlan(review, plan) || review.proposal !== plan.proposal.id || review.source !== sourceHash(root) ||
      !/^build-[a-zA-Z0-9]+$/.test(review.folder) || !safeBasePath(review.basePath) ||
      !existsSync(join(dirname(reviewFile),review.folder,'preview',review.basePath,'index.html'))) {
      throw new Error('Preview kedaluwarsa atau hilang. Buat preview baru');
    }
    return review;
  }
  function approve(plan, digest) {
    const review = getReview(plan);
    if (plan.output !== digest) throw new Error('Berikan hash kandidat dari preview dengan --reviewed');
    const approval = {...review, approvedAt:now(), reviewer:process.env.USER ?? 'local-reviewer'};
    const {approvalFile} = outputPaths(plan.proposal.id);
    atomic(approvalFile,json(approval));
    return approvalFile;
  }
  function remember(digest, contents) {
    const file = join(work,'snapshots',digest + '.json');
    if (!existsSync(file)) atomic(file,contents);
  }
  function remembered(digest) {
    if (!/^[0-9a-f]{64}$/.test(digest)) throw new Error('Hash snapshot tidak valid');
    const bytes = readFileSync(join(work,'snapshots',digest + '.json'));
    if (hash(bytes) !== digest) throw new Error('Cadangan snapshot gagal verifikasi integritas');
    return bytes;
  }
  function settle() {
    if (!existsSync(pending)) return false;
    const event = read(pending);
    const current = hash(readFileSync(snapshot));
    const nextData = remembered(event.after);
    const manifest = readManifest();
    const last = manifest.events.at(-1);
    if (current !== event.before && current !== event.after) throw new Error('Snapshot berubah saat transaksi lokal tertunda');
    if (last?.id !== event.id && (last?.id ?? null) !== event.previousEvent) {
      throw new Error('Riwayat transaksi berubah saat transaksi lokal tertunda');
    }
    if (current === event.before) atomic(snapshot,nextData,0o644);
    if (last?.id !== event.id) {
      manifest.events.push(event);
      manifest.active = event.active;
      atomic(activeManifest,json(manifest));
    }
    rmSync(pending);
    return true;
  }
  function transact(kind, data, manifest) {
    const id = randomUUID();
    const event = {id, kind, at:now(), previousEvent:manifest.events.at(-1)?.id ?? null, ...data};
    if (kind === 'publish') event.active = id;
    atomic(pending,json(event));
    settle();
    return event;
  }
  function publish(plan) {
    const review = getReview(plan);
    const {approvalFile} = outputPaths(plan.proposal.id);
    if (!existsSync(approvalFile)) throw new Error('Proposal belum disetujui');
    const approval = read(approvalFile);
    if (!samePlan(approval,plan) || approval.folder !== review.folder ||
      approval.builtAt !== review.builtAt || approval.source !== review.source || approval.proposal !== plan.proposal.id ||
      !approval.approvedAt || !approval.reviewer) throw new Error('Persetujuan kedaluwarsa');
    const manifest = readManifest();
    const last = manifest.events.at(-1);
    if (last && last.after !== plan.base) throw new Error('Snapshot berbeda dari manifest terakhir; tinjau perubahan lokal');
    if (hash(readFileSync(snapshot)) !== plan.base) throw new Error('Snapshot berubah; jalankan preview dan persetujuan baru');
    remember(plan.base,plan.baseline);
    remember(plan.output,plan.candidateText);
    return transact('publish',{proposal:plan.proposal.id, proposalHash:plan.input, before:plan.base,
      after:plan.output, previousActive:manifest.active, approval},manifest);
  }
  function rollback() {
    const manifest = readManifest();
    const active = manifest.events.find(({id}) => id === manifest.active);
    if (!active) throw new Error('Tidak ada publikasi aktif untuk dipulihkan');
    if (hash(readFileSync(snapshot)) !== active.after) throw new Error('Snapshot berubah; rollback diblokir');
    validateSite(JSON.parse(remembered(active.before)),root);
    return transact('rollback',{proposal:active.proposal, reverses:active.id, before:active.after,
      after:active.before, active:active.previousActive},manifest);
  }

  return {
    run(command, proposalId, reviewed) {
      if (command === 'validate') {
        const plan = prepare(proposalId);
        return 'Valid: ' + plan.diff.length + ' perubahan untuk ' + plan.proposal.id;
      }
      return withLock(() => {
        if (command === 'recover') return settle() ? 'Transaksi lokal dipulihkan' : 'Tidak ada transaksi tertunda';
        if (existsSync(pending)) throw new Error('Selesaikan transaksi lokal dengan muse recover');
        if (command === 'rollback') return 'Rollback lokal: ' + rollback().after;
        const plan = prepare(proposalId);
        if (command === 'dry-run') return writeDryRun(plan);
        if (command === 'preview') {
          const {previewRoot,output} = buildPreview(plan);
          return `Preview: ${previewRoot}\nSHA-256: ${output}`;
        }
        if (command === 'approve') return approve(plan,reviewed);
        if (command === 'publish') return 'Publikasi lokal: ' + publish(plan).after;
        throw new Error('Perintah Muse tidak dikenal');
      });
    },
  };
}

export const repositoryRoot = fileURLToPath(new URL('..',import.meta.url));
