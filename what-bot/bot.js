const fs = require('fs');
const csv = require('csv-parser');
const { makeWASocket, useSingleFileAuthState, delay } = require('@whiskeysockets/baileys');
const path = require('path');

const { state, saveState } = useSingleFileAuthState('./auth_info.json');
const imagePath = './gambar.jpg';
const csvPath = './test.csv';

// Gunakan {{nama}} jika ingin menyebutkan nama penerima
const pesanPromosi = `*1. [Emosional & Urgensi]*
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

function bacaCSV(filePath) {
    return new Promise((resolve, reject) => {
        const hasil = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => {
                if (data.nomor && data.nama) {
                    const nomor = data.nomor.toString().replace(/\D/g, '') + '@s.whatsapp.net';
                    hasil.push({ nomor, nama: data.nama });
                }
            })
            .on('end', () => resolve(hasil))
            .on('error', reject);
    });
}

function isiPesan(template, nama) {
    return template.replace(/{{\s*nama\s*}}/gi, nama);
}

async function mulai() {
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
    });

    sock.ev.on('creds.update', saveState);

    sock.ev.on('connection.update', ({ connection }) => {
        if (connection === 'open') {
            console.log('✅ Terhubung ke WhatsApp!');
        }
    });

    const daftarKontak = await bacaCSV(csvPath);

    for (const { nomor, nama } of daftarKontak) {
        try {
            const isi = isiPesan(pesanPromosi, nama);

            // Kirim pesan teks
            await sock.sendMessage(nomor, { text: isi });

            // Kirim gambar jika ada
            if (fs.existsSync(imagePath)) {
                const imageBuffer = fs.readFileSync(imagePath);
                await sock.sendMessage(nomor, {
                    image: imageBuffer,
                    caption: '🕋 Promo Umroh Awal Musim 2025 – Segera Daftar!',
                });
            }

            console.log(`✅ Pesan terkirim ke ${nama} (${nomor})`);

            // Jeda acak 5–15 detik
            const jeda = Math.floor(Math.random() * 10000) + 5000;
            console.log(`⏳ Menunggu ${jeda / 1000} detik...`);
            await delay(jeda);

        } catch (err) {
            console.error(`❌ Gagal kirim ke ${nomor}:`, err.message);
        }
    }

    console.log('🎉 Semua pesan selesai dikirim!');
}

mulai();
