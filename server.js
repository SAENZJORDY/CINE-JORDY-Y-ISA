const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

io.on('connection', (socket) => {
    socket.on('cambiarVideo', (url) => { 
        io.emit('videoCambiado', url); 
    });
    
    socket.on('controlReproduccion', (data) => {
        socket.broadcast.emit('ordenReproduccion', data);
    });
    
    socket.on('chatMessage', (msg) => { 
        io.emit('chatMessage', msg); 
    });
});

// El cambio está aquí: process.env.PORT permite que Render elija el puerto
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => { 
    console.log(`Servidor activo en el puerto ${PORT}`); 
});