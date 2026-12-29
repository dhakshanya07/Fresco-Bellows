const canvas = document.querySelector("#drawing-canvas");
const context = canvas.getContext("2d");
const colorInput = document.querySelector("#brush-color");
const sizeInput = document.querySelector("#brush-size");
const sizeValue = document.querySelector("#brush-size-value");
const clearButton = document.querySelector("#clear-canvas");
const bellowsControl = document.querySelector("#bellows-control");
const bellowsStatus = document.querySelector("#bellows-status");
const pauseButton = document.querySelector("#pause-game");
const restartButton = document.querySelector("#restart-game");
const resumeButton = document.querySelector("#resume-game");
const pauseRestartButton = document.querySelector("#pause-restart-game");
const gameApp = document.querySelector("#game-app");
const startScreen = document.querySelector("#start-screen");
const pauseScreen = document.querySelector("#pause-screen");
const playButton = document.querySelector("#play-button");
const levelValue = document.querySelector("#level-value");
const scoreValue = document.querySelector("#score-value");
const timerValue = document.querySelector("#timer-value");
const plasterValue = document.querySelector("#plaster-value");
const plasterPressureValue = document.querySelector("#plaster-pressure-value");
const nodePuzzleProgress = document.querySelector("#node-puzzle-progress");
const selectedNodeValue = document.querySelector("#selected-node-value");
const guidedPracticeMessage = document.querySelector("#guided-practice-message");
const guidedPracticeTitle = document.querySelector("#guided-practice-title");
const temperatureHoldValue = document.querySelector("#temperature-hold-value");
const plasterSupplyValue = document.querySelector("#plaster-supply-value");
const soundToggle = document.querySelector("#sound-toggle");
const gameFeedback = document.querySelector("#game-feedback");
const gameOverScreen = document.querySelector("#game-over-screen");
const gameOverMessage = document.querySelector("#game-over-message");
const gameOverRestartButton = document.querySelector("#game-over-restart");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const MAX_PIXEL_RATIO = 2;
const GUIDED_PRESSURE_TARGET = 25;
const LEVEL_TWO_DURATION = 60;
const TEMPERATURE_HOLD_DURATION = 10;
const PLASTER_USE_RATE = 0.002;
const OVERHEAT_TEMPERATURE = 650;
const OVERHEAT_DURATION = 3;
const COOLING_FAILURE_TEMPERATURE = 80;
const COOLING_FAILURE_DURATION = 10;
const hearthSystem = {
  hearths: [
    { id: "west", label: "Hearth I", x: 340, startingTemperature: 360, temperature: 360 },
    { id: "center", label: "Hearth II", x: 480, startingTemperature: 305, temperature: 305 },
    { id: "east", label: "Hearth III", x: 620, startingTemperature: 245, temperature: 245 },
  ],
  links: [
    ["west", "center"],
    ["center", "east"],
  ],
  ambientTemperature: 20,
  coolingRate: 0.012,
  maxTemperature: 700,
};
const hearthEmbers = hearthSystem.hearths.flatMap((hearth, hearthIndex) =>
  Array.from({ length: 10 }, (_, particleIndex) => ({
    hearthId: hearth.id,
    offsetX: ((particleIndex * 13 + hearthIndex * 7) % 17) - 8,
    phase: (particleIndex * 0.113 + hearthIndex * 0.19) % 1,
    speed: 0.18 + (particleIndex % 4) * 0.045,
    size: 1 + (particleIndex % 3) * 0.45,
  })),
);
const chargedNodePuzzle = {
  rails: [
    { id: "left-upper-inner", segmentId: "left-upper", x: 250, y: 216 },
    { id: "left-upper-outer", segmentId: "left-upper", x: 322, y: 216 },
    { id: "left-middle-inner", segmentId: "left-middle", x: 250, y: 288 },
    { id: "left-middle-outer", segmentId: "left-middle", x: 322, y: 288 },
    { id: "left-lower-inner", segmentId: "left-lower", x: 250, y: 360 },
    { id: "left-lower-outer", segmentId: "left-lower", x: 322, y: 360 },
    { id: "right-upper-inner", segmentId: "right-upper", x: 638, y: 216 },
    { id: "right-upper-outer", segmentId: "right-upper", x: 710, y: 216 },
    { id: "right-middle-inner", segmentId: "right-middle", x: 638, y: 288 },
    { id: "right-middle-outer", segmentId: "right-middle", x: 710, y: 288 },
    { id: "right-lower-inner", segmentId: "right-lower", x: 638, y: 360 },
    { id: "right-lower-outer", segmentId: "right-lower", x: 710, y: 360 },
    { id: "bridge-west", segmentId: "cross-bridge", x: 322, y: 424 },
    { id: "bridge-west-middle", segmentId: "cross-bridge", x: 394, y: 424 },
    { id: "bridge-center", segmentId: "cross-bridge", x: 480, y: 424 },
    { id: "bridge-east-middle", segmentId: "cross-bridge", x: 566, y: 424 },
    { id: "bridge-east", segmentId: "cross-bridge", x: 638, y: 424 },
  ],
  connections: [
    ["left-upper-inner", "left-upper-outer"],
    ["left-middle-inner", "left-middle-outer"],
    ["left-lower-inner", "left-lower-outer"],
    ["left-upper-inner", "left-middle-inner"],
    ["left-middle-inner", "left-lower-inner"],
    ["left-upper-outer", "left-middle-outer"],
    ["left-middle-outer", "left-lower-outer"],
    ["right-upper-inner", "right-upper-outer"],
    ["right-middle-inner", "right-middle-outer"],
    ["right-lower-inner", "right-lower-outer"],
    ["right-upper-inner", "right-middle-inner"],
    ["right-middle-inner", "right-lower-inner"],
    ["right-upper-outer", "right-middle-outer"],
    ["right-middle-outer", "right-lower-outer"],
    ["left-lower-outer", "bridge-west"],
    ["bridge-west", "bridge-west-middle"],
    ["bridge-west-middle", "bridge-center"],
    ["bridge-center", "bridge-east-middle"],
    ["bridge-east-middle", "bridge-east"],
    ["bridge-east", "right-lower-inner"],
  ],
  nodes: [
    {
      id: "amber",
      color: "#f5ad3d",
      charge: 1,
      level: 1,
      startingRailId: "left-upper-inner",
      railId: "left-upper-inner",
      targetRailId: "right-upper-inner",
      levelTwoTargetRailId: "right-upper-outer",
      x: 250,
      y: 216,
    },
    {
      id: "azure",
      color: "#42d9d0",
      charge: -1,
      level: 1,
      startingRailId: "right-middle-outer",
      railId: "right-middle-outer",
      targetRailId: "left-middle-outer",
      levelTwoTargetRailId: "left-lower-outer",
      x: 710,
      y: 288,
    },
    {
      id: "violet",
      color: "#ba82f6",
      charge: 1,
      level: 1,
      startingRailId: "left-lower-inner",
      railId: "left-lower-inner",
      targetRailId: "right-lower-outer",
      levelTwoTargetRailId: "right-lower-inner",
      x: 250,
      y: 360,
    },
    {
      id: "jade",
      color: "#76c893",
      charge: -1,
      level: 2,
      startingRailId: "right-upper-outer",
      railId: "right-upper-outer",
      targetRailId: "bridge-center",
      x: 710,
      y: 216,
    },
  ],
  snapDistance: 34,
  minimumSnapDistance: 16,
  collisionDistance: 26,
  draggingNodeId: null,
  selectedNodeId: null,
  dragOffset: { x: 0, y: 0 },
};
const hearthValueElements = new Map(
  hearthSystem.hearths.map((hearth) => [
    hearth.id,
    document.querySelector(`#hearth-${hearth.id}-value`),
  ]),
);
const environmentLayer = document.createElement("canvas");
environmentLayer.width = GAME_WIDTH;
environmentLayer.height = GAME_HEIGHT;
const environmentContext = environmentLayer.getContext("2d");
const drawingLayer = document.createElement("canvas");
drawingLayer.width = GAME_WIDTH;
drawingLayer.height = GAME_HEIGHT;
const drawingContext = drawingLayer.getContext("2d");
const gameState = {
  level: 1,
  score: 0,
  elapsedTime: 0,
  levelTwoTimeRemaining: LEVEL_TWO_DURATION,
  levelTwoTimedOut: false,
  levelTwoPuzzleComplete: false,
  levelTwoComplete: false,
  temperatureHoldTime: 0,
  areTemperaturesAtTarget: false,
  plasterDryness: 0,
  plasterPressure: 0,
  plasterSupply: 100,
  overheatTime: 0,
  coolingFailureTime: 0,
  isGameOver: false,
  isRunning: false,
  hasStarted: false,
  isPaused: false,
  guidedPractice: {
    active: true,
    pressureReached: false,
    complete: false,
  },
  bellows: {
    isPumping: false,
    compression: 0,
    cycleTime: 0,
  },
};

