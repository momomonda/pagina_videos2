const canvas = document.getElementById('horrorCanvas');
const ctx = canvas.getContext('2d');
const jsonInput = document.getElementById('jsonInput');
const channelHandleInput = document.getElementById('channelHandle');
const ctaInput = document.getElementById('ctaInput');
const secondsInput = document.getElementById('secondsInput');
const btnPreview = document.getElementById('btnPreview');
const btnStartBatch = document.getElementById('btnStartBatch');
const batchCounter = document.getElementById('batchCounter');
const batchPercent = document.getElementById('batchPercent');
const batchProgressBar = document.getElementById('batchProgressBar');
const recBadge = document.getElementById('recBadge');

let isBatchRunning = false;
let sharedAudioCtx = null;
let sharedDest = null;

let currentItem = {
  etiqueta: "TERROR EN 2 FRASES #1",
  titulo: "LA VOZ EN LA COCINA",
  frase1: "Escuché a mi mamá llamarme desde la cocina para cenar...",
  frase2: "Al bajar las escaleras, ella me jaló al clóset y susurró: 'No bajes, yo también lo escuché'."
};
let startTime = performance.now();

function obtenerLista() {
  try {
    const data = JSON.parse(jsonInput.value.trim());
    if (!Array.isArray(data) || data.length === 0) return null;
    return data;
  } catch (e) {
    return null;
  }
}

