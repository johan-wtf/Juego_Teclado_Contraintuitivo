let fraseObjetivo = "";
let miTexto = "";
let frases = [
  "ACCESO DENEGADO",
  "SISTEMA CORRUPTO",
  "ERROR DE PROTOCOLO",
  "IDENTIDAD DESCONOCIDA",
  "DATOS INVALIDOS",
  "FALLO CRITICO",
  "CONEXIÓN INTERRUMPIDA",
  "NUCLEO SOBRECALENTADO",
  "MEMORIA INSUFICIENTE",
  "INTRUSO DETECTADO",
  "ESTRUCTURA DAÑADA",
  "PROTOCOLO DE EMERGENCIA",
];
let tecladoInvertido = {};
let inputX, inputY, targetX, targetY;
let tiempoRestante = 100;
let velocidadTiempo = 0.1;
let errorColor = 0;
let juegoIniciado = false;
let vidas = 3;
let juegoTerminado = false;
let juegoGanado = false;

let modoAbortar = false;
let textoCancelar = "";
let pausado = false;

let frasesLogradas = 0;
let metaFrases = 3;

let osc;
let ruido;
let musicaFondo;

function preload() {
  musicaFondo = loadSound("musica.mp3");
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  osc = new p5.Oscillator("square");
  osc.amp(0);
  osc.start();

  ruido = new p5.Noise("white");
  ruido.amp(0);
  ruido.start();

  let abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ";
  let loco = "ZYXWVUTSRQPONMLKJIHGFEDCBA ";
  for (let i = 0; i < abc.length; i++) {
    tecladoInvertido[abc[i]] = loco[i];
  }
  prepararSiguienteFrase();
}

function sonar(frecuencia, duracion) {
  osc.freq(frecuencia);
  osc.amp(0.2, 0.05);
  setTimeout(() => {
    osc.amp(0, 0.1);
  }, duracion * 1000);
}

function sonarExplosion() {
  ruido.amp(0.8, 0.01);
  ruido.amp(0, 1.5);
}

function sonarVictoria() {
  sonar(800, 0.1);
  setTimeout(() => {
    sonar(1200, 0.4);
  }, 150);
}

function draw() {
  if (juegoGanado) {
    if (musicaFondo.isPlaying()) musicaFondo.stop();
    pantallaVictoria();
    return;
  }

  if (juegoTerminado) {
    if (musicaFondo.isPlaying()) musicaFondo.stop();
    pantallaFinal();
    return;
  }

  if (!juegoIniciado) {
    if (musicaFondo.isPlaying()) musicaFondo.stop();
    pantallaInicio();
    return;
  }

  gestionarMusica();

  if (errorColor > 0) {
    background(errorColor, 0, 0);
    errorColor -= 10;
  } else {
    background(5, 10, 15);
  }

  dibujarInterfazDecorativa();
  actualizarLogicaJuego();

  drawTimeBar();
  drawVidas();
  drawBotonMenu();
  drawProgreso();

  if (pausado) {
    dibujarPantallaPausa();
    return;
  }

  dibujarTextosPrincipales();

  if (modoAbortar) {
    dibujarPantallaAbortar();
    return;
  }

  dibujarCajaInput();
}

function gestionarMusica() {
  if (musicaFondo) {
    musicaFondo.setVolume(0.2);
    if (pausado || modoAbortar) {
      if (musicaFondo.isPlaying()) musicaFondo.pause();
    } else {
      if (!musicaFondo.isPlaying()) musicaFondo.loop();
    }
  }
}

function actualizarLogicaJuego() {
  if (!modoAbortar && !pausado) {
    tiempoRestante -= velocidadTiempo;
    if (tiempoRestante <= 0) {
      perderVida("TIEMPO AGOTADO");
    }

    if (tiempoRestante < 30 && frameCount % 30 === 0) {
      sonar(800, 0.05);
    }

    inputX = lerp(inputX, targetX, 0.1);
    inputY = lerp(inputY, targetY, 0.1);
  }
}

function dibujarTextosPrincipales() {
  textAlign(CENTER, CENTER);
  fill(0, 255, 150, 150);
  textSize(14);
  text("ESCRIBE EL CÓDIGO ANTES DEL CIERRE:", width / 2, height / 2 - 120);
  fill(255);
  textSize(40);
  text(fraseObjetivo, width / 2, height / 2 - 80);
}

function dibujarCajaInput() {
  push();
  translate(inputX, inputY);
  rectMode(CENTER);
  noFill();
  strokeWeight(3);
  stroke(255, 0, 100);
  rect(0, 0, 420, 70, 5);
  fill(255, 0, 100, 20);
  rect(0, 0, 420, 70, 5);
  fill(255);
  noStroke();
  textSize(25);
  textAlign(CENTER, CENTER);
  text(miTexto + (frameCount % 15 < 7 ? "_" : ""), 0, 0);
  pop();
}