const backgroundChords = [
  [130.81, 164.81, 196],
  [174.61, 220, 261.63],
  [146.83, 196, 220],
  [130.81, 164.81, 196],
];
const soundCues = {
  start: [[523.25, 0, 0.16, 0.07], [659.25, 0.1, 0.24, 0.06]],
  pump: [[110, 0, 0.1, 0.11, "triangle"], [164.81, 0.06, 0.13, 0.07]],
  release: [[220, 0, 0.15, 0.055]],
  practice: [[392, 0, 0.14, 0.055], [523.25, 0.12, 0.2, 0.05]],
  node: [[493.88, 0, 0.08, 0.045], [659.25, 0.06, 0.11, 0.04]],
  level: [[392, 0, 0.16, 0.07], [523.25, 0.12, 0.18, 0.065], [659.25, 0.24, 0.26, 0.06]],
  puzzle: [[523.25, 0, 0.16, 0.07], [659.25, 0.12, 0.18, 0.07], [783.99, 0.24, 0.28, 0.065]],
  victory: [[523.25, 0, 0.18, 0.075], [659.25, 0.14, 0.2, 0.07], [783.99, 0.28, 0.22, 0.07], [1046.5, 0.44, 0.4, 0.065]],
  gameOver: [[392, 0, 0.16, 0.065], [329.63, 0.15, 0.18, 0.06], [261.63, 0.3, 0.3, 0.055]],
  pause: [[349.23, 0, 0.13, 0.055]],
  resume: [[440, 0, 0.14, 0.055]],
  restart: [[392, 0, 0.12, 0.05], [523.25, 0.1, 0.15, 0.05]],
};
let audioContext = null;
let audioMasterGain = null;
let musicTimer = null;
let musicChordIndex = 0;
let soundEnabled = true;
let feedbackTimeoutId = null;
let isDrawing = false;
let previousPoint = null;
let lastFrameTime = 0;
let displayedElapsedSeconds = -1;
let hearthReadoutElapsed = 0;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function showFeedback(message, duration = 2400) {
  gameFeedback.textContent = message;
  gameFeedback.classList.add("is-visible");
  if (feedbackTimeoutId !== null) window.clearTimeout(feedbackTimeoutId);
  feedbackTimeoutId = window.setTimeout(() => {
    gameFeedback.classList.remove("is-visible");
    feedbackTimeoutId = null;
  }, duration);
}

function updateSoundToggle() {
  soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute(
    "aria-label",
    soundEnabled ? "Mute background music and sound effects" : "Enable background music and sound effects",
  );
}

function getAudioContext() {
  if (audioContext) return audioContext;
  if (typeof window.AudioContext !== "function") return null;

  try {
    audioContext = new window.AudioContext();
  } catch {
    soundEnabled = false;
    soundToggle.disabled = true;
    soundToggle.textContent = "Sound unavailable";
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("aria-label", "Audio could not be initialized");
    return null;
  }
  audioMasterGain = audioContext.createGain();
  audioMasterGain.gain.setValueAtTime(0, audioContext.currentTime);
  audioMasterGain.connect(audioContext.destination);
  return audioContext;
}

function setAudioVolume(volume) {
  if (!audioMasterGain) return;

  const now = audioContext.currentTime;
  audioMasterGain.gain.cancelScheduledValues(now);
  audioMasterGain.gain.setTargetAtTime(volume, now, 0.12);
}

function playTone(frequency, delay, duration, volume, waveform = "sine") {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;

  const startsAt = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startsAt);
  envelope.gain.setValueAtTime(0.0001, startsAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startsAt + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration);
  oscillator.connect(envelope);
  envelope.connect(audioMasterGain);
  oscillator.start(startsAt);
  oscillator.stop(startsAt + duration + 0.02);
}

function playSoundEffect(name) {
  const cue = soundCues[name];
  if (!cue) return;
  for (const [frequency, delay, duration, volume, waveform] of cue) {
    playTone(frequency, delay, duration, volume, waveform);
  }
}

function scheduleMusicChord() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;

  const chord = backgroundChords[musicChordIndex];
  musicChordIndex = (musicChordIndex + 1) % backgroundChords.length;
  const chordStart = audioContext.currentTime + 0.03;
  for (let note = 0; note < chord.length; note += 1) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const startsAt = chordStart + note * 0.035;
    const endsAt = startsAt + 2.75;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(chord[note], startsAt);
    envelope.gain.setValueAtTime(0.0001, startsAt);
    envelope.gain.exponentialRampToValueAtTime(0.018, startsAt + 0.4);
    envelope.gain.setValueAtTime(0.018, endsAt - 0.5);
    envelope.gain.exponentialRampToValueAtTime(0.0001, endsAt);
    oscillator.connect(envelope);
    envelope.connect(audioMasterGain);
    oscillator.start(startsAt);
    oscillator.stop(endsAt + 0.02);
  }
}

function startBackgroundMusic() {
  if (musicTimer !== null) return;
  scheduleMusicChord();
  musicTimer = window.setInterval(scheduleMusicChord, 2800);
}

function stopBackgroundMusic() {
  if (musicTimer === null) return;
  window.clearInterval(musicTimer);
  musicTimer = null;
}

function startAudio() {
  if (!soundEnabled) return;

  const audio = getAudioContext();
  if (!audio) {
    showFeedback("Audio is unavailable. Gameplay can continue without sound.");
    return;
  }

  const beginPlayback = () => {
    if (!soundEnabled) return;
    setAudioVolume(0.58);
    startBackgroundMusic();
    playSoundEffect("start");
  };
  if (audio.state === "running") {
    beginPlayback();
    return;
  }

  audio.resume().then(beginPlayback, () => {
    if (soundEnabled) {
      soundEnabled = false;
      updateSoundToggle();
      stopBackgroundMusic();
      setAudioVolume(0);
      showFeedback("Audio could not start. Use Sound to retry.");
    }
  });
}

function toggleAudio() {
  soundEnabled = !soundEnabled;
  updateSoundToggle();
  if (soundEnabled) {
    startAudio();
    showFeedback("Music and sound effects enabled.");
  } else {
    stopBackgroundMusic();
    setAudioVolume(0);
    showFeedback("Music and sound effects muted.");
  }
}

function initializeAudioControl() {
  if (typeof window.AudioContext !== "function") {
    soundEnabled = false;
    soundToggle.disabled = true;
    soundToggle.textContent = "Sound unavailable";
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("aria-label", "Audio is not supported by this browser");
    return;
  }
  updateSoundToggle();
}

function initializeGameState() {
  gameState.level = 1;
  gameState.score = 0;
  gameState.elapsedTime = 0;
  gameState.levelTwoTimeRemaining = LEVEL_TWO_DURATION;
  gameState.levelTwoTimedOut = false;
  gameState.levelTwoPuzzleComplete = false;
  gameState.levelTwoComplete = false;
  gameState.temperatureHoldTime = 0;
  gameState.areTemperaturesAtTarget = false;
  gameState.plasterDryness = 0;
  gameState.plasterPressure = 0;
  gameState.plasterSupply = 100;
  gameState.overheatTime = 0;
  gameState.coolingFailureTime = 0;
  gameState.isGameOver = false;
  gameState.guidedPractice.active = true;
  gameState.guidedPractice.pressureReached = false;
  gameState.guidedPractice.complete = false;
  gameState.bellows.isPumping = false;
  gameState.bellows.compression = 0;
  gameState.bellows.cycleTime = 0;
  displayedElapsedSeconds = -1;
  hearthReadoutElapsed = 0;

  for (const hearth of hearthSystem.hearths) {
    hearth.temperature = hearth.startingTemperature;
  }
  resetPuzzleNodes();

  levelValue.textContent = gameState.level;
  scoreValue.textContent = gameState.score;
  timerValue.textContent = formatTime(0);
  plasterValue.textContent = getPlasterConditionText();
  plasterPressureValue.textContent = `${gameState.plasterPressure}%`;
  plasterSupplyValue.textContent = `${gameState.plasterSupply.toFixed(1)}%`;
  updateSelectedNodeReadout();
  updateGuidedPracticeMessage();
  updateTemperatureHoldReadout();
  bellowsControl.setAttribute("aria-pressed", "false");
  bellowsControl.disabled = false;
  bellowsStatus.textContent = "Resting";
  updateHearthReadouts();
  updateNodePuzzleProgress();
}

