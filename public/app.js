const socket = io();
const datosCuerpos = {
    cme: {
        nombreCorto: 'CME',
        colorBanner: '#c8102e',
        colorBarra: '#102542',
        red: 'RESCAT · CME',
        canales: [
            { codigo: '99', carpeta: 'GENERAL', nombre: 'ESPERANDO ASIG.' },
            { codigo: '0', carpeta: 'COORDINACIÓN', nombre: 'COMTAL-0' },
            { codigo: '5', carpeta: 'COORDINACIÓN', nombre: 'COMTAL-5' },
            { codigo: '100', carpeta: '【 USC 】', nombre: 'GAUDI-100' },
            { codigo: '110', carpeta: '【 USC 】', nombre: 'GAUDI-110' },
            { codigo: '120', carpeta: '【 USC 】', nombre: 'GAUDI-120' },
            { codigo: '130', carpeta: '【 USC 】', nombre: 'GAUDI-130' },
            { codigo: '140', carpeta: '【 USC 】', nombre: 'GAUDI-140' },
            { codigo: '150', carpeta: '【 USC 】', nombre: 'GAUDI-150' },
            { codigo: '210', carpeta: '【 GRM 】', nombre: 'GUILLES-10' },
            { codigo: '220', carpeta: '【 GRM 】', nombre: 'GUILLES-20' },
            { codigo: '310', carpeta: '【 GDU 】', nombre: 'FURA-10' },
            { codigo: '410', carpeta: '【 BRIMO 】', nombre: 'DRAGÓN-10' },
            { codigo: '420', carpeta: '【 BRIMO 】', nombre: 'DRAGÓN-20' },
            { codigo: '51', carpeta: '【 GEI 】', nombre: 'ULI-1' }
        ]
    },
    gub: {
        nombreCorto: 'GUB',
        colorBanner: '#0055a5',
        colorBarra: '#0a2240',
        red: 'RESCAT · GUB',
        canales: [
            { codigo: '99', carpeta: 'GENERAL', nombre: 'ESPERANDO ASIG.' },
            { codigo: '0', carpeta: 'CENTRAL', nombre: 'SALA-0' },
            { codigo: '10', carpeta: '【 DISTRITO 】', nombre: 'LINCE-10' },
            { codigo: '20', carpeta: '【 DISTRITO 】', nombre: 'LINCE-20' },
            { codigo: '30', carpeta: '【 DISTRITO 】', nombre: 'LINCE-30' },
            { codigo: '40', carpeta: '【 TRÁFICO 】', nombre: 'HALCÓN-10' },
            { codigo: '50', carpeta: '【 UREP 】', nombre: 'APOLO-10' }
        ]
    },
    bmb: {
        nombreCorto: 'BMB',
        colorBanner: '#b91c1c',
        colorBarra: '#7f1d1d',
        red: 'RESCAT · BOMBERS',
        canales: [
            { codigo: '99', carpeta: 'PARQUE', nombre: 'EN PARQUE' },
            { codigo: '0', carpeta: 'CONTROL', nombre: 'CECAT-0' },
            { codigo: '10', carpeta: '【 BUP / BRP 】', nombre: 'BOMBA-10' },
            { codigo: '20', carpeta: '【 BUP / BRP 】', nombre: 'BOMBA-20' },
            { codigo: '30', carpeta: '【 AEA 】', nombre: 'ESCALA-10' },
            { codigo: '40', carpeta: '【 GRAE 】', nombre: 'RESCATE-10' },
            { codigo: '50', carpeta: '【 MANDO 】', nombre: 'DELTA-0' }
        ]
    },
    sem: {
        nombreCorto: 'SEM',
        colorBanner: '#ca8a04',
        colorBarra: '#14532d',
        red: 'RESCAT · SEM',
        canales: [
            { codigo: '99', carpeta: 'BASE', nombre: 'DISPONIBLE' },
            { codigo: '0', carpeta: 'COORDINACIÓN', nombre: 'CECOS-0' },
            { codigo: '10', carpeta: '【 SVA / UVI 】', nombre: 'ALFA-10' },
            { codigo: '20', carpeta: '【 SVA / UVI 】', nombre: 'ALFA-20' },
            { codigo: '30', carpeta: '【 SVB 】', nombre: 'BRAVO-10' },
            { codigo: '40', carpeta: '【 SVB 】', nombre: 'BRAVO-20' },
            { codigo: '50', carpeta: '【 VIR / HELI 】', nombre: 'MEDICAL-1' }
        ]
    }
};
let cuerpoSeleccionado = 'cme';
let canales = datosCuerpos.cme.canales;
let canalActual = 0;
let indiceSeleccionLista = 0;
let grabando = false;
let modoMalla = false;
let mediaRecorder;
let fragmentosAudio = [];
let audioCtx;
let numeroMarcado = '';
let menuAbierto = false;
const sonidoOn = new Audio('on.wav');
const sonidoOff = new Audio('off.wav');
const btnPTT = document.getElementById('btn-ptt');
const btnMalla = document.getElementById('btn-malla');
const vistaPrincipal = document.getElementById('vista-principal');
const vistaGrupos = document.getElementById('vista-grupos');
const contenedorLista = document.getElementById('contenedor-lista');
const led = document.getElementById('led');
const estadoTxt = document.getElementById('estado');
const canalTxt = document.getElementById('nombre-canal');
const carpetaTxt = document.getElementById('carpeta-canal');
function pitidoTecla(freq = 1100, dur = 0.06) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
}
function crearCurvaSaturacion(cantidad) {
    const n = 44100;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; ++i) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + cantidad) * x * 20 * (Math.PI / 180)) / (Math.PI + cantidad * Math.abs(x));
    }
    return curve;
}
function aplicarCadenaWalkie(ctx, fuente, salida) {
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 600;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2300;
    const picoMedio = ctx.createBiquadFilter();
    picoMedio.type = 'peaking';
    picoMedio.frequency.value = 1600;
    picoMedio.Q.value = 2.5;
    picoMedio.gain.value = 10;
    const distorsion = ctx.createWaveShaper();
    distorsion.curve = crearCurvaSaturacion(35);
    const compresor = ctx.createDynamicsCompressor();
    compresor.threshold.value = -32;
    compresor.knee.value = 8;
    compresor.ratio.value = 18;
    const ganancia = ctx.createGain();
    ganancia.gain.value = 1.5;
    // Ruido de estatica de fondo
    const bufferRuido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const datosRuido = bufferRuido.getChannelData(0);
    for (let i = 0; i < datosRuido.length; i++) {
        datosRuido[i] = (Math.random() * 2 - 1) * 0.012;
    }
    const ruido = ctx.createBufferSource();
    ruido.buffer = bufferRuido;
    ruido.loop = true;
    ruido.start();
    fuente.connect(highpass);
    ruido.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(picoMedio);
    picoMedio.connect(distorsion);
    distorsion.connect(compresor);
    compresor.connect(ganancia);
    ganancia.connect(salida);
    return ruido;
}
window.elegirCuerpo = function(cuerpo) {
    cuerpoSeleccionado = cuerpo;
    const cfg = datosCuerpos[cuerpo];
    canales = cfg.canales;
    canalActual = 0;
    document.getElementById('banner-canal').style.background = cfg.colorBanner;
    document.getElementById('barra-inferior').style.background = cfg.colorBarra;
    document.getElementById('titulo-lista').style.background = cfg.colorBanner;
    document.getElementById('barra-red').innerText = `${cfg.red} · 🔋 📶`;
    document.getElementById('selector-cuerpo').classList.add('oculto');
    document.getElementById('radio-principal').classList.remove('oculto');
    actualizarCanal();
};
document.getElementById('btn-cambiar-cuerpo').onclick = () => {
    document.getElementById('radio-principal').classList.add('oculto');
    document.getElementById('selector-cuerpo').classList.remove('oculto');
    pitidoTecla(800, 0.08);
};
function actualizarReloj() {
    const ahora = new Date();
    const dias = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'];
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    document.getElementById('hora-lcd').innerText =
        ahora.getHours().toString().padStart(2, '0') + ':' +
        ahora.getMinutes().toString().padStart(2, '0');
    document.getElementById('fecha-lcd').innerText =
        `${dias[ahora.getDay()]}, ${ahora.getDate()} ${meses[ahora.getMonth()]}`;
}
actualizarReloj();
setInterval(actualizarReloj, 5000);
function renderizarListaGrupos() {
    contenedorLista.innerHTML = '';
    let ultimaCarpeta = '';
    canales.forEach((canal, index) => {
        if (canal.carpeta !== ultimaCarpeta) {
            ultimaCarpeta = canal.carpeta;
            const cabecera = document.createElement('div');
            cabecera.className = 'grupo-cabecera';
            cabecera.innerText = canal.carpeta;
            contenedorLista.appendChild(cabecera);
        }
        const item = document.createElement('div');
        item.className = 'grupo-item' + (index === indiceSeleccionLista ? ' activo' : '');
        item.id = `item-lista-${index}`;
        if (index === indiceSeleccionLista) {
            item.style.background = datosCuerpos[cuerpoSeleccionado].colorBanner;
        }
        item.innerHTML = `<span>${canal.nombre}</span><small>#${canal.codigo}</small>`;
        contenedorLista.appendChild(item);
    });
    const elementoActivo = document.getElementById(`item-lista-${indiceSeleccionLista}`);
    if (elementoActivo) {
        elementoActivo.scrollIntoView({ block: 'center' });
    }
}
function abrirMenuGrupos() {
    menuAbierto = true;
    indiceSeleccionLista = canalActual;
    renderizarListaGrupos();
    vistaPrincipal.classList.add('oculto');
    vistaGrupos.classList.remove('oculto');
    pitidoTecla(1150, 0.06);
}
function cerrarMenuGrupos() {
    menuAbierto = false;
    vistaGrupos.classList.add('oculto');
    vistaPrincipal.classList.remove('oculto');
}
function toggleMenuGrupos() {
    if (menuAbierto) {
        cerrarMenuGrupos();
        pitidoTecla(850, 0.06);
    } else {
        abrirMenuGrupos();
    }
}
function moverSeleccionLista(direccion) {
    if (!menuAbierto) {
        abrirMenuGrupos();
        return;
    }
    indiceSeleccionLista = (indiceSeleccionLista + direccion + canales.length) % canales.length;
    pitidoTecla(1050, 0.04);
    renderizarListaGrupos();
}
document.getElementById('btn-groups').onclick = toggleMenuGrupos;
document.getElementById('txt-groups').onclick = toggleMenuGrupos;
document.getElementById('btn-flecha-arriba').onclick = () => moverSeleccionLista(-1);
document.getElementById('btn-flecha-abajo').onclick = () => moverSeleccionLista(1);
function actualizarCanal() {
    numeroMarcado = '';
    const c = canales[canalActual];
    carpetaTxt.innerText = `${c.carpeta} (#${c.codigo})`;
    canalTxt.innerText = c.nombre;
    estadoTxt.innerText = 'EN ESPERA';
    estadoTxt.style.color = '#0f172a';
    socket.emit('unirse-canal', `${cuerpoSeleccionado}-${c.nombre}`);
    pitidoTecla(900, 0.08);
}
function siguienteCanal() {
    if (menuAbierto) { moverSeleccionLista(1); return; }
    canalActual = (canalActual + 1) % canales.length;
    actualizarCanal();
}
function anteriorCanal() {
    if (menuAbierto) { moverSeleccionLista(-1); return; }
    canalActual = (canalActual - 1 + canales.length) % canales.length;
    actualizarCanal();
}
document.getElementById('btn-canal').onclick = siguienteCanal;
document.getElementById('txt-sig').onclick = siguienteCanal;
document.getElementById('btn-canal-ant').onclick = anteriorCanal;
document.getElementById('txt-ant').onclick = anteriorCanal;
function escribirDigito(digito) {
    if (menuAbierto) cerrarMenuGrupos();
    if (numeroMarcado.length >= 4) return;
    numeroMarcado += digito;
    pitidoTecla(1200, 0.05);
    carpetaTxt.innerText = 'MARCANDO GRUPO...';
    canalTxt.innerText = `GSSI: ${numeroMarcado}`;
    estadoTxt.innerText = 'PULSA VERDE (OK)';
}
function confirmarMarcacion() {
    if (menuAbierto) {
        canalActual = indiceSeleccionLista;
        cerrarMenuGrupos();
        actualizarCanal();
        return;
    }
    if (!numeroMarcado) return;
    const indiceEncontrado = canales.findIndex(c => c.codigo === numeroMarcado);
    if (indiceEncontrado !== -1) {
        canalActual = indiceEncontrado;
        actualizarCanal();
    } else {
        pitidoTecla(400, 0.2);
        estadoTxt.innerText = 'GRUPO NO EXISTE';
        estadoTxt.style.color = '#cc0000';
        setTimeout(() => actualizarCanal(), 1200);
    }
}
function borrarMarcacion() {
    if (menuAbierto) {
        cerrarMenuGrupos();
        pitidoTecla(700, 0.06);
        return;
    }
    if (!numeroMarcado) return;
    pitidoTecla(700, 0.06);
    actualizarCanal();
}
document.querySelectorAll('.num-key').forEach(boton => {
    boton.onclick = () => escribirDigito(boton.getAttribute('data-num'));
});
document.getElementById('key-ok').onclick = confirmarMarcacion;
document.getElementById('key-clear').onclick = borrarMarcacion;
navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(stream);
    const destino = audioCtx.createMediaStreamDestination();
    aplicarCadenaWalkie(audioCtx, source, destino);
    mediaRecorder = new MediaRecorder(destino.stream);
    mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) fragmentosAudio.push(e.data);
    };
    mediaRecorder.onstop = () => {
        const blobCompleto = new Blob(fragmentosAudio, { type: mediaRecorder.mimeType });
        fragmentosAudio = [];
        const evento = modoMalla ? 'audio-malla' : 'audio-radio';
        const prefijo = datosCuerpos[cuerpoSeleccionado].nombreCorto;
        socket.emit(evento, {
            canal: `${cuerpoSeleccionado}-${canales[canalActual].nombre}`,
            etiqueta: `${prefijo} · ${canales[canalActual].nombre}`,
            audio: blobCompleto,
            tipo: mediaRecorder.mimeType
        });
    };
    const iniciarTransmision = (esGlobal) => {
        if (grabando) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();
        if (menuAbierto) cerrarMenuGrupos();
        grabando = true;
        modoMalla = esGlobal;
        fragmentosAudio = [];
        sonidoOn.currentTime = 0;
        sonidoOn.play().catch(() => {});
        led.className = 'led-sc20 transmitiendo';
        estadoTxt.innerText = esGlobal ? '⚠️ MALLA GENERAL' : 'TRANSMITIENDO...';
        estadoTxt.style.color = esGlobal ? '#cc0000' : '#0f172a';
        mediaRecorder.start();
    };
    const detenerTransmision = () => {
        if (!grabando) return;
        grabando = false;
        mediaRecorder.stop();
        sonidoOff.currentTime = 0;
        sonidoOff.play().catch(() => {});
        led.className = 'led-sc20';
        estadoTxt.innerText = 'EN ESPERA';
        estadoTxt.style.color = '#0f172a';
    };
    btnPTT.onmousedown = () => iniciarTransmision(false);
    btnPTT.onmouseup = detenerTransmision;
    btnPTT.onmouseleave = detenerTransmision;
    btnPTT.ontouchstart = (e) => { e.preventDefault(); iniciarTransmision(false); };
    btnPTT.ontouchend = (e) => { e.preventDefault(); detenerTransmision(); };
    btnMalla.onmousedown = () => iniciarTransmision(true);
    btnMalla.onmouseup = detenerTransmision;
    btnMalla.onmouseleave = detenerTransmision;
    btnMalla.ontouchstart = (e) => { e.preventDefault(); iniciarTransmision(true); };
    btnMalla.ontouchend = (e) => { e.preventDefault(); detenerTransmision(); };
}).catch(() => {
    estadoTxt.innerText = 'SIN MICRÓFONO';
    estadoTxt.style.color = '#cc0000';
});
socket.on('audio-radio', (datos) => {
    if (menuAbierto) cerrarMenuGrupos();
    led.className = 'led-sc20 recibiendo';
    estadoTxt.innerText = datos.esGlobal ? `⚠️ ${datos.etiqueta || datos.origen}` : 'RECIBIENDO...';
    estadoTxt.style.color = datos.esGlobal ? '#cc0000' : '#0f172a';
    sonidoOn.currentTime = 0;
    sonidoOn.play().catch(() => {});
    const blob = new Blob([datos.audio], { type: datos.tipo || 'audio/webm' });
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.volume = 1.0;
    audio.play().catch(() => {
        estadoTxt.innerText = 'HAZ CLIC EN LA RADIO';
    });
    audio.onended = () => {
        sonidoOff.currentTime = 0;
        sonidoOff.play().catch(() => {});
        led.className = 'led-sc20';
        estadoTxt.innerText = 'EN ESPERA';
        estadoTxt.style.color = '#0f172a';
        URL.revokeObjectURL(url);
    };
});
