import { Kernel, ICV_CATALOG } from './kernel.js';

const command = process.argv[2];
const database = process.env.JAS_DATABASE || '.jas-data/kernel.sqlite';
if (!['intake', 'plan', 'propose', 'show', 'enquiries', 'catalog'].includes(command)) {
  console.error('Usage: node src/cli.js intake|plan|propose|show|enquiries|catalog [request-id]');
  process.exitCode = 1;
} else if (command === 'catalog') {
  console.log(JSON.stringify({ identities: ICV_CATALOG, authority: 'unverified' }, null, 2));
} else {
  let kernel;
  try {
    kernel = new Kernel(database);
    let result;
    if (command === 'intake' || command === 'propose') {
      let data = '';
      for await (const chunk of process.stdin) {
        data += chunk;
        if (data.length > 20000) throw new Error('input is too large');
      }
      const input = JSON.parse(data);
      result = command === 'intake' ? kernel.registerInput(input) : kernel.proposeWork(process.argv[3], input);
    } else if (command === 'plan') {
      result = kernel.prepareDecision(process.argv[3]);
    } else if (command === 'enquiries') {
      result = kernel.publicEnquiries();
    } else {
      result = kernel.getRequest(process.argv[3]);
      if (!result) throw new Error('request not found');
    }
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    kernel?.close();
  }
}