function getActiveNodes() {
  return chargedNodePuzzle.nodes.filter((node) => node.level <= gameState.level);
}

function getNodeTargetRailId(node) {
  return gameState.level === 2 && node.levelTwoTargetRailId
    ? node.levelTwoTargetRailId
    : node.targetRailId;
}

function resetPuzzleNodes() {
  for (const node of chargedNodePuzzle.nodes) {
    node.railId = node.startingRailId;
    const rail = chargedNodePuzzle.rails.find((item) => item.id === node.startingRailId);
    node.x = rail.x;
    node.y = rail.y;
  }
  chargedNodePuzzle.draggingNodeId = null;
  chargedNodePuzzle.selectedNodeId = null;
  chargedNodePuzzle.dragOffset = { x: 0, y: 0 };
}

function updateNodePuzzleProgress() {
  const activeNodes = getActiveNodes();
  const previousAligned = Number.parseInt(nodePuzzleProgress.textContent, 10) || 0;
  const alignedNodes = activeNodes.filter(
    (node) => node.railId === getNodeTargetRailId(node),
  ).length;
  nodePuzzleProgress.textContent = `${alignedNodes}/${activeNodes.length}`;

  if (gameState.level === 1 && alignedNodes === activeNodes.length) {
    if (gameState.guidedPractice.active) {
      if (alignedNodes > previousAligned) {
        playSoundEffect("node");
        showFeedback("All three nodes are aligned. Finish bellows practice.");
      }
      updateGuidedPracticeMessage();
    } else {
      playSoundEffect("level");
      showFeedback("Level 2 unlocked — the rapid rail puzzle begins.");
      startLevelTwo();
    }
    return;
  }

  if (
    alignedNodes > previousAligned
    && !(gameState.level === 1 && alignedNodes === activeNodes.length)
  ) {
    playSoundEffect("node");
    showFeedback(`${alignedNodes} of ${activeNodes.length} nodes aligned.`);
  }

  if (gameState.level === 2 && !gameState.levelTwoPuzzleComplete) {
    if (gameState.levelTwoTimedOut && alignedNodes < activeNodes.length) {
      gameState.levelTwoTimedOut = false;
      updateGuidedPracticeMessage();
    }
    if (alignedNodes === activeNodes.length) completeLevelTwoPuzzle();
  }
}

function updateHearthReadouts() {
  for (const hearth of hearthSystem.hearths) {
    hearthValueElements.get(hearth.id).textContent = `${Math.round(hearth.temperature)}°C`;
  }
}

function areHearthsAtTargetTemperature() {
  return hearthSystem.hearths.every(
    (hearth) => hearth.temperature >= hearth.startingTemperature,
  );
}

function updateTemperatureHoldReadout() {
  const holdText = gameState.levelTwoPuzzleComplete
    ? `${gameState.temperatureHoldTime.toFixed(1)} / ${TEMPERATURE_HOLD_DURATION} s`
    : "Locked";
  if (temperatureHoldValue.textContent !== holdText) {
    temperatureHoldValue.textContent = holdText;
  }
}

function getPlasterConditionText() {
  const dryness = gameState.plasterDryness;
  const condition = dryness >= 100
    ? "Set"
    : dryness >= 75
      ? "Nearly set"
      : dryness >= 50
        ? "Firm"
        : dryness >= 25
          ? "Damp"
          : "Fresh";
  return `${condition} · ${Math.floor(dryness)}%`;
}

function updateSelectedNodeReadout() {
  const node = getActiveNodes().find(
    (item) => item.id === chargedNodePuzzle.selectedNodeId,
  );
  if (!node) {
    selectedNodeValue.textContent = "None";
    return;
  }

  const name = node.id[0].toUpperCase() + node.id.slice(1);
  const charge = node.charge > 0 ? "+" : "-";
  selectedNodeValue.textContent = `${name} (${charge})`;
}

function selectChargedNode(nodeId) {
  chargedNodePuzzle.selectedNodeId = nodeId;
  updateSelectedNodeReadout();
}

function updateGuidedPracticeMessage() {
  if (gameState.level === 2) {
    if (gameState.levelTwoComplete) {
      guidedPracticeTitle.textContent = "Campaign complete";
      guidedPracticeMessage.textContent = "Victory! All four nodes are aligned and the hearths held their target temperatures for 10 seconds.";
    } else if (gameState.levelTwoPuzzleComplete) {
      guidedPracticeTitle.textContent = "Level 2 · Hearth maintenance";
      if (gameState.areTemperaturesAtTarget) {
        guidedPracticeMessage.textContent = "All hearths are at target. Maintain all three temperatures for 10 consecutive seconds; progress resets if any hearth cools below target.";
      } else {
        guidedPracticeMessage.textContent = "Puzzle solved. Raise Hearth I to 360°C, Hearth II to 305°C, and Hearth III to 245°C, then maintain all three for 10 seconds.";
      }
    } else if (gameState.levelTwoTimedOut) {
      guidedPracticeTitle.textContent = "Level 2 · Rapid rail puzzle";
      guidedPracticeMessage.textContent = `Time expired. Level 2 has been reset; align all four nodes within ${LEVEL_TWO_DURATION} seconds.`;
    } else {
      guidedPracticeTitle.textContent = "Level 2 · Rapid rail puzzle";
      guidedPracticeMessage.textContent = "Rapidly reposition all four nodes before the timer expires. Active pressure accelerates plaster drying.";
    }
    return;
  }

  guidedPracticeTitle.textContent = "Level 1 · Bellows basics";
  const practice = gameState.guidedPractice;
  if (practice.complete) {
    guidedPracticeMessage.textContent = "Practice complete. The timer and plaster drying are active; align all three nodes to unlock Level 2.";
  } else if (practice.pressureReached) {
    guidedPracticeMessage.textContent = "Good pressure. Release the bellows to finish this practice.";
  } else if (getActiveNodes().every((node) => node.railId === getNodeTargetRailId(node))) {
    guidedPracticeMessage.textContent = `All three nodes are aligned. Hold the bellows until pressure reaches ${GUIDED_PRESSURE_TARGET}%, then release to start Level 2.`;
  } else {
    guidedPracticeMessage.textContent = `Hold the bellows until pressure reaches ${GUIDED_PRESSURE_TARGET}%, then release. The timer and plaster drying wait while you practice.`;
  }
}

function completeGuidedPractice() {
  const practice = gameState.guidedPractice;
  if (!practice.active || !practice.pressureReached) return;

  practice.active = false;
  practice.complete = true;
  const allNodesAligned = getActiveNodes().every(
    (node) => node.railId === getNodeTargetRailId(node),
  );
  if (!allNodesAligned) {
    playSoundEffect("practice");
    showFeedback("Bellows practice complete. Align the charged nodes.");
  }
  updateGuidedPracticeMessage();
  updateNodePuzzleProgress();
}

function startLevelTwo() {
  gameState.level = 2;
  gameState.elapsedTime = 0;
  gameState.levelTwoTimeRemaining = LEVEL_TWO_DURATION;
  gameState.levelTwoTimedOut = false;
  gameState.levelTwoPuzzleComplete = false;
  gameState.levelTwoComplete = false;
  gameState.guidedPractice.active = false;
  gameState.guidedPractice.complete = true;
  gameState.temperatureHoldTime = 0;
  gameState.areTemperaturesAtTarget = false;
  gameState.plasterDryness = 0;
  gameState.plasterPressure = 0;
  gameState.plasterSupply = 100;
  gameState.overheatTime = 0;
  gameState.coolingFailureTime = 0;
  setBellowsPumping(false);
  gameState.bellows.compression = 0;
  gameState.bellows.cycleTime = 0;
  for (const hearth of hearthSystem.hearths) {
    hearth.temperature = hearth.startingTemperature;
  }
  resetPuzzleNodes();

  levelValue.textContent = gameState.level;
  timerValue.textContent = formatTime(LEVEL_TWO_DURATION);
  plasterValue.textContent = getPlasterConditionText();
  plasterPressureValue.textContent = "0%";
  plasterSupplyValue.textContent = "100.0%";
  updateTemperatureHoldReadout();
  bellowsControl.disabled = false;
  updateHearthReadouts();
  selectChargedNode(getActiveNodes()[0].id);
  updateGuidedPracticeMessage();
  updateNodePuzzleProgress();
}

