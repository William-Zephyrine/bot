// // bot_ws.js
// const { default: makeWASocket, useSingleFileAuthState, DisconnectReason } = require('@adiwajshing/baileys');
// const { WebSocket } = require('ws');
// const fs = require('fs');

// // Simpan sesi agar tidak login ulang
// const { state, saveState } = useSingleFileAuthState('./auth_info.json');

// // Koneksi ke WebSocket AI server
// const ws = new WebSocket('ws://localhost:8765'); // ganti IP jika server di tempat lain

// ws.on('open', () => console.log('[WS] Connected to AI Server'));
// ws.on('close', () => console.log('[WS] Connection closed'));
// ws.on('error', (err) => console.error('[WS] Error:', err.message));

// async function startBot() {
//     const sock = makeWASocket({ auth: state });

//     sock.ev.on('creds.update', saveState);

//     sock.ev.on('connection.update', (update) => {
//         const { connection, lastDisconnect } = update;
//         if (connection === 'close') {
//             const shouldReconnect = (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut);
//             console.log('[WA] Connection closed, reconnecting...', shouldReconnect);
//             if (shouldReconnect) {
//                 startBot();
//             }
//         } else if (connection === 'open') {
//             console.log('[WA] Bot is online!');
//         }
//     });

//     sock.ev.on('messages.upsert', async ({ messages, type }) => {
//         if (type !== 'notify') return;
//         const msg = messages[0];
//         if (!msg.message || msg.key.fromMe) return;

//         const from = msg.key.remoteJid;
//         const text = msg.message.conversation || msg.message.extendedTextMessage?.text;

//         if (text && ws.readyState === WebSocket.OPEN) {
//             console.log(`[WA] Message from ${from}: ${text}`);
//             // Kirim ke AI via WebSocket
//             ws.send(JSON.stringify({ message: text }));

//             // Tunggu balasan dari AI
//             ws.once('message', async (data) => {
//                 const json = JSON.parse(data.toString());
//                 const aiReply = json.reply;

//                 await sock.sendMessage(from, { text: aiReply });
//             });
//         }
//     });
// }

// startBot();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@adiwajshing/baileys');
const { WebSocket } = require('ws');

// Mulai bot
async function startBot() {
    // Autentikasi dan sesi
    const { state, saveCreds } = await useMultiFileAuthState('./auth'); // Folder 'auth' akan dibuat otomatis

    // Buat koneksi ke WhatsApp
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    // Simpan perubahan sesi
    sock.ev.on('creds.update', saveCreds);

    // Koneksi ke server AI lokal
    const ws = new WebSocket('ws://localhost:8765');

    ws.on('open', () => console.log('[WS] Connected to AI Server'));
    ws.on('error', (err) => console.error('[WS] WebSocket error:', err.message));
    ws.on('close', () => console.warn('[WS] WebSocket closed'));

    // Status koneksi WhatsApp
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('[WA] Disconnected. Reconnect?', shouldReconnect);
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('[WA] Connected to WhatsApp');
        }
    });

    // Balas pesan masuk dengan AI
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const msg = messages[0];

        if (!msg.message || msg.key.fromMe) return;

        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text;

        if (!text) return;

        console.log(`[WA] Message from ${from}: ${text}`);

        if (ws.readyState !== WebSocket.OPEN) {
            console.error('[WS] AI server not connected');
            await sock.sendMessage(from, { text: 'Maaf, server AI sedang offline.' });
            return;
        }

        // Kirim ke AI
        ws.send(JSON.stringify({ message: text }));

        // Tunggu balasan AI dan kirim ke WhatsApp
        ws.once('message', async (data) => {
            try {
                const res = JSON.parse(data.toString());
                const aiReply = res.reply || "(Balasan kosong)";
                await sock.sendMessage(from, { text: aiReply });
                console.log(`[WA] Replied to ${from}`);
            } catch (e) {
                console.error('[WS] Invalid response:', e.message);
                await sock.sendMessage(from, { text: 'Maaf, terjadi kesalahan saat membaca balasan AI.' });
            }
        });
    });
}

startBot();
