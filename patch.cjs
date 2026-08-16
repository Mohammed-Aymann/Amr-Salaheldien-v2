const fs = require('fs');

const tsxPath = 'c:\\projects\\Amr-website\\src\\pages\\client\\ClientWorkout.tsx';
const patchPath = 'c:\\projects\\Amr-website\\src\\pages\\client\\newExportPDF.txt';

let tsx = fs.readFileSync(tsxPath, 'utf8');
const patch = fs.readFileSync(patchPath, 'utf8');

const startIndex = tsx.indexOf('  const exportPDF = () => {');
const endIndexStr = '  if (loading) {';
const endIndex = tsx.indexOf(endIndexStr, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
  const newTsx = tsx.substring(0, startIndex) + patch + '\n' + tsx.substring(endIndex);
  fs.writeFileSync(tsxPath, newTsx);
  console.log("Successfully patched ClientWorkout.tsx");
} else {
  console.error("Could not find start or end index.");
}