// Partículas de neblina roja / ceniza flotante
const embers = Array.from({ length: 42 }, () => ({
  x: Math.random() * 1920,
  y: Math.random() * 1080,
  r: 3 + Math.random() * 10,
  speedY: 0.4 + Math.random() * 1.1,
  drift: (Math.random() - 0.5) * 0.6,
  alpha: 0.08 + Math.random() * 0.2
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return;
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  const totalHeight = lines.length * lineHeight;
  let startY = y - totalHeight / 2 + lineHeight / 2;
  lines.forEach((l, idx) => {
    ctx.fillText(l, x, startY + idx * lineHeight);
  });
}

function renderLoop(now) {
  const duracionSeg = Math.max(6, Number(secondsInput.value) || 10);
  const elapsed = ((now - startTime) / 1000) % duracionSeg;

  // Fondo abismo rojo oscuro
  const grad = ctx.createRadialGradient(960, 540, 100, 960, 540, 1180);
  grad.addColorStop(0, '#1a0608');
  grad.addColorStop(0.65, '#090304');
  grad.addColorStop(1, '#020101');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1920, 1080);

  // Cenizas rojas flotando
  embers.forEach(p => {
    p.y -= p.speedY;
    p.x += p.drift;
    if (p.y < -20) p.y = 1100;
    if (p.x < -20) p.x = 1940;
    if (p.x > 1940) p.x = -20;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(239, 68, 68, ${p.alpha})`;
    ctx.fill();
  });

  // Marco doble rojo sangre
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
  ctx.lineWidth = 3;
  roundRect(ctx, 55, 55, 1810, 970, 26);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.14)';
  ctx.lineWidth = 2;
  roundRect(ctx, 74, 74, 1772, 932, 20);
  ctx.stroke();

  // Etiqueta superior izquierda
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ef4444';
  ctx.font = '800 30px sans-serif';
  ctx.fillText((currentItem.etiqueta || 'TERROR EN 2 FRASES').toUpperCase(), 125, 135);

  // Marca arriba derecha
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.6)';
  ctx.font = '700 30px sans-serif';
  ctx.fillText(channelHandleInput.value || '@RelatosOscurosTV', 1795, 135);

  // Título de la historia
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 54px sans-serif';
  ctx.fillText((currentItem.titulo || '').toUpperCase(), 960, 240);

  // Línea roja bajo el título
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(680, 295);
  ctx.lineTo(1240, 295);
  ctx.stroke();

  // Tiempos de escritura y pausa de suspenso
  const tFrase1End = duracionSeg * 0.36;
  const tFrase2Start = duracionSeg * 0.46; // Pausa de 10% para suspenso
  const tFrase2End = duracionSeg * 0.82;

  // FRASE 1 (Planteamiento en blanco frío)
  const f1 = currentItem.frase1 || '';
  const prog1 = Math.min(1, Math.max(0, (elapsed - 0.3) / (tFrase1End - 0.3)));
  const vis1 = f1.slice(0, Math.floor(f1.length * prog1));

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 46px sans-serif';
  wrapText(ctx, vis1, 960, 440, 1520, 64);

  // FRASE 2 (Remate perturbador en rojo)
  if (elapsed >= tFrase2Start) {
    const f2 = currentItem.frase2 || '';
    const prog2 = Math.min(1, (elapsed - tFrase2Start) / (tFrase2End - tFrase2Start));
    const vis2 = f2.slice(0, Math.floor(f2.length * prog2));

    ctx.fillStyle = 'rgba(239, 68, 68, 0.11)';
    roundRect(ctx, 170, 560, 1580, 225, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 46px sans-serif';
    wrapText(ctx, vis2, 960, 672, 1460, 64);
  }

  // Barra de progreso inferior
  const progresoTotal = Math.min(1, elapsed / duracionSeg);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  roundRect(ctx, 360, 865, 1200, 10, 5);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  roundRect(ctx, 360, 865, Math.max(10, 1200 * progresoTotal), 10, 5);
  ctx.fill();

  // Llamado a la acción final
  const ctaAlpha = elapsed >= tFrase2End ? 1 : 0.4;
  ctx.fillStyle = `rgba(248, 250, 252, ${ctaAlpha})`;
  ctx.font = '700 32px sans-serif';
  ctx.fillText(ctaInput.value || '¿Te atreves a dormir con la luz apagada? 👁️👇', 960, 935);

  requestAnimationFrame(renderLoop);
}
requestAnimationFrame(renderLoop);

function asegurarAudioContext() {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    sharedAudioCtx = new AudioCtx();
    sharedDest = sharedAudioCtx.createMediaStreamDestination();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
}

// Audio de suspenso: latido grave + impacto disonante en el giro final
function programarAudioTerror(duracionSeg) {
  asegurarAudioContext();
  const now = sharedAudioCtx.currentTime;

  // Latido tenso cada 0.6s
  const totalLatidos = Math.floor(duracionSeg / 0.6);
  for (let i = 0; i < totalLatidos; i++) {
    const t = now + i * 0.6;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(58, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(sharedDest);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  // Golpe grave disonante al revelar la frase 2
  const tImpacto = now + duracionSeg * 0.46;
  [55, 58.27, 110].forEach((freq) => {
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, tImpacto);
    gain.gain.setValueAtTime(0.001, tImpacto);
    gain.gain.exponentialRampToValueAtTime(0.18, tImpacto + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, tImpacto + 2.1);
    osc.connect(gain);
    gain.connect(sharedDest);
    osc.start(tImpacto);
    osc.stop(tImpacto + 2.2);
  });
}

btnPreview.addEventListener('click', () => {
  const lista = obtenerLista();
  if (!lista) return alert('Revisa el formato JSON.');
  currentItem = lista[0];
  startTime = performance.now();
});

function grabarVideoIndividual(item, duracionSeg) {
  return new Promise((resolve) => {
    currentItem = item;
    startTime = performance.now();
    programarAudioTerror(duracionSeg);

    const videoStream = canvas.captureStream(30);
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...sharedDest.stream.getAudioTracks()
    ]);

    const mimeType = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
    const extension = mimeType === 'video/mp4' ? 'mp4' : 'webm';

    const recorder = new MediaRecorder(combined, {
      mimeType: mimeType,
      videoBitsPerSecond: 5000000
    });

    const chunks = [];
    let finalizado = false;

    const terminarGrabacion = () => {
      if (finalizado) return;
      finalizado = true;
      resolve({ blob: new Blob(chunks, { type: mimeType }), extension });
    };

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = terminarGrabacion;
    recorder.onerror = terminarGrabacion;
    recorder.start(1000);

    setTimeout(() => {
      if (recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (e) { terminarGrabacion(); }
      }
    }, duracionSeg * 1000);

    setTimeout(terminarGrabacion, (duracionSeg + 1.5) * 1000);
  });
}

btnStartBatch.addEventListener('click', async () => {
  if (isBatchRunning) return;
  const lista = obtenerLista();
  if (!lista) return alert('Error en el JSON. Verifica comas y comillas.');

  asegurarAudioContext();

  isBatchRunning = true;
  btnStartBatch.disabled = true;
  btnPreview.disabled = true;
  recBadge.classList.remove('hidden');

  const duracionSeg = Math.max(6, Number(secondsInput.value) || 10);
  const zip = new JSZip();

  for (let i = 0; i < lista.length; i++) {
    const porcentaje = Math.round((i / lista.length) * 100);
    batchCounter.textContent = `Grabando ${i + 1} de ${lista.length}...`;
    batchPercent.textContent = `${porcentaje}%`;
    batchProgressBar.style.width = `${porcentaje}%`;

    const { blob, extension } = await grabarVideoIndividual(lista[i], duracionSeg);
    const nombreLimpio = (lista[i].titulo || `Terror_${i + 1}`).replace(/[^a-zA-Z0-9]/g, '_');
    zip.file(`Terror_${i + 1}_${nombreLimpio}.${extension}`, blob);

    await new Promise(r => setTimeout(r, 250));
  }

  batchCounter.textContent = 'Empaquetando ZIP...';
  batchPercent.textContent = '99%';
  batchProgressBar.style.width = '99%';

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Lote_Terror_${lista.length}_Videos.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  batchCounter.textContent = `¡Listo! ZIP con ${lista.length} videos descargado`;
  batchPercent.textContent = '100%';
  batchProgressBar.style.width = '100%';
  isBatchRunning = false;
  btnStartBatch.disabled = false;
  btnPreview.disabled = false;
  recBadge.classList.add('hidden');
});