function drawProgreso() {
  textAlign(RIGHT);
  textSize(18);
  fill(0, 255, 150);
  text(
    "NODOS DECODIFICADOS: " + frasesLogradas + "/" + metaFrases,
    width - 50,
    height - 40
  );
}

function keyPressed() {
  if (!juegoIniciado || juegoTerminado || juegoGanado) return;
  let letra = key.toUpperCase();

  if (keyCode === ESCAPE && !modoAbortar) {
    pausado = !pausado;
    sonar(400, 0.1);
    return;
  }

  if (pausado) return;

  if (tecladoInvertido[letra] || keyCode === BACKSPACE) {
    sonar(600, 0.03);
  }

  if (modoAbortar) {
    manejarInputAbortar(letra);
    return;
  }

  manejarInputJuego(letra);
}

function manejarInputAbortar(letra) {
  if (keyCode === TAB) {
    modoAbortar = false;
    textoCancelar = "";
    return;
  }
  if (keyCode === BACKSPACE) {
    textoCancelar = textoCancelar.slice(0, -1);
  } else if (tecladoInvertido[letra]) {
    if (textoCancelar.length < "CANCELAR".length) {
      textoCancelar += tecladoInvertido[letra];
    }
  }
  if (textoCancelar === "CANCELAR") {
    sonar(1000, 0.2);
    modoAbortar = false;
    juegoIniciado = false;
    textoCancelar = "";
    miTexto = "";
    frasesLogradas = 0;
  }
}

function manejarInputJuego(letra) {
  if (keyCode === BACKSPACE) {
    miTexto = miTexto.slice(0, -1);
  } else if (tecladoInvertido[letra]) {
    if (miTexto.length < fraseObjetivo.length) {
      miTexto += tecladoInvertido[letra];
      targetX = random(220, width - 220);
      targetY = random(height / 2 + 50, height - 120);
      velocidadTiempo += 0.003;
    }
  }

  if (miTexto.length === fraseObjetivo.length && miTexto !== "") {
    if (miTexto === fraseObjetivo) {
      frasesLogradas++;
      if (frasesLogradas >= metaFrases) {
        sonarVictoria(); // ACTIVACIÓN DEL SONIDO DE WIN
        juegoGanado = true;
      } else {
        sonar(1200, 0.2); // Sonido de acierto normal
        prepararSiguienteFrase();
      }
    } else {
      perderVida("ERROR DE VALIDACIÓN");
    }
  }
}

function mousePressed() {
  if (juegoGanado) {
    let btnX = width / 2;
    let btnY = height / 2 + 100;
    if (
      mouseX > btnX - 100 &&
      mouseX < btnX + 100 &&
      mouseY > btnY - 25 &&
      mouseY < btnY + 25
    ) {
      reiniciarSistema();
    }
    return;
  }
  if (juegoTerminado) {
    let btnX = width / 2;
    let btnY = height / 2 + 100;
    if (
      mouseX > btnX - 100 &&
      mouseX < btnX + 100 &&
      mouseY > btnY - 25 &&
      mouseY < btnY + 25
    ) {
      reiniciarSistema();
    }
    return;
  }
  if (!juegoIniciado) {
    userStartAudio();
    juegoIniciado = true;
    musicaFondo.loop();
    prepararSiguienteFrase();
    return;
  }
  verificarBotonAbortar();
}

function verificarBotonAbortar() {
  if (juegoIniciado && !modoAbortar && !pausado) {
    let btnX = 100;
    let btnY = height - 40;
    if (
      mouseX > btnX - 70 &&
      mouseX < btnX + 70 &&
      mouseY > btnY - 17 &&
      mouseY < btnY + 17
    ) {
      modoAbortar = true;
      sonar(300, 0.1);
    }
  }
}

function reiniciarSistema() {
  vidas = 3;
  frasesLogradas = 0;
  juegoTerminado = false;
  juegoGanado = false;
  juegoIniciado = false;
  sonar(500, 0.1);
}

function perderVida(msg) {
  vidas--;
  errorColor = 255;
  if (vidas <= 0) {
    juegoTerminado = true;
    if (musicaFondo.isPlaying()) musicaFondo.stop();
    sonarExplosion();
  } else {
    sonar(150, 0.4);
    prepararSiguienteFrase();
  }
}

function pantallaInicio() {
  background(5, 10, 15);
  dibujarInterfazDecorativa();
  textAlign(CENTER, CENTER);
  textFont("monospace");
  fill(255, 0, 100);
  textSize(width * 0.05);
  text("SECURITY TERMINAL", width / 2, height / 2 - 60);
  fill(255);
  textSize(18);
  text(
    "ADVERTENCIA: EL SISTEMA ESTÁ ACTUALMENTE DESBLOQUEADO.",
    width / 2,
    height / 2
  );
  if (frameCount % 60 < 30) {
    fill(0, 255, 150);
    textSize(22);
    text(
      "> HAZ CLICK AQUÍ PARA BLOQUEAR EL ACCESO <",
      width / 2,
      height / 2 + 80
    );
  }
}

