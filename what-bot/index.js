// const fs = require('fs');
// const path = require('path');
// const csv = require('csv-parser');
// const qrcode = require('qrcode-terminal');
// const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');

// function delay(ms) {
//     return new Promise(resolve => setTimeout(resolve, ms));
// }

// async function loadContactsFromCSV(filePath) {
//     const contacts = [];
//     return new Promise((resolve, reject) => {
//         fs.createReadStream(filePath)
//             .pipe(csv())
//             .on('data', (row) => {
//                 if (row.number) contacts.push(row);
//             })
//             .on('end', () => resolve(contacts))
//             .on('error', reject);
//     });
// }

// async function start() {
//     const { state, saveCreds } = await useMultiFileAuthState('auth_info');
//     const sock = makeWASocket({ auth: state });

//     sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
//     if (qr) {
//         const qrcode = require('qrcode-terminal');
//         qrcode.generate(qr, { small: true });
//     }

//     if (connection === 'open') {
//         console.log('✅ Terhubung ke WhatsApp');
//         // lanjut kirim pesan...
//     }

//     if (connection === 'close') {
//         console.log('❌ Koneksi terputus. Menyambungkan ulang...');
//         start(); // reconnect
//     }
// });


//     sock.ev.on('creds.update', saveCreds);

//     sock.ev.on('connection.update', async ({ connection }) => {
//         if (connection === 'open') {
//             console.log('✅ Terhubung ke WhatsApp');

//             const contacts = await loadContactsFromCSV('./test.csv');
//             const message = "hai";

//             const imagePath = './gambar.jpg';
//             const imageBuffer = fs.readFileSync(imagePath);

//             const minDelay = 3000; // 3 detik
//             const maxDelay = 7000; // 7 detik

//             for (const contact of contacts) {
//                 const number = contact.number.replace(/\D/g, '');
//                 const name = contact.name || 'Pengguna';
//                 const jid = number + '@s.whatsapp.net';
//                 const personalizedMessage = message.replace('{{name}}', name);

//                 try {
//                     await sock.sendMessage(jid, { text: personalizedMessage });
//                     await sock.sendMessage(jid, {
//                         image: imageBuffer,
//                         caption: `Halo ${name}, ini gambar dari bot 🤖`
//                     });

//                     console.log(`✔ Pesan terkirim ke ${number} (${name})`);
//                 } catch (err) {
//                     console.error(`✖ Gagal kirim ke ${number}`, err.message);
//                 }

//                 const delayTime = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
//                 console.log(`⏳ Menunggu ${delayTime / 1000} detik...\n`);
//                 await delay(delayTime);
//             }
//         }
//     });
// }

// start();
// const fs = require('fs');
// const path = require('path');
// const csv = require('csv-parser');
// const qrcode = require('qrcode-terminal');
// const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');

// function delay(ms) {
//     return new Promise(resolve => setTimeout(resolve, ms));
// }

// async function loadContactsFromCSV(filePath) {
//     const contacts = [];
//     return new Promise((resolve, reject) => {
//         fs.createReadStream(filePath)
//             .pipe(csv())
//             .on('data', (row) => {
//                 if (row.number) contacts.push(row);
//             })
//             .on('end', () => resolve(contacts))
//             .on('error', reject);
//     });
// }

// async function start() {
//     const { state, saveCreds } = await useMultiFileAuthState('auth_info');
//     const sock = makeWASocket({ auth: state });
//     sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
//     if (qr) {
//         const qrcode = require('qrcode-terminal');
//         qrcode.generate(qr, { small: true });
//     }

//     if (connection === 'open') {
//         console.log('✅ Terhubung ke WhatsApp');
//         // lanjut kirim pesan...
//     }

//     if (connection === 'close') {
//         console.log('❌ Koneksi terputus. Menyambungkan ulang...');
//         start(); // reconnect
//     }
// });

//     sock.ev.on('creds.update', saveCreds);

//     sock.ev.on('connection.update', async ({ connection }) => {
//         if (connection === 'open') {
//             console.log('✅ Terhubung ke WhatsApp');

