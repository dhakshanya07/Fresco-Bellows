const canvas = document.querySelector("#drawing-canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const colorInput = document.querySelector("#brush-color");
const sizeInput = document.querySelector("#brush-size");
const sizeValue = document.querySelector("#brush-size-value");
const clearButton = document.querySelector("#clear-canvas");

let isDrawing = false;
let previousPoint = null;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const previousImage = canvas.width && canvas.height
    ? context.getImageData(0, 0, canvas.width, canvas.height)
    : null;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.lineCap = "round";
  context.lineJoin = "round";

  if (previousImage) {
    const temporaryCanvas = document.createElement("canvas");
    temporaryCanvas.width = previousImage.width;
    temporaryCanvas.height = previousImage.height;
    temporaryCanvas.getContext("2d").putImageData(previousImage, 0, 0);
    context.drawImage(
      temporaryCanvas,
      0,
      0,
      previousImage.width,
      previousImage.height,
      0,
      0,
      bounds.width,
      bounds.height,
    );
  }
}

function getPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

function startDrawing(event) {
  isDrawing = true;
  previousPoint = getPoint(event);
  canvas.setPointerCapture(event.pointerId);
}

function draw(event) {
  if (!isDrawing) return;

  const point = getPoint(event);
  context.beginPath();
  context.moveTo(previousPoint.x, previousPoint.y);
  context.lineTo(point.x, point.y);
  context.strokeStyle = colorInput.value;
  context.lineWidth = Number(sizeInput.value);
  context.stroke();
  previousPoint = point;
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
  context.clearRect(0, 0, canvas.width, canvas.height);
});
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
