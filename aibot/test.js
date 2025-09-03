const { stdin } = require('process');
const WebSocket = require('ws');
const readline = require('readline').createInterface({
    input:process.stdin,
    output:process.stdout
});



// Ganti jika IP server Python berbeda
const ws = new WebSocket('ws://localhost:8080');

ws.on('open', () => {
    console.log('[JS] Connected to AI server');
    readline.question('Masukkan pesan: ', input => {
            ws.send(JSON.stringify({ input }));
            readline.close();
    })
    // const message = prompt("masukkan pesan : ") // contoh input
    // console.log('[JS] Sending:', message);
    // ws.send(JSON.stringify({ message }));
});

ws.on('message', (data) => {
    console.log(`data : ${data}`)
    console.log(data)
    // const reply = JSON.parse(data);
    // console.log('[JS] Reply from Server:', reply.balasan);
    // ws.close(); // tutup koneksi setelah dapat balasan
});

ws.on('error', (err) => {
    console.error('[JS] Error:', err.message);
});

ws.on('close', () => {
    console.log('[JS] Connection closed');
});