//             const contacts = await loadContactsFromCSV('./test.csv');
//             const message = 'Halo *{{name}}*! how are you';
//             const imagePath = './gambar.jpg';
//             const imageBuffer = fs.readFileSync(imagePath);

//             const minDelay = 3000; // 3 detik
//             const maxDelay = 7000; // 7 detik

//             for (const contact of contacts) {
//                 const number = contact.number.replace(/\D/g, '');
//                 const name = contact.name || 'Pengguna';
//                 const jid = number + '@s.whatsapp.net';
//                 const personalizedMessage = message.replace('{{name}}', name);

//                 try {
//                     await sock.sendMessage(jid, { text: personalizedMessage });
//                     await sock.sendMessage(jid, {
//                         image: imageBuffer,
//                         caption: `Halo ${name}, take it 🤖`
//                     });

//                     console.log(`✔ Pesan terkirim ke ${number} (${name})`);
//                 } catch (err) {
//                     console.error(`✖ Gagal kirim ke ${number}`, err.message);
//                 }

//                 const delayTime = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
//                 console.log(`⏳ Menunggu ${delayTime / 1000} detik...\n`);
//                 await delay(delayTime);
//             }
//         }
//     });
// }

// start();

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function loadContactsFromCSV(filePath) {
    const contacts = [];
    return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => {
                if (row.number) {
                    let cleanedNumber = row.number.replace(/\D/g, '');
                    if (cleanedNumber.startsWith('0')) {
                        cleanedNumber = '62' + cleanedNumber.slice(1);
                    } else if (!cleanedNumber.startsWith('62')) {
                        cleanedNumber = '62' + cleanedNumber;
                    }
                    contacts.push({
                        number: cleanedNumber,
                        name: row.name || 'Pengguna'
                    });
                }
            })
            .on('end', () => resolve(contacts))
            .on('error', reject);
    });
}

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const sock = makeWASocket({ auth: state });

    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
        if (qr) {
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'open') {
            console.log('✅ Terhubung ke WhatsApp');

            const contacts = await loadContactsFromCSV('./test.csv');
            const message = `Halo *{{name}}*, Selamat Sore
*1. [Emosional & Urgensi]*
📢 *Buka Musim Umroh, Raih Berkah Pertama!*
Yuk berangkat Umroh Awal Musim Juli 2025 bersama Alqomar Travel!
Bersama Al-Ustadz Harun Abu Hisyam & bimbingan Muthowif berpengalaman.
💼 9 Hari | Mulai 25,9 Juta | Tiket PP + Visa + Hotel Setara Bintang 5 🌟
📞 Segera hubungi kami sebelum seat penuh!


*2. [Spiritual & Eksklusif]*
✨ Ingin jadi tamu Allah di awal musim penuh keberkahan?
Umroh Awal Musim bersama Travel Alqomar Yogyakarta!
✅ Bimbingan langsung dari Al-Ustadz Harun Abu Hisyam
✅ Hotel Le Meridien Makkah & Jawharat Al Rasheed Madinah
💰 Hanya 25,9 Juta (Quad) – berangkat dari Jakarta (CGK)
📲 Booking sekarang via WA!


*3. [Solusi & Hemat]*
Mau umroh dengan harga terjangkau, fasilitas bintang 5, dan pendampingan ustadz?
👉 Paket Umroh Awal Musim 2025 dari Alqomar jawabannya!
🎯 Tiket, Visa, Bus, Konsumsi, hingga Air Zamzam sudah termasuk!
💸 Hanya 25,9 Juta – Berangkat Juli 2025
🎟️ Segera daftar, seat terbatas!


*4. [Testimoni Terinspirasi]*
"Alhamdulillah, saya tenang dan nyaman selama umroh bersama Alqomar. Bimbingan ustadz sangat menyejukkan."
Ingin merasakan pengalaman spiritual yang sama?
📍 Umroh Awal Musim 2025 – 9 Hari, Full Fasilitas
💰 Mulai 25,9 Juta – Aman, Nyaman, dan Terpercaya
📞 WA sekarang untuk info lengkapnya!


*5. [Fokus Fasilitas]*
🔥 Harga mulai 25,9 Juta untuk fasilitas istimewa!
✅ Tiket Pesawat PP Oman/Emirates/Etihad
✅ Hotel Setara ★3-5 di Makkah & Madinah
✅ Konsumsi 3x sehari + Air Zamzam 5L
💼 Termasuk Visa, Transportasi, dan Perlengkapan Umroh!
WA kami sekarang, sebelum kuota habis!


*6. [Storytelling & Harapan]*
Bayangkan Anda thawaf mengelilingi Ka'bah, memohon ampunan dan rahmat di awal musim suci...
💫 Wujudkan impian itu bersama Alqomar Travel!
📆 Juli 2025 | 💼 9 Hari | 🕌 Hotel Bintang 4 Setara
💸 Hanya 25,9 Juta – Sudah Termasuk Banyak Fasilitas!
📲 Hubungi kami sekarang dan mulai perjalanan suci Anda!


*7. [Ajakan Keluarga]*
Ingin umroh bareng keluarga dengan biaya hemat?
🕌 Travel Umroh Alqomar hadirkan paket *Quad* 25,9 Juta saja!
✅ Program 9 hari
✅ Hotel nyaman & makanan terjamin
✅ Berangkat dari Jakarta, Juli 2025
📞 Hubungi kami sekarang, booking untuk keluarga tercinta!


*8. [Pertanyaan Menggugah]*
Sudahkah Anda menyiapkan waktu terbaik untuk menjadi tamu Allah?
📌 Umroh Awal Musim 2025 – Kesempatan terbaik dengan harga hemat!
💸 25,9 Juta (Quad) – Fasilitas lengkap, bimbingan ustadz
📆 9 Hari di bulan Juli – Penuh kemuliaan
✍️ Daftar sekarang juga, seat terbatas!


*9. [Cocok untuk Pemula]*
Baru pertama kali umroh? Tenang, kami dampingi!
🕌 Travel Alqomar hadirkan Paket Umroh Awal Musim dengan:
✅ Tour Leader & Muthowif berpengalaman
✅ Hotel dekat Masjidil Haram & Nabawi
✅ Tiket, Visa, Siskopatuh, semua lengkap!
💬 Tanyakan detailnya di WA ya!


*10. [Kalimat Singkat & CTA Kuat]*
💥 Promo Awal Musim Umroh 2025 💥
✅ 9 Hari | ✅ Fasilitas Lengkap | ✅ 25,9 Juta (Quad)
📍 Berangkat Juli 2025 dari Jakarta
🕌 Hotel Bintang 3-5 Setara | Bimbingan Ustadz
📲 Ketik *INFO UMROH* sekarang ke WA kami 📩`;
            const imagePath = './umroh.jpeg';
            let imageBuffer = null;

            try {
                imageBuffer = fs.readFileSync(imagePath);
            } catch (err) {
                console.error('❌ Gagal membaca gambar:', err.message);
                return;
            }

            const minDelay = 3000;
            const maxDelay = 7000;

            for (const contact of contacts) {
                const jid = contact.number + '@s.whatsapp.net';
                const personalizedMessage = message.replace('{{name}}', contact.name);

                try {
                    await sock.sendMessage(jid, { text: personalizedMessage });
                    await sock.sendMessage(jid, {
                        image: imageBuffer,
                        caption: `Halo ${contact.name}, bagaimana pendapat anda tentang ini, apakah menarik?, hubungi kami jika anda berminat, katakan saja jika ada yang ingin tanyakan`
                    });
                    console.log(`✔ Pesan terkirim ke ${contact.number} (${contact.name})`);
                } catch (err) {
                    console.error(`✖ Gagal kirim ke ${contact.number}`, err.message);
                }

                const delayTime = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
                console.log(`⏳ Menunggu ${delayTime / 1000} detik...\n`);
                await delay(delayTime);
            }
        }

        if (connection === 'close') {
            console.log('❌ Koneksi terputus. Menyambungkan ulang...');
            start();
        }
    });

    sock.ev.on('creds.update', saveCreds);
}

start();
