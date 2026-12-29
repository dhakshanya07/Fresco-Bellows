const canvas = document.querySelector("#drawing-canvas");
const context = canvas.getContext("2d");
const colorInput = document.querySelector("#brush-color");
const sizeInput = document.querySelector("#brush-size");
const sizeValue = document.querySelector("#brush-size-value");
const clearButton = document.querySelector("#clear-canvas");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const MAX_PIXEL_RATIO = 2;
const drawingLayer = document.createElement("canvas");
drawingLayer.width = GAME_WIDTH;
drawingLayer.height = GAME_HEIGHT;
const drawingContext = drawingLayer.getContext("2d");
const gameState = { elapsedTime: 0 };

let isDrawing = false;
let previousPoint = null;
let lastFrameTime = 0;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const backingWidth = Math.round(GAME_WIDTH * pixelRatio);
  const backingHeight = Math.round(GAME_HEIGHT * pixelRatio);

  if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
    canvas.width = backingWidth;
    canvas.height = backingHeight;
  }
}

function getGamePoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * GAME_WIDTH,
    y: ((event.clientY - bounds.top) / bounds.height) * GAME_HEIGHT,
  };
}

function startDrawing(event) {
  isDrawing = true;
  previousPoint = getGamePoint(event);
  canvas.setPointerCapture(event.pointerId);
}

function draw(event) {
  if (!isDrawing) return;

  const point = getGamePoint(event);
  drawingContext.beginPath();
  drawingContext.moveTo(previousPoint.x, previousPoint.y);
  drawingContext.lineTo(point.x, point.y);
  drawingContext.strokeStyle = colorInput.value;
  drawingContext.lineWidth = Number(sizeInput.value) * (GAME_WIDTH / canvas.clientWidth);
  drawingContext.lineCap = "round";
  drawingContext.lineJoin = "round";
  drawingContext.stroke();
  previousPoint = point;
}

function updateGame(deltaTime) {
  gameState.elapsedTime += deltaTime;
}

function renderGame() {
  context.setTransform(
    canvas.width / GAME_WIDTH,
    0,
    0,
    canvas.height / GAME_HEIGHT,
    0,
    0,
  );
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.drawImage(drawingLayer, 0, 0);
}

function gameLoop(timestamp) {
  const deltaTime = lastFrameTime
    ? Math.min((timestamp - lastFrameTime) / 1000, 0.1)
    : 0;
  lastFrameTime = timestamp;

  updateGame(deltaTime);
  renderGame();
  window.requestAnimationFrame(gameLoop);
}

function stopDrawing() {
  isDrawing = false;
  previousPoint = null;
}

sizeInput.addEventListener("input", () => {
  sizeValue.value = sizeInput.value;
  sizeValue.textContent = sizeInput.value;
});

canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
clearButton.addEventListener("click", () => {
  drawingContext.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
});
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
window.requestAnimationFrame(gameLoop);
