const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

io.on('connection', (socket) => {
    socket.on('unirse-canal', (canal) => {
        socket.rooms.forEach(room => {
            if (room !== socket.id) socket.leave(room);
        });
        socket.join(canal);
    });

    socket.on('audio-radio', (datos) => {
        socket.to(datos.canal).emit('audio-radio', {
            audio: datos.audio,
            tipo: datos.tipo,
            etiqueta: datos.etiqueta,
            esGlobal: false,
            origen: datos.canal
        });
    });

    socket.on('audio-malla', (datos) => {
        socket.broadcast.emit('audio-radio', {
            audio: datos.audio,
            tipo: datos.tipo,
            etiqueta: datos.etiqueta,
            esGlobal: true,
            origen: datos.canal
        });
    });
});

http.listen(3000, () => {
    console.log('Radio RESCAT activa en: http://localhost:3000');
});
