const socket = io();
let player;
let bloqueadoPorServidor = false; // Nuestro escudo
let temporizadorDesbloqueo;

function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', { 
        height: '360', 
        width: '640', 
        videoId: 'c8zq4kAn_O0', 
        events: { 'onStateChange': onPlayerStateChange } 
    });
}

function onPlayerStateChange(event) {
    // Si la orden vino del servidor, NO emitimos nada de vuelta (rompemos el eco)
    if (bloqueadoPorServidor) return;

    // 1: Play, 2: Pausa, 3: Saltando/Buffering
    if (event.data === 1 || event.data === 2 || event.data === 3) {
        socket.emit('controlReproduccion', { 
            estado: event.data, 
            tiempo: player.getCurrentTime() 
        });
    }
}

// Cuando recibimos una orden de la otra persona
socket.on('ordenReproduccion', (data) => {
    // 1. ACTIVAMOS EL ESCUDO: Ignorar eventos propios
    bloqueadoPorServidor = true;
    clearTimeout(temporizadorDesbloqueo);

    // 2. DESACTIVAMOS EL ESCUDO después de 1 segundo (cuando YouTube ya se calmó)
    temporizadorDesbloqueo = setTimeout(() => { 
        bloqueadoPorServidor = false; 
    }, 1000);

    // 3. Revisar si estamos muy desincronizados (más de 1.5 segundos)
    const diferenciaTiempo = Math.abs(player.getCurrentTime() - data.tiempo);

    // 4. Aplicar la acción
    if (data.estado === 1) { // Le dieron Play
        if (diferenciaTiempo > 1.5) player.seekTo(data.tiempo, true);
        player.playVideo();
    } 
    else if (data.estado === 2) { // Le dieron Pausa
        player.pauseVideo();
        if (diferenciaTiempo > 1.5) player.seekTo(data.tiempo, true); // Igualar tiempo en la pausa
    } 
    else if (data.estado === 3) { // Alguien adelantó o atrasó la barra
        if (diferenciaTiempo > 1.5) player.seekTo(data.tiempo, true);
    }
});

// ------------- EL RESTO QUEDA IGUAL -------------

socket.on('videoCambiado', (url) => {
    const videoId = url.split('v=')[1]?.split('&')[0];
    if (videoId) player.loadVideoById(videoId);
});

function enviarMensaje() {
    const input = document.getElementById('inputMensaje');
    if(input.value.trim() !== "") {
        socket.emit('chatMessage', input.value);
        input.value = '';
    }
}

socket.on('chatMessage', (msg) => {
    const div = document.getElementById('mensajes');
    div.innerHTML += `<p><b>Jordy & Isa:</b> ${msg}</p>`;
});

function enviarAlServidor() {
    const url = document.getElementById('videoUrl').value;
    socket.emit('cambiarVideo', url);
}