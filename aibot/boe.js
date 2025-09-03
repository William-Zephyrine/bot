const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@adiwajshing/baileys');
const { WebSocket } = require('ws');
const P = require('pino');

// Mulai bot
async function startBot() {
    // Otentikasi WA
    const { state, saveCreds } = await useMultiFileAuthState('./auth'); // simpan session di folder ./auth

    const { version, isLatest } = await fetchLatestBaileysVersion();
    console.log(`[WA] Using Baileys v${version.join('.')}, latest: ${isLatest}`);

    // Koneksi WhatsApp
    const sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: true, // ✅ ini penting agar QR code tampil
        logger: P({ level: 'silent' }) // log minimal
    });

    // Simpan sesi
    sock.ev.on('creds.update', saveCreds);

    // Koneksi ke server AI lokal
    const ws = new WebSocket('ws://localhost:8765');

    ws.on('open', () => console.log('[WS] Connected to AI Server'));
    ws.on('error', (err) => console.error('[WS] Error:', err.message));
    ws.on('close', () => console.warn('[WS] Closed'));

    // Update status koneksi WhatsApp
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const reason = lastDisconnect?.error?.output?.statusCode;
            const reconnect = reason !== DisconnectReason.loggedOut;
            console.log('[WA] Disconnected. Reconnect?', reconnect);
            if (reconnect) startBot();
        } else if (connection === 'open') {
            console.log('[WA] Connected to WhatsApp');
        } else if (update.qr) {
            console.log('[WA] Scan QR code di terminal untuk login WhatsApp');
        }
    });

    // Saat ada pesan masuk
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!text) return;

        console.log(`[WA] Message from ${from}: ${text}`);

        if (ws.readyState !== WebSocket.OPEN) {
            console.warn('[WS] Server AI belum siap');
            await sock.sendMessage(from, { text: 'Maaf, server AI belum terhubung.' });
            return;
        }

        // Kirim pesan ke AI
        ws.send(JSON.stringify({ message: text }));

        // Tunggu balasan dari AI
        ws.once('message', async (data) => {
            try {
                const res = JSON.parse(data.toString());
                const reply = res.reply || '(Balasan kosong)';
                await sock.sendMessage(from, { text: reply });
                console.log(`[WA] Replied to ${from}`);
            } catch (err) {
                console.error('[WA] Gagal parsing balasan AI:', err.message);
                await sock.sendMessage(from, { text: 'Maaf, AI tidak bisa membalas saat ini.' });
            }
        });
    });
}

startBot();