function resetLevelTwoAfterTimeout() {
  startLevelTwo();
  gameState.levelTwoTimedOut = true;
  playSoundEffect("restart");
  showFeedback("Level 2 reset. Try the rail puzzle again.");
  updateGuidedPracticeMessage();
}

function completeLevelTwoPuzzle() {
  if (gameState.levelTwoPuzzleComplete) return;

  gameState.levelTwoPuzzleComplete = true;
  gameState.temperatureHoldTime = 0;
  gameState.areTemperaturesAtTarget = areHearthsAtTargetTemperature();
  updateTemperatureHoldReadout();
  updateGuidedPracticeMessage();
  playSoundEffect("puzzle");
  showFeedback("Puzzle solved. Maintain the hearth temperatures to finish.");
}

function completeCampaign() {
  if (gameState.levelTwoComplete) return;

  setBellowsPumping(false);
  gameState.levelTwoComplete = true;
  bellowsControl.disabled = true;
  updateGuidedPracticeMessage();
  playSoundEffect("victory");
  showFeedback("Restoration complete — campaign victory!", 5000);
}

function updateTemperatureMaintenance(deltaTime) {
  const allAtTarget = areHearthsAtTargetTemperature();
  gameState.temperatureHoldTime = allAtTarget
    ? Math.min(TEMPERATURE_HOLD_DURATION, gameState.temperatureHoldTime + deltaTime)
    : 0;

  if (gameState.areTemperaturesAtTarget !== allAtTarget) {
    gameState.areTemperaturesAtTarget = allAtTarget;
    updateGuidedPracticeMessage();
  }
  updateTemperatureHoldReadout();

  if (gameState.temperatureHoldTime >= TEMPERATURE_HOLD_DURATION) {
    completeCampaign();
  }
}

function drawBeam(context, x1, y1, x2, y2, width, color) {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.lineWidth = width;
  context.strokeStyle = color;
  context.stroke();
}

function drawArchWindow(context, centerX) {
  context.beginPath();
  context.moveTo(centerX - 18, 336);
  context.lineTo(centerX - 18, 294);
  context.quadraticCurveTo(centerX, 269, centerX + 18, 294);
  context.lineTo(centerX + 18, 336);
  context.closePath();
  context.fillStyle = "#5e7180";
  context.fill();
  context.lineWidth = 5;
  context.strokeStyle = "#c39a68";
  context.stroke();
  drawBeam(context, centerX, 282, centerX, 336, 3, "#e4d1ad");
  drawBeam(context, centerX - 16, 309, centerX + 16, 309, 3, "#e4d1ad");
}

