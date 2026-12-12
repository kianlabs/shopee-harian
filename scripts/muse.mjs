import { createWorkflow, repositoryRoot } from './muse-workflow.mjs';

const [command,id,flag,digest,...extra] = process.argv.slice(2);
const commands = ['validate','dry-run','preview','approve','publish'];
try {
  const valid = !extra.length && (
    (commands.includes(command) && id &&
      (command === 'approve' ? flag === '--reviewed' && /^[0-9a-f]{64}$/.test(digest ?? '') : !flag)) ||
    (['recover','rollback'].includes(command) && !id)
  );
  if (!valid) {
    throw new Error('Penggunaan: node scripts/muse.mjs validate|dry-run|preview|publish <id>\n' +
      'node scripts/muse.mjs approve <id> --reviewed <sha256>\n' +
      'node scripts/muse.mjs rollback|recover');
  }
  console.log(createWorkflow(repositoryRoot).run(command,id,digest));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
