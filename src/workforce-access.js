import { Kernel } from './kernel.js';
import { Workspace } from './workspace.js';
import { WorkforceRehearsal } from './workforce.js';

const [action, name, scope] = process.argv.slice(2);
if (process.argv.length !== 5 || !['grant', 'revoke'].includes(action)) {
  console.error('Usage: node src/workforce-access.js grant|revoke "Named local account" coordinator|ICV-NAME');
  process.exitCode = 1;
} else {
  const kernel = new Kernel(process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  try {
    new WorkforceRehearsal(new Workspace(kernel)).setGrant(name, scope, action === 'grant');
    console.log('Local rehearsal grant updated.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    kernel.close();
  }
}