function drawHearthNetwork(context, time) {
  const hearthsById = new Map(hearthSystem.hearths.map((hearth) => [hearth.id, hearth]));
  for (const [firstId, secondId] of hearthSystem.links) {
    const firstHearth = hearthsById.get(firstId);
    const secondHearth = hearthsById.get(secondId);
    drawBeam(context, firstHearth.x + 39, 505, secondHearth.x - 39, 505, 10, "#674b33");
    drawBeam(context, firstHearth.x + 39, 503, secondHearth.x - 39, 503, 4, "#d1a16a");
  }

  for (const [index, hearth] of hearthSystem.hearths.entries()) {
    const x = hearth.x;
    const heatRatio = Math.max(
      0,
      Math.min(
        1,
        (hearth.temperature - hearthSystem.ambientTemperature)
          / (hearthSystem.maxTemperature - hearthSystem.ambientTemperature),
      ),
    );
    const flicker = 0.88 + Math.sin(time * 8 + index * 2.1) * 0.08
      + Math.sin(time * 13 + index) * 0.04;
    const glow = context.createRadialGradient(x, 512, 3, x, 512, 105);
    glow.addColorStop(0, `rgba(255, 116, 35, ${heatRatio * 0.72 * flicker})`);
    glow.addColorStop(0.46, `rgba(231, 91, 37, ${heatRatio * 0.32 * flicker})`);
    glow.addColorStop(1, "rgba(231, 91, 37, 0)");
    context.fillStyle = glow;
    context.fillRect(x - 105, 416, 210, 124);

    context.fillStyle = "#79583b";
    context.fillRect(x - 51, 456, 102, 20);
    context.fillStyle = "#f4ead7";
    context.fillRect(x - 49, 458, 98, 16);
    context.font = "bold 10px Segoe UI, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#4c3826";
    context.fillText(`${hearth.label} ${Math.round(hearth.temperature)}°C`, x, 466);

    context.fillStyle = "#9c5538";
    context.fillRect(x - 37, 483, 74, 39);
    context.strokeStyle = "#593b2b";
    context.lineWidth = 3;
    context.strokeRect(x - 37, 483, 74, 39);
    context.fillStyle = "#c17d4f";
    context.fillRect(x - 41, 479, 82, 7);
    for (const row of [494, 506, 518]) {
      drawBeam(context, x - 35, row, x + 35, row, 2, "#75452f");
    }

    context.beginPath();
    context.moveTo(x - 15, 520);
    context.lineTo(x - 15, 503);
    context.quadraticCurveTo(x, 491, x + 15, 503);
    context.lineTo(x + 15, 520);
    context.closePath();
    context.fillStyle = "#342920";
    context.fill();
    const flameHeight = 9 + heatRatio * 13 + Math.sin(time * 10 + index) * 2;
    context.beginPath();
    context.moveTo(x - 8, 519);
    context.quadraticCurveTo(x - 13, 511, x - 5, 503);
    context.quadraticCurveTo(x - 1, 508, x, 519 - flameHeight);
    context.quadraticCurveTo(x + 4, 506, x + 8, 501);
    context.quadraticCurveTo(x + 14, 511, x + 7, 519);
    context.closePath();
    context.fillStyle = `rgba(235, 118, 45, ${0.55 + heatRatio * 0.4})`;
    context.fill();
    context.beginPath();
    context.moveTo(x - 4, 519);
    context.quadraticCurveTo(x - 6, 512, x, 510 - heatRatio * 5);
    context.quadraticCurveTo(x + 7, 513, x + 4, 519);
    context.closePath();
    context.fillStyle = "#f5cf72";
    context.fill();

    context.save();
    for (const particle of hearthEmbers) {
      if (particle.hearthId !== hearth.id || heatRatio < 0.12) continue;

      const progress = (time * particle.speed + particle.phase) % 1;
      const emberX = x + particle.offsetX + Math.sin(time * 2.6 + particle.phase * 9) * 5;
      const emberY = 518 - progress * (24 + heatRatio * 34);
      const alpha = heatRatio * Math.sin(Math.PI * progress) * 0.85;
      context.globalAlpha = alpha;
      context.fillStyle = progress > 0.65 ? "#ffd889" : "#f08c42";
      context.shadowColor = "#f38b39";
      context.shadowBlur = 9 * heatRatio;
      context.beginPath();
      context.arc(emberX, emberY, particle.size * (0.9 + heatRatio * 0.6), 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }
}

function drawBellows(context, compression, time, isPumping) {
  const leftPlate = 91;
  const rightPlate = 170 - compression * 35;
  const bodyLeft = leftPlate + 12;
  const bodyRight = rightPlate - 8;
  const bodyWidth = bodyRight - bodyLeft;

  drawBeam(context, rightPlate + 8, 505, 301, 505, 10, "#674b33");
  drawBeam(context, rightPlate + 8, 503, 301, 503, 4, "#d1a16a");

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "bold 10px Segoe UI, sans-serif";
  context.fillStyle = "#5c432d";
  context.fillText("BELLOWS", 132, 454);

  context.fillStyle = "#6b4c32";
  context.fillRect(leftPlate - 4, 472, 10, 48);
  context.fillRect(rightPlate - 4, 472, 10, 48);
  context.fillStyle = "#b98350";
  context.fillRect(leftPlate - 7, 469, 16, 5);
  context.fillRect(rightPlate - 7, 469, 16, 5);

  const bodyGradient = context.createLinearGradient(0, 476, 0, 514);
  bodyGradient.addColorStop(0, "#bd7950");
  bodyGradient.addColorStop(1, "#874b34");
  context.beginPath();
  context.moveTo(bodyLeft, 476);
  context.lineTo(bodyRight, 476);
  context.lineTo(bodyRight, 514);
  context.lineTo(bodyLeft, 514);
  context.closePath();
  context.fillStyle = bodyGradient;
  context.fill();
  context.strokeStyle = "#5a3b2b";
  context.lineWidth = 2;
  context.stroke();

  const foldCount = Math.max(3, Math.floor(bodyWidth / 9));
  for (let fold = 1; fold < foldCount; fold += 1) {
    const foldX = bodyLeft + (bodyWidth * fold) / foldCount;
    const foldOffset = fold % 2 ? -3 : 3;
    drawBeam(context, foldX + foldOffset, 478, foldX - foldOffset, 512, 2, "#5f3d2c");
    drawBeam(context, foldX + foldOffset + 2, 479, foldX - foldOffset + 2, 511, 1, "#dfa06b");
  }

  drawBeam(context, bodyLeft + 2, 480, bodyRight - 2, 480, 1, "rgb(255 222 173 / 45%)");
  drawBeam(context, bodyLeft + 2, 510, bodyRight - 2, 510, 1, "rgb(76 42 29 / 55%)");

  context.fillStyle = "#725139";
  context.fillRect(leftPlate - 9, 517, rightPlate - leftPlate + 22, 7);
  context.fillStyle = "#d1a16a";
  context.fillRect(leftPlate - 4, 518, rightPlate - leftPlate + 12, 2);

  context.fillStyle = "#e3c18d";
  for (const x of [leftPlate, rightPlate]) {
    context.beginPath();
    context.arc(x + 1, 495, 2, 0, Math.PI * 2);
    context.fill();
  }

  if (isPumping) {
    context.save();
    context.shadowColor = "#f5c46e";
    context.shadowBlur = 10;
    drawBeam(context, rightPlate + 10, 500, 301, 500, 2, "rgb(255 205 125 / 45%)");
    for (let pulse = 0; pulse < 5; pulse += 1) {
      const progress = (time * 0.9 + pulse / 5) % 1;
      const pulseX = rightPlate + 12 + progress * (289 - rightPlate);
      context.globalAlpha = Math.sin(Math.PI * progress) * 0.9;
      context.fillStyle = pulse % 2 ? "#f5c46e" : "#fff0bf";
      context.beginPath();
      context.arc(pulseX, 500 + Math.sin(time * 7 + pulse) * 2, 2.4 + pulse % 2, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }
}

function drawChargedNodes(context) {
  const activeNodes = getActiveNodes();
  for (const rail of chargedNodePuzzle.rails) {
    context.beginPath();
    context.arc(rail.x, rail.y, 15, 0, Math.PI * 2);
    context.fillStyle = "rgb(255 246 221 / 20%)";
    context.fill();
    context.lineWidth = 2;
    context.strokeStyle = "rgb(93 68 43 / 70%)";
    context.stroke();
  }

  for (const node of activeNodes) {
    const targetRail = chargedNodePuzzle.rails.find(
      (rail) => rail.id === getNodeTargetRailId(node),
    );
    context.save();
    context.beginPath();
    context.arc(targetRail.x, targetRail.y, 19, 0, Math.PI * 2);
    context.setLineDash([4, 3]);
    context.lineWidth = 3;
    context.strokeStyle = node.color;
    context.stroke();
    context.restore();
  }

  for (const node of activeNodes) {
    if (node.id === chargedNodePuzzle.selectedNodeId) {
      context.beginPath();
      context.arc(node.x, node.y, 21, 0, Math.PI * 2);
      context.lineWidth = 2;
      context.strokeStyle = "#fff8e9";
      context.stroke();
    }

    const isDragging = node.id === chargedNodePuzzle.draggingNodeId;
    context.save();
    context.shadowColor = node.color;
    context.shadowBlur = isDragging ? 18 : 10;
    context.beginPath();
    context.arc(node.x, node.y, 12, 0, Math.PI * 2);
    context.fillStyle = node.color;
    context.fill();
    context.shadowBlur = 0;
    context.lineWidth = isDragging ? 3 : 2;
    context.strokeStyle = "#fff8e9";
    context.stroke();

    context.beginPath();
    context.moveTo(node.x + 2, node.y - 7);
    context.lineTo(node.x - 3, node.y);
    context.lineTo(node.x + 1, node.y);
    context.lineTo(node.x - 2, node.y + 7);
    context.lineTo(node.x + 5, node.y - 2);
    context.lineTo(node.x + 1, node.y - 2);
    context.closePath();
    context.fillStyle = "#fff8e9";
    context.fill();
    context.font = "bold 10px Segoe UI, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(node.charge > 0 ? "+" : "-", node.x, node.y + 19);
    context.restore();
  }
}

function drawChargedRailNetwork(context) {
  const railsById = new Map(
    chargedNodePuzzle.rails.map((rail) => [rail.id, rail]),
  );
  for (const [firstId, secondId] of chargedNodePuzzle.connections) {
    const firstRail = railsById.get(firstId);
    const secondRail = railsById.get(secondId);
    drawBeam(context, firstRail.x, firstRail.y, secondRail.x, secondRail.y, 6, "#594b3d");
    drawBeam(context, firstRail.x, firstRail.y - 1, secondRail.x, secondRail.y - 1, 2, "#d5b16d");
  }
}

function drawRenaissanceEnvironment(context) {
  const wallGradient = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  wallGradient.addColorStop(0, "#eee3cf");
  wallGradient.addColorStop(0.76, "#dfceb0");
  wallGradient.addColorStop(0.77, "#b99b71");
  wallGradient.addColorStop(1, "#9a7951");
  context.fillStyle = wallGradient;
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  context.fillStyle = "#f4ead7";
  context.fillRect(36, 34, 888, 378);
  context.fillStyle = "#d1b894";
  context.fillRect(36, 34, 888, 9);
  context.fillRect(36, 402, 888, 10);

  for (const x of [70, 190, 770, 890]) {
    context.fillStyle = "#d6c1a0";
    context.fillRect(x, 58, 18, 344);
    context.fillStyle = "#f7efdf";
    context.fillRect(x + 5, 58, 7, 344);
    context.fillStyle = "#ae8d61";
    context.fillRect(x - 9, 64, 36, 8);
    context.fillRect(x - 9, 394, 36, 9);
  }

  for (let index = 0; index < 34; index += 1) {
    const x = 52 + ((index * 173 + 37) % 850);
    const y = 55 + ((index * 89 + 19) % 326);
    context.fillStyle = index % 2 ? "rgb(168 143 108 / 12%)" : "rgb(255 255 255 / 28%)";
    context.fillRect(x, y, 18 + (index % 4) * 7, 2);
  }

  context.fillStyle = "#b08e61";
  context.fillRect(281, 246, 398, 14);
  context.fillStyle = "#dfc9a5";
  context.fillRect(294, 254, 372, 10);

  const domeGradient = context.createLinearGradient(0, 74, 0, 256);
  domeGradient.addColorStop(0, "#f7f0e2");
  domeGradient.addColorStop(1, "#cdb895");
  context.beginPath();
  context.moveTo(326, 255);
  context.bezierCurveTo(326, 159, 395, 91, 480, 73);
  context.bezierCurveTo(565, 91, 634, 159, 634, 255);
  context.closePath();
  context.fillStyle = domeGradient;
  context.fill();
  context.lineWidth = 6;
  context.strokeStyle = "#9e8059";
  context.stroke();

  context.save();
  context.beginPath();
  context.moveTo(326, 255);
  context.bezierCurveTo(326, 159, 395, 91, 480, 73);
  context.bezierCurveTo(565, 91, 634, 159, 634, 255);
  context.closePath();
  context.clip();
  const mosaicColors = [
    "rgb(190 144 92 / 30%)",
    "rgb(123 145 128 / 22%)",
    "rgb(186 116 79 / 20%)",
    "rgb(226 208 171 / 54%)",
    "rgb(146 119 83 / 19%)",
  ];
  for (let row = 0; row < 9; row += 1) {
    const tileY = 86 + row * 18;
    const normalizedY = (tileY - 255) / 182;
    const halfWidth = 154 * Math.sqrt(Math.max(0, 1 - normalizedY * normalizedY));
    const rowOffset = row % 2 ? 9 : 0;
    for (
      let column = 0, tileX = 480 - halfWidth - 9 + rowOffset;
      tileX < 480 + halfWidth;
      column += 1, tileX += 18
    ) {
      context.fillStyle = mosaicColors[(row * 3 + column * 2) % mosaicColors.length];
      context.fillRect(tileX + 1, tileY + 1, 16, 16);
      context.strokeStyle = "rgb(117 88 58 / 30%)";
      context.lineWidth = 1;
      context.strokeRect(tileX + 1, tileY + 1, 16, 16);
    }
  }
  for (let rib = -3; rib <= 3; rib += 1) {
    const baseX = 480 + rib * 47;
    context.beginPath();
    context.moveTo(480, 74);
    context.quadraticCurveTo(480 + rib * 30, 144, baseX, 257);
    context.lineWidth = rib === 0 ? 6 : 4;
    context.strokeStyle = rib === 0 ? "#a9875e" : "#c0a47b";
    context.stroke();
  }
  context.restore();

  context.fillStyle = "#c8ad83";
  context.fillRect(319, 250, 322, 20);
  context.fillStyle = "#f5ead5";
  context.fillRect(327, 263, 306, 97);
  context.fillStyle = "#aa895e";
  context.fillRect(315, 355, 330, 13);
  context.fillStyle = "#ead8b8";
  context.fillRect(321, 368, 318, 12);

  for (const centerX of [382, 480, 578]) {
    drawArchWindow(context, centerX);
  }

  for (const x of [338, 622]) {
    context.fillStyle = "#c3a77d";
    context.fillRect(x, 269, 12, 86);
    context.fillStyle = "#ead9b9";
    context.fillRect(x + 3, 269, 6, 86);
    context.fillStyle = "#a9865a";
    context.fillRect(x - 6, 266, 24, 6);
    context.fillRect(x - 6, 351, 24, 7);
  }

  context.fillStyle = "#d4bd96";
  context.fillRect(463, 64, 34, 17);
  context.fillStyle = "#a8865c";
  context.beginPath();
  context.moveTo(451, 66);
  context.lineTo(480, 42);
  context.lineTo(509, 66);
  context.closePath();
  context.fill();
  context.fillRect(477, 33, 6, 14);
  drawBeam(context, 480, 30, 480, 18, 3, "#765b3d");
  drawBeam(context, 474, 24, 486, 24, 3, "#765b3d");

  const scaffold = "#765638";
  const scaffoldLight = "#a47d4f";
  for (const x of [250, 322, 638, 710]) {
    drawBeam(context, x, 161, x, 429, 8, scaffold);
    drawBeam(context, x + 3, 164, x + 3, 426, 2, scaffoldLight);
  }

  for (const y of [216, 288, 360, 424]) {
    drawBeam(context, 242, y, 330, y, 7, scaffold);
    drawBeam(context, 630, y, 718, y, 7, scaffold);
  }

  for (const [x1, y1, x2, y2] of [
    [250, 288, 322, 216],
    [250, 360, 322, 288],
    [250, 424, 322, 360],
    [322, 288, 250, 216],
    [322, 360, 250, 288],
    [322, 424, 250, 360],
    [638, 216, 710, 288],
    [638, 288, 710, 360],
    [638, 360, 710, 424],
    [710, 216, 638, 288],
    [710, 288, 638, 360],
    [710, 360, 638, 424],
  ]) {
    drawBeam(context, x1, y1, x2, y2, 5, scaffold);
  }

  for (const y of [212, 284, 356]) {
    context.fillStyle = "#b78d59";
    context.fillRect(235, y, 101, 9);
    context.fillRect(623, y, 101, 9);
    context.fillStyle = "#d0aa72";
    context.fillRect(239, y, 93, 3);
    context.fillRect(627, y, 93, 3);
  }

  context.fillStyle = "#8b6a45";
  context.fillRect(0, 428, GAME_WIDTH, 8);
  context.fillStyle = "#c4a77a";
  context.fillRect(0, 436, GAME_WIDTH, 104);
  for (let x = -30; x < GAME_WIDTH + 100; x += 150) {
    drawBeam(context, 480 + (x - 480) * 0.18, 437, x, GAME_HEIGHT, 2, "rgb(105 81 53 / 42%)");
  }
  for (const y of [466, 499]) {
    drawBeam(context, 0, y, GAME_WIDTH, y, 2, "rgb(105 81 53 / 38%)");
  }

  context.fillStyle = "#9c7d55";
  for (const [x, y, radius] of [
    [156, 419, 8],
    [174, 425, 5],
    [784, 418, 7],
    [805, 427, 6],
    [838, 421, 4],
  ]) {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  drawChargedRailNetwork(context);
}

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
  if (event.button !== 0 || !gameState.isRunning) return;

  const point = getGamePoint(event);
  const node = findChargedNode(point);
  if (node) {
    if (gameState.levelTwoPuzzleComplete) return;
    selectChargedNode(node.id);
    chargedNodePuzzle.draggingNodeId = node.id;
    chargedNodePuzzle.dragOffset = { x: node.x - point.x, y: node.y - point.y };
    canvas.style.cursor = "grabbing";
  } else {
    isDrawing = true;
    previousPoint = point;
  }
  canvas.setPointerCapture(event.pointerId);
}

function draw(event) {
  const point = getGamePoint(event);
  if (chargedNodePuzzle.draggingNodeId) {
    moveDraggedNode(point);
    return;
  }
  if (!isDrawing) {
    canvas.style.cursor = findChargedNode(point) ? "grab" : "crosshair";
    return;
  }

  drawingContext.beginPath();
  drawingContext.moveTo(previousPoint.x, previousPoint.y);
  drawingContext.lineTo(point.x, point.y);
  const strokeDistance = Math.hypot(
    point.x - previousPoint.x,
    point.y - previousPoint.y,
  );
  const strokeWidth = Number(sizeInput.value) * (GAME_WIDTH / canvas.clientWidth);
  drawingContext.strokeStyle = colorInput.value;
  drawingContext.lineWidth = strokeWidth;
  drawingContext.lineCap = "round";
  drawingContext.lineJoin = "round";
  drawingContext.stroke();
  previousPoint = point;
  consumePlaster(strokeDistance * strokeWidth);
}

function updateGame(deltaTime) {
  if (!gameState.isRunning || gameState.levelTwoComplete || gameState.isGameOver) return;

  updateBellows(deltaTime);
  updateFailureConditions(deltaTime);
  if (gameState.isGameOver) return;
  if (gameState.guidedPractice.active) return;

  if (gameState.level === 2) {
    updatePlasterDrying(deltaTime);
    if (gameState.levelTwoComplete) return;
    if (gameState.levelTwoPuzzleComplete) {
      updateTemperatureMaintenance(deltaTime);
      return;
    }

    gameState.levelTwoTimeRemaining -= deltaTime;
    if (gameState.levelTwoTimeRemaining <= 0) {
      resetLevelTwoAfterTimeout();
      return;
    }

    const remainingSeconds = Math.ceil(gameState.levelTwoTimeRemaining);
    const timerText = formatTime(remainingSeconds);
    if (timerValue.textContent !== timerText) timerValue.textContent = timerText;
    return;
  }

  gameState.elapsedTime += deltaTime;
  updatePlasterDrying(deltaTime);
  const elapsedSeconds = Math.floor(gameState.elapsedTime);
  if (elapsedSeconds !== displayedElapsedSeconds) {
    timerValue.textContent = formatTime(elapsedSeconds);
    displayedElapsedSeconds = elapsedSeconds;
  }
}

function updateFailureConditions(deltaTime) {
  const isOverheating = hearthSystem.hearths.some(
    (hearth) => hearth.temperature >= OVERHEAT_TEMPERATURE,
  );
  gameState.overheatTime = isOverheating ? gameState.overheatTime + deltaTime : 0;
  if (gameState.overheatTime >= OVERHEAT_DURATION) {
    showGameOver("overheating");
    return;
  }

  const allHearthsTooCold = hearthSystem.hearths.every(
    (hearth) => hearth.temperature < COOLING_FAILURE_TEMPERATURE,
  );
  gameState.coolingFailureTime = allHearthsTooCold
    ? gameState.coolingFailureTime + deltaTime
    : 0;
  if (gameState.coolingFailureTime >= COOLING_FAILURE_DURATION) {
    showGameOver("cooling");
  }
}

function showGameOver(reason) {
  if (gameState.isGameOver) return;

  const messages = {
    overheating: `A hearth stayed at or above ${OVERHEAT_TEMPERATURE}°C for ${OVERHEAT_DURATION} seconds.`,
    cooling: `All hearths stayed below ${COOLING_FAILURE_TEMPERATURE}°C for ${COOLING_FAILURE_DURATION} seconds.`,
    plaster: "Your plaster supply is exhausted.",
  };
  setBellowsPumping(false);
  gameState.isGameOver = true;
  gameState.isRunning = false;
  gameState.isPaused = false;
  isDrawing = false;
  previousPoint = null;
  chargedNodePuzzle.draggingNodeId = null;
  startScreen.hidden = true;
  pauseScreen.hidden = true;
  gameOverMessage.textContent = `${messages[reason]} Restart to try again.`;
  gameOverScreen.hidden = false;
  gameApp.inert = true;
  playSoundEffect("gameOver");
  showFeedback("Restoration halted. Restart the level to try again.");
  gameOverRestartButton.focus();
}

function renderGame(timestamp) {
  const animationTime = timestamp / 1000;
  context.setTransform(
    canvas.width / GAME_WIDTH,
    0,
    0,
    canvas.height / GAME_HEIGHT,
    0,
    0,
  );
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.drawImage(environmentLayer, 0, 0);
  drawBellows(context, gameState.bellows.compression, animationTime, gameState.bellows.isPumping);
  drawHearthNetwork(context, animationTime);
  context.drawImage(drawingLayer, 0, 0);
  drawChargedNodes(context);
}

function gameLoop(timestamp) {
  const deltaTime = lastFrameTime
    ? Math.min((timestamp - lastFrameTime) / 1000, 0.1)
    : 0;
  lastFrameTime = timestamp;

  updateGame(deltaTime);
  renderGame(timestamp);
  window.requestAnimationFrame(gameLoop);
}

function updateBellows(deltaTime) {
  const bellows = gameState.bellows;
  const previousCompression = bellows.compression;
  let compressionStroke = 0;

  if (bellows.isPumping) {
    const cycleDuration = 1.2;
    bellows.cycleTime = (bellows.cycleTime + deltaTime) % cycleDuration;
    bellows.compression = (1 - Math.cos((bellows.cycleTime / cycleDuration) * Math.PI * 2)) / 2;

    compressionStroke = Math.max(0, bellows.compression - previousCompression);
  } else {
    bellows.compression = Math.max(0, bellows.compression - deltaTime * 2.5);
  }

  const pressureGain = compressionStroke * 80;
  const pressureLossRate = bellows.isPumping ? 6 : 20;
  gameState.plasterPressure = Math.max(
    0,
    Math.min(100, gameState.plasterPressure + pressureGain - pressureLossRate * deltaTime),
  );
  const pressureText = `${Math.round(gameState.plasterPressure)}%`;
  if (plasterPressureValue.textContent !== pressureText) {
    plasterPressureValue.textContent = pressureText;
  }
  if (
    gameState.guidedPractice.active
    && !gameState.guidedPractice.pressureReached
    && gameState.plasterPressure >= GUIDED_PRESSURE_TARGET
  ) {
    gameState.guidedPractice.pressureReached = true;
    updateGuidedPracticeMessage();
  }

  hearthSystem.hearths.forEach((hearth, index) => {
    const airflow = 1 - index * 0.18;
    const heatGain = compressionStroke * 35 * airflow;
    const heatLoss = Math.max(0, hearth.temperature - hearthSystem.ambientTemperature)
      * hearthSystem.coolingRate
      * deltaTime;
    hearth.temperature = Math.max(
      hearthSystem.ambientTemperature,
      Math.min(hearthSystem.maxTemperature, hearth.temperature + heatGain - heatLoss),
    );
  });

  hearthReadoutElapsed += deltaTime;
  if (hearthReadoutElapsed >= 0.1) {
    updateHearthReadouts();
    hearthReadoutElapsed = 0;
  }
}

function updatePlasterDrying(deltaTime) {
  const averageTemperature = hearthSystem.hearths.reduce(
    (total, hearth) => total + hearth.temperature,
    0,
  ) / hearthSystem.hearths.length;
  const heatDrive = Math.max(
    0,
    (averageTemperature - hearthSystem.ambientTemperature)
      / (hearthSystem.maxTemperature - hearthSystem.ambientTemperature),
  );
  const pressureDrive = gameState.plasterPressure / 100;
  const dryingRate = 0.3 * (0.5 + heatDrive * 1.5) * (1 + pressureDrive * 2);

  gameState.plasterDryness = Math.min(
    100,
    gameState.plasterDryness + dryingRate * deltaTime,
  );
  const drynessText = getPlasterConditionText();
  if (plasterValue.textContent !== drynessText) plasterValue.textContent = drynessText;
}

function consumePlaster(area) {
  gameState.plasterSupply = Math.max(
    0,
    gameState.plasterSupply - area * PLASTER_USE_RATE,
  );
  plasterSupplyValue.textContent = `${gameState.plasterSupply.toFixed(1)}%`;
  if (gameState.plasterSupply === 0) showGameOver("plaster");
}

function findChargedNode(point) {
  return [...getActiveNodes()].reverse().find((node) => {
    const deltaX = point.x - node.x;
    const deltaY = point.y - node.y;
    return deltaX * deltaX + deltaY * deltaY <= 24 * 24;
  });
}

function findAvailableRail(point, nodeId) {
  let closestRail = null;
  const dryingProgress = gameState.plasterDryness / 100;
  let closestDistance = chargedNodePuzzle.snapDistance
    - (chargedNodePuzzle.snapDistance - chargedNodePuzzle.minimumSnapDistance) * dryingProgress;
  const node = getActiveNodes().find((item) => item.id === nodeId);
  const reachableRails = findReachableRails(node.railId);

  for (const rail of chargedNodePuzzle.rails) {
    if (!canNodeUseRail(node, rail, reachableRails)) continue;

    const distance = Math.hypot(point.x - rail.x, point.y - rail.y);
    if (distance <= closestDistance) {
      closestRail = rail;
      closestDistance = distance;
    }
  }

  return closestRail;
}

function canNodeUseRail(node, rail, reachableRails) {
  if (!reachableRails.has(rail.id)) return false;

  const railsById = new Map(
    chargedNodePuzzle.rails.map((item) => [item.id, item]),
  );
  return !getActiveNodes().some((otherNode) => {
    if (otherNode.id === node.id) return false;

    const otherRail = railsById.get(otherNode.railId);
    const occupiesSocket = otherNode.railId === rail.id;
    const sameChargeOnSegment = otherNode.charge === node.charge
      && otherRail.segmentId === rail.segmentId;
    const nodeCollision = Math.hypot(rail.x - otherNode.x, rail.y - otherNode.y)
      < chargedNodePuzzle.collisionDistance;
    return occupiesSocket || sameChargeOnSegment || nodeCollision;
  });
}

function findReachableRails(startRailId) {
  const reachableRails = new Set([startRailId]);
  const pendingRails = [startRailId];

  while (pendingRails.length > 0) {
    const currentRailId = pendingRails.shift();
    for (const [firstId, secondId] of chargedNodePuzzle.connections) {
      const neighborId = firstId === currentRailId
        ? secondId
        : secondId === currentRailId
          ? firstId
          : null;
      if (neighborId && !reachableRails.has(neighborId)) {
        reachableRails.add(neighborId);
        pendingRails.push(neighborId);
      }
    }
  }

  return reachableRails;
}

function moveSelectedNode(direction) {
  const node = getActiveNodes().find(
    (item) => item.id === chargedNodePuzzle.selectedNodeId,
  );
  if (!node) return;

  const currentRail = chargedNodePuzzle.rails.find((rail) => rail.id === node.railId);
  const reachableRails = findReachableRails(currentRail.id);
  const neighborIds = chargedNodePuzzle.connections
    .map(([firstId, secondId]) => (
      firstId === currentRail.id
        ? secondId
        : secondId === currentRail.id
          ? firstId
          : null
    ))
    .filter(Boolean);
  const candidates = neighborIds
    .map((railId) => chargedNodePuzzle.rails.find((rail) => rail.id === railId))
    .filter((rail) => {
      const deltaX = rail.x - currentRail.x;
      const deltaY = rail.y - currentRail.y;
      return (direction.x && Math.sign(deltaX) === direction.x && deltaY === 0)
        || (direction.y && Math.sign(deltaY) === direction.y && deltaX === 0);
    })
    .sort((first, second) => (
      Math.hypot(first.x - currentRail.x, first.y - currentRail.y)
      - Math.hypot(second.x - currentRail.x, second.y - currentRail.y)
    ));

  for (const rail of candidates) {
    if (!canNodeUseRail(node, rail, reachableRails)) continue;

    node.railId = rail.id;
    node.x = rail.x;
    node.y = rail.y;
    updateNodePuzzleProgress();
    return;
  }
}

function moveDraggedNode(point) {
  const node = getActiveNodes().find(
    (item) => item.id === chargedNodePuzzle.draggingNodeId,
  );
  const nextX = point.x + chargedNodePuzzle.dragOffset.x;
  const nextY = point.y + chargedNodePuzzle.dragOffset.y;
  const collides = getActiveNodes().some((otherNode) => {
    if (otherNode.id === node.id) return false;
    return Math.hypot(nextX - otherNode.x, nextY - otherNode.y)
      < chargedNodePuzzle.collisionDistance;
  });

  if (!collides) {
    node.x = nextX;
    node.y = nextY;
  }
}

function stopDrawing(event) {
  if (chargedNodePuzzle.draggingNodeId) {
    const node = getActiveNodes().find(
      (item) => item.id === chargedNodePuzzle.draggingNodeId,
    );
    if (event.type === "pointerup") moveDraggedNode(getGamePoint(event));

    const rail = event.type === "pointerup"
      ? findAvailableRail({ x: node.x, y: node.y }, node.id)
      : null;
    const destination = rail
      || chargedNodePuzzle.rails.find((item) => item.id === node.railId);
    node.railId = destination.id;
    node.x = destination.x;
    node.y = destination.y;
    chargedNodePuzzle.draggingNodeId = null;
    updateNodePuzzleProgress();
  }

  isDrawing = false;
  previousPoint = null;
  canvas.style.cursor = "crosshair";
}

function startGame() {
  gameState.isRunning = true;
  gameState.hasStarted = true;
  gameState.isPaused = false;
  startScreen.hidden = true;
  pauseScreen.hidden = true;
  gameOverScreen.hidden = true;
  gameApp.inert = false;
  selectChargedNode(getActiveNodes()[0].id);
  startAudio();
  showFeedback("Restoration underway.");
  canvas.focus();
}

function cancelCanvasInteraction() {
  if (chargedNodePuzzle.draggingNodeId) {
    const node = getActiveNodes().find(
      (item) => item.id === chargedNodePuzzle.draggingNodeId,
    );
    const rail = chargedNodePuzzle.rails.find((item) => item.id === node.railId);
    node.x = rail.x;
    node.y = rail.y;
    chargedNodePuzzle.draggingNodeId = null;
  }
  isDrawing = false;
  previousPoint = null;
  canvas.style.cursor = "crosshair";
}

function pauseGame() {
  if (!gameState.isRunning) return;

  setBellowsPumping(false);
  cancelCanvasInteraction();
  gameState.isRunning = false;
  gameState.isPaused = true;
  gameApp.inert = true;
  pauseScreen.hidden = false;
  playSoundEffect("pause");
  showFeedback("Game paused.");
  resumeButton.focus();
}

function resumeGame() {
  if (!gameState.isPaused) return;

  gameState.isPaused = false;
  gameState.isRunning = true;
  gameApp.inert = false;
  pauseScreen.hidden = true;
  playSoundEffect("resume");
  showFeedback("Game resumed.");
  canvas.focus();
}

function restartGame() {
  if (!gameState.hasStarted) return;

  cancelCanvasInteraction();
  drawingContext.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  gameState.isRunning = true;
  gameState.isPaused = false;
  startScreen.hidden = true;
  pauseScreen.hidden = true;
  gameOverScreen.hidden = true;
  gameApp.inert = false;
  gameState.isGameOver = false;
  if (gameState.level === 2) {
    startLevelTwo();
  } else {
    initializeGameState();
    selectChargedNode(getActiveNodes()[0].id);
  }
  playSoundEffect("restart");
  showFeedback(`Level ${gameState.level} restarted.`);
  canvas.focus();
}

function handleCanvasKeyDown(event) {
  if (!gameState.isRunning || gameState.levelTwoPuzzleComplete) return;

  const key = event.key.toLowerCase();
  const nodeIndex = Number(key) - 1;
  const activeNodes = getActiveNodes();
  if (Number.isInteger(nodeIndex) && activeNodes[nodeIndex]) {
    selectChargedNode(activeNodes[nodeIndex].id);
    event.preventDefault();
    return;
  }

  const directions = {
    arrowleft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
    arrowup: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
  };
  const direction = directions[key];
  if (!direction) return;

  event.preventDefault();
  moveSelectedNode(direction);
}

function handleGameKeyDown(event) {
  if (event.repeat || event.target instanceof HTMLInputElement) return;

  const key = event.key.toLowerCase();
  if (key === "p") {
    if (gameState.isRunning) pauseGame();
    else if (gameState.isPaused) resumeGame();
    event.preventDefault();
  } else if (key === "r" && gameState.hasStarted) {
    restartGame();
    event.preventDefault();
  } else if (key === "m" && gameState.hasStarted) {
    toggleAudio();
    event.preventDefault();
  }
}

function setBellowsPumping(isPumping) {
  if (!gameState.isRunning || gameState.levelTwoComplete) return;

  const wasPumping = gameState.bellows.isPumping;
  if (isPumping && !gameState.bellows.isPumping) {
    gameState.bellows.cycleTime = 0;
  }
  gameState.bellows.isPumping = isPumping;
  bellowsControl.setAttribute("aria-pressed", String(isPumping));
  bellowsStatus.textContent = isPumping ? "Pumping" : "Resting";
  if (!wasPumping && isPumping) playSoundEffect("pump");
  if (wasPumping && !isPumping) playSoundEffect("release");
  if (wasPumping && !isPumping) completeGuidedPractice();
}

function startBellowsPump(event) {
  if (event.button !== 0 || !gameState.isRunning || gameState.levelTwoComplete) return;

  bellowsControl.setPointerCapture(event.pointerId);
  setBellowsPumping(true);
  event.preventDefault();
}

function handleBellowsKeyDown(event) {
  if ((event.code === "Space" || event.code === "Enter") && !event.repeat) {
    event.preventDefault();
    setBellowsPumping(true);
  }
}

function handleBellowsKeyUp(event) {
  if (event.code === "Space" || event.code === "Enter") {
    event.preventDefault();
    setBellowsPumping(false);
  }
}

sizeInput.addEventListener("input", () => {
  sizeValue.value = sizeInput.value;
  sizeValue.textContent = sizeInput.value;
});

initializeAudioControl();
soundToggle.addEventListener("click", toggleAudio);
canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("keydown", handleCanvasKeyDown);
playButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
restartButton.addEventListener("click", restartGame);
resumeButton.addEventListener("click", resumeGame);
pauseRestartButton.addEventListener("click", restartGame);
gameOverRestartButton.addEventListener("click", restartGame);
bellowsControl.addEventListener("pointerdown", startBellowsPump);
bellowsControl.addEventListener("pointerup", () => setBellowsPumping(false));
bellowsControl.addEventListener("pointercancel", () => setBellowsPumping(false));
bellowsControl.addEventListener("lostpointercapture", () => setBellowsPumping(false));
bellowsControl.addEventListener("keydown", handleBellowsKeyDown);
bellowsControl.addEventListener("keyup", handleBellowsKeyUp);
window.addEventListener("blur", () => setBellowsPumping(false));
window.addEventListener("keydown", handleGameKeyDown);
clearButton.addEventListener("click", () => {
  drawingContext.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
});
window.addEventListener("resize", resizeCanvas);

drawRenaissanceEnvironment(environmentContext);
initializeGameState();
resizeCanvas();
window.requestAnimationFrame(gameLoop);