function pantallaFinal() {
  background(30, 0, 0);
  for (let i = 0; i < height; i += 20) {
    stroke(255, 0, 0, random(15, 40));
    line(0, i + random(-10, 10), width, i);
  }
  textAlign(CENTER, CENTER);
  fill(255, 0, 0);
  textSize(width * 0.06);
  text("SISTEMA NO BLOQUEADO", width / 2, height / 2 - 50);
  fill(255, 100);
  textSize(20);
  text("ACCESO DENEGADO", width / 2, height / 2 + 10);
  let btnX = width / 2;
  let btnY = height / 2 + 100;
  fill(255, 0, 0);
  noStroke();
  rectMode(CENTER);
  rect(btnX, btnY, 200, 50, 5);
  fill(255);
  textSize(22);
  text("REINTENTAR", btnX, btnY);
}

function pantallaVictoria() {
  background(0, 30, 10);
  dibujarInterfazDecorativa();

  for (let i = 0; i < 20; i++) {
    fill(0, 255, 100, random(100));
    textSize(random(10, 20));
    text(char(random(33, 126)), random(width), random(height));
  }

  textAlign(CENTER, CENTER);
  fill(0, 255, 150);
  textSize(width * 0.06);
  text("ACCESO CONCEDIDO", width / 2, height / 2 - 50);

  fill(255);
  textSize(20);
  text("SISTEMA ASEGURADO. AMENAZA ELIMINADA.", width / 2, height / 2 + 10);

  let btnX = width / 2;
  let btnY = height / 2 + 100;
  fill(0, 255, 150);
  noStroke();
  rectMode(CENTER);
  rect(btnX, btnY, 200, 50, 5);
  fill(0);
  textSize(22);
  text("CONTINUAR", btnX, btnY);
}

function dibujarPantallaPausa() {
  fill(0, 0, 0, 150);
  rectMode(CORNER);
  rect(0, 0, width, height);
  fill(0, 150, 255);
  textAlign(CENTER, CENTER);
  textSize(50);
  text("SISTEMA EN PAUSA", width / 2, height / 2);
  textSize(20);
  fill(255);
  text("PRESIONA ESC PARA REANUDAR", width / 2, height / 2 + 60);
}

function dibujarPantallaAbortar() {
  fill(0, 0, 0, 220);
  rectMode(CORNER);
  rect(0, 0, width, height);
  fill(255, 255, 0);
  textSize(25);
  textAlign(CENTER, CENTER);
  text("SISTEMA DE ABORTO: ESCRIBE 'CANCELAR'", width / 2, height / 2 - 40);
  fill(255);
  textSize(35);
  text(textoCancelar + "_", width / 2, height / 2 + 20);
  textSize(14);
  text("(Presiona TAB para volver al juego)", width / 2, height / 2 + 80);
}

function drawTimeBar() {
  let barraW = map(tiempoRestante, 0, 100, 0, width - 100);
  let r = map(tiempoRestante, 100, 0, 0, 255);
  let g = map(tiempoRestante, 100, 0, 255, 0);
  let shakeX = tiempoRestante < 30 && !pausado ? random(-7, 7) : 0;
  push();
  translate(shakeX, 0);
  noFill();
  stroke(50);
  rectMode(CORNER);
  rect(50, 20, width - 100, 15);
  fill(r, g, 0);
  noStroke();
  rect(50, 20, barraW, 15);
  pop();
}

function drawVidas() {
  textAlign(LEFT);
  textSize(20);
  fill(255, 0, 100);
  text("VIDAS: " + "❤".repeat(vidas), 50, 60);
}

function drawBotonMenu() {
  let btnX = 100;
  let btnY = height - 40;
  push();
  rectMode(CENTER);
  noFill();
  stroke(255, 255, 0);
  rect(btnX, btnY, 140, 35, 5);
  fill(255, 255, 0);
  noStroke();
  textSize(12);
  textAlign(CENTER, CENTER);
  text("ABORTAR SISTEMA", btnX, btnY);
  pop();
}

function prepararSiguienteFrase() {
  miTexto = "";
  let nuevaFrase;
  do {
    nuevaFrase = random(frases);
  } while (nuevaFrase === fraseObjetivo);
  fraseObjetivo = nuevaFrase;
  tiempoRestante = 100;
  velocidadTiempo = 0.1 + frasesLogradas * 0.02;
  inputX = width / 2;
  inputY = height / 2 + 100;
  targetX = width / 2;
  targetY = height / 2 + 100;
  pausado = false;
}

function dibujarInterfazDecorativa() {
  stroke(0, 255, 100, 15);
  for (let i = 0; i < width; i += 100) line(i, 0, i, height);
  for (let i = 0; i < height; i += 100) line(0, i, width, i);
  let scanY = (frameCount * 2) % height;
  stroke(0, 255, 100, 40);
  line(0, scanY, width, scanY);
}
