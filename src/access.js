import { Kernel } from './kernel.js';
import { Workspace } from './workspace.js';

if (process.argv.length !== 3) {
  console.error('Usage: node src/access.js "Account name"');
  process.exitCode = 1;
} else {
  const kernel = new Kernel(process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  try {
    console.log(new Workspace(kernel).issueKey(process.argv[2]));
  } finally {
    kernel.close();
  }
}
