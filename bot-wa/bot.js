const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', (qr) => {
    console.log('Scan QR ini dengan WhatsApp di HP kamu:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Bot sudah siap!');
});

client.on('message', message => {
    message.reply('Maaf, saya sedang istirahat. Akan saya balas nanti pagi ya!');
    // const hour = new Date().getHours();
    // if (hour >= 0 && hour < 6) {
        
    // }
});

client.initialize();
