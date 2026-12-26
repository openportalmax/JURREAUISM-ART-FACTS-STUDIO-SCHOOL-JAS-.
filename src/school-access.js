import { Kernel } from './kernel.js';
import { Workspace } from './workspace.js';
import { School } from './school.js';

const [command, instructor, student] = process.argv.slice(2);
if (process.argv.length !== 5 || !['grant', 'revoke'].includes(command)) {
  console.error('Usage: node src/school-access.js grant|revoke "Instructor account" "Student account"');
  process.exitCode = 1;
} else {
  const kernel = new Kernel(process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  try {
    new School(new Workspace(kernel)).setGrant(instructor, student, command === 'grant');
    console.log(command === 'grant' ? 'Instructor access granted for this student.' : 'Instructor access revoked for this student.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    kernel.close();
  }
}
