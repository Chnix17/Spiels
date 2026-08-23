const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('Spiels Guide.xlsx');
const sheetNames = workbook.SheetNames;

console.log('Sheet names:', sheetNames);

sheetNames.forEach(sheetName => {
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`\n=== Sheet: ${sheetName} ===`);
  console.log('Data preview (first 10 rows):');
  console.log(JSON.stringify(data.slice(0, 10), null, 2));
  
  // Write full data to JSON file for reference
  const jsonData = XLSX.utils.sheet_to_json(sheet);
  fs.writeFileSync(`spiels-${sheetName.toLowerCase().replace(/\s+/g, '-')}.json`, JSON.stringify(jsonData, null, 2));
  console.log(`Full data written to spiels-${sheetName.toLowerCase().replace(/\s+/g, '-')}.json`);
});
