const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { WebSocket } = require('ws');

// Koneksi ke AI lokal
const ws = new WebSocket('ws://localhost:8765');

ws.on('open', () => console.log('[WS] Connected to AI Server'));
ws.on('error', (err) => console.error('[WS] WebSocket error:', err.message));
ws.on('close', () => console.warn('[WS] WebSocket closed'));

// Inisialisasi WhatsApp
const client = new Client({
    authStrategy: new LocalAuth(), // simpan sesi login
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Tampilkan QR Code di terminal
client.on('qr', (qr) => {
    console.log('[WA] Scan QR code untuk login:');
    qrcode.generate(qr, { small: true });
});

// Login berhasil
client.on('ready', () => {
    console.log('[WA] WhatsApp bot siap!');
});

// Saat ada pesan masuk
client.on('message', async (message) => {
    if (!message.body || message.fromMe) return;

    console.log(`[WA] Message from ${message.from}: ${message.body}`);

    if (ws.readyState !== WebSocket.OPEN) {
        await client.sendMessage(message.from, 'Maaf, server AI belum terhubung.');
        return;
    }

    // Kirim ke AI
    ws.send(JSON.stringify({ message: message.body }));

    // Tunggu balasan
    ws.once('message', async (data) => {
        try {
            const res = JSON.parse(data.toString());
            const reply = res.reply || '(AI tidak membalas)';
            await client.sendMessage(message.from, reply);
            console.log(`[WA] Replied to ${message.from}`);
        } catch (err) {
            console.error('[WA] Error parsing AI reply:', err.message);
            await client.sendMessage(message.from, 'Maaf, terjadi kesalahan saat membalas.');
        }
    });
});

// Mulai client
client.initialize();
