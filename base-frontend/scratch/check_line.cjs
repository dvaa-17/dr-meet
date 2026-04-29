const fs = require('fs');
const content = fs.readFileSync('src/portals/pre-examiner/pages/QueueManagement.tsx', 'utf8');
const lines = content.split(/\r?\n/);
const line = lines[1363]; // 1364 is index 1363
console.log('Line 1364:', JSON.stringify(line));
