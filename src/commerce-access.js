import { Kernel } from './kernel.js';
import { Workspace } from './workspace.js';
import { Commerce } from './commerce.js';

const [action, name, role] = process.argv.slice(2);
if (process.argv.length !== 5 || !['grant', 'revoke'].includes(action)) {
  console.error('Usage: node src/commerce-access.js grant|revoke "Local account" catalogue|review|operations');
  process.exitCode = 1;
} else {
  const kernel = new Kernel(process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  try {
    new Commerce(new Workspace(kernel)).setGrant(name, role, action === 'grant');
    console.log('Sandbox commerce grant updated.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    kernel.close();
  }
}
