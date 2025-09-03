const fs = require('fs');
const csv = require('csv-parser');
const results = [];

fs.createReadStream('contacts.csv')
  .pipe(csv())
  .on('data', (data) => {
    let raw = data.number.trim();
    let formatted = raw.startsWith('0') ? '62' + raw.slice(1) :
                    raw.startsWith('+62') ? raw.slice(1) :
                    raw.startsWith('62') ? raw : '62' + raw;
    results.push({ number: formatted, name: data.name });
  })
  .on('end', () => {
    console.log(results); // atau simpan ke file lain
  });
