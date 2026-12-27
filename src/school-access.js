import { Kernel } from './kernel.js';
import { Workspace } from './workspace.js';
import { School } from './school.js';

const [command, instructor, student] = process.argv.slice(2);
const instructorGrant = ['grant', 'revoke'].includes(command) && process.argv.length === 5;
const authorGrant = ['lesson-grant', 'lesson-revoke'].includes(command) && process.argv.length === 4;
if (!instructorGrant && !authorGrant) {
  console.error('Usage: node src/school-access.js grant|revoke "Instructor account" "Student account"');
  console.error('   or: node src/school-access.js lesson-grant|lesson-revoke "Instructor account"');
  process.exitCode = 1;
} else {
  const kernel = new Kernel(process.env.JAS_DATABASE || '.jas-data/kernel.sqlite');
  try {
    const school = new School(new Workspace(kernel));
    if (instructorGrant) {
      school.setGrant(instructor, student, command === 'grant');
      console.log(command === 'grant' ? 'Instructor access granted for this student.' : 'Instructor access revoked for this student.');
    } else {
      school.setLessonAuthorGrant(instructor, command === 'lesson-grant');
      console.log(command === 'lesson-grant' ? 'Lesson authoring granted.' : 'Lesson authoring revoked.');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    kernel.close();
  }
}
