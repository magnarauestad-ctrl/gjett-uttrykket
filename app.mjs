import {
  drawPrompt,
  formatDuration,
  formatPhrase,
  getWinningTeamIndices,
  nextTeamIndex
} from "./game-logic.mjs";
import { createSceneIllustration } from "./illustration.mjs";
import {
  getLibraryForAudiences,
  getLibraryImage,
  loadPromptHistory,
  loadSettings,
  MAX_PROMPT_HISTORY,
  savePromptHistory,
  saveSettings
} from "./settings.mjs";

const $ = id => document.getElementById(id);
const loadedSettings = loadSettings();
const settings = loadedSettings.settings;
const loadedPromptHistory = loadPromptHistory(settings.library);
let teams = settings.teams.slice();
let teamTimesMs = [];
let roundsCompleted = [];
let currentTeam = 0;
let roundsPerTeam = settings.roundsPerTeam;
let timerHandle = null;
let turnStartedAt = null;
let activePrompt = null;
let usedPromptKeys = new Set();
let recentPrompts = loadedPromptHistory.history;
let roundFinished = false;

function showSetupMessage(message = "") {
  $("setup-message").textContent = message;
}

function setStorageNote(message) {
  $("storage-note").textContent = message;
}

function saveData() {
  settings.teams = teams;
  settings.roundsPerTeam = roundsPerTeam;
  setStorageNote(saveSettings(settings));
}

function createIconButton(label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  button.textContent = "×";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", action);
  return button;
}

function renderTeams() {
  const list = $("teams-list");
  list.replaceChildren();
  teams.forEach((team, index) => {
    const item = document.createElement("li");
    item.className = "team-item";
    const name = document.createElement("input");
    name.type = "text";
    name.className = "team-name-input";
    name.value = team;
    name.maxLength = 24;
    name.autocomplete = "off";
    name.setAttribute("aria-label", `Lagnavn for lag ${index + 1}`);
    name.addEventListener("change", () => {
      const currentName = teams[index];
      const updatedName = name.value.trim();
      if (!updatedName) {
        name.value = currentName;
        showSetupMessage("Lagnavnet kan ikke være tomt.");
        return;
      }
      if (teams.some((existing, teamIndex) =>
        teamIndex !== index && existing.toLocaleLowerCase("no") === updatedName.toLocaleLowerCase("no")
      )) {
        name.value = currentName;
        showSetupMessage("Dette lagnavnet finnes allerede.");
        return;
      }
      if (updatedName !== currentName) {
        teams[index] = updatedName;
        showSetupMessage();
        saveData();
        renderTeams();
      }
    });
    name.addEventListener("keydown", event => {
      if (event.key === "Enter") name.blur();
      if (event.key === "Escape") {
        name.value = teams[index];
        name.blur();
      }
    });
    item.append(name);
    if (teams.length > 2) {
      item.append(createIconButton(`Fjern ${team}`, () => {
        teams.splice(index, 1);
        renderTeams();
        saveData();
      }));
    }
    list.append(item);
  });
}

function renderScoreboard() {
  const board = $("scoreboard");
  board.replaceChildren();
  teams.forEach((team, index) => {
    const item = document.createElement("div");
    item.className = `score-item${index === currentTeam ? " active" : ""}`;
    const name = document.createElement("span");
    name.className = "score-name";
    name.textContent = team;
    const rounds = document.createElement("span");
    rounds.className = "score-rounds";
    rounds.textContent = `${roundsCompleted[index] || 0}/${roundsPerTeam} runder`;
    item.append(name, rounds);
    board.append(item);
  });
  $("game-team-title").textContent = teams[currentTeam];
  $("round-progress").textContent = `Tur ${Math.min((roundsCompleted[currentTeam] || 0) + 1, roundsPerTeam)} av ${roundsPerTeam}`;
}

function displayTime(milliseconds) {
  $("timer").textContent = formatDuration(milliseconds);
}

function makeActionButton(text, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", action);
  return button;
}

function showStartAction() {
  $("round-actions").replaceChildren(
    makeActionButton("Trekk uttrykk og start tiden", "primary", startTurn)
  );
}

function showActiveTurnActions() {
  $("round-actions").replaceChildren(
    makeActionButton("Riktig – hele frasen er gjettet", "primary", finishTurn),
    makeActionButton("Nytt uttrykk (tiden fortsetter)", "secondary", replacePrompt)
  );
}

function showFinishedActions() {
  $("round-actions").replaceChildren(
    makeActionButton("Neste lag", "primary", advanceTeam)
  );
}

function startGame() {
  if (teams.length < 2) {
    showSetupMessage("Legg til minst to lag før dere starter.");
    return;
  }
  const promptLibrary = getLibraryForAudiences(settings);
  if (Object.values(promptLibrary).some(items => items.length === 0)) {
    showSetupMessage("Biblioteket mangler valg for en valgt aldersgruppe. Endre filteret eller aldersmerkingene.");
    return;
  }
  const selectedRounds = Number($("round-count").value);
  if (!Number.isInteger(selectedRounds) || selectedRounds < 1 || selectedRounds > 20) {
    showSetupMessage("Velg mellom 1 og 20 runder per lag.");
    return;
  }
  roundsPerTeam = selectedRounds;
  teamTimesMs = teams.map(() => 0);
  roundsCompleted = teams.map(() => 0);
  currentTeam = 0;
  usedPromptKeys = new Set();
  const promptHistory = loadPromptHistory(settings.library);
  recentPrompts = promptHistory.history;
  if (promptHistory.error) setStorageNote(promptHistory.error);
  roundFinished = false;
  turnStartedAt = null;
  activePrompt = null;
  showSetupMessage();
  $("setup-screen").hidden = true;
  $("game-screen").hidden = false;
  $("game-screen").classList.add("game-active");
  $("round-actions").hidden = false;
  $("round-panel").hidden = false;
  $("results-panel").hidden = true;
  $("back-to-setup").textContent = "Avslutt spillet";
  $("prompt-area").hidden = true;
  $("round-status").textContent = "Klar for neste tur?";
  displayTime(0);
  showStartAction();
  renderScoreboard();
  saveData();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startTurn() {
  if (roundFinished || timerHandle !== null) return;
  if (!drawNewPrompt()) return;
  roundFinished = false;
  turnStartedAt = Date.now();
  displayTime(0);
  $("round-status").textContent = `Forklar uttrykket til ${teams[currentTeam]}!`;
  showActiveTurnActions();
  timerHandle = window.setInterval(() => {
    const elapsed = Math.max(0, Date.now() - turnStartedAt);
    displayTime(elapsed);
  }, 100);
}

function drawNewPrompt() {
  try {
    activePrompt = drawPrompt(getLibraryForAudiences(settings), usedPromptKeys, Math.random, recentPrompts);
  } catch (error) {
    $("round-status").textContent = error.message;
    return false;
  }
  usedPromptKeys.add(activePrompt.key);
  recentPrompts.push(activePrompt);
  if (recentPrompts.length > MAX_PROMPT_HISTORY) recentPrompts.shift();
  const historyError = savePromptHistory(recentPrompts, settings.library);
  if (historyError) setStorageNote(historyError);
  $("prompt-phrase").textContent = formatPhrase(activePrompt);
  const images = {
    people: getLibraryImage(settings, "people", activePrompt.person),
    activities: getLibraryImage(settings, "activities", activePrompt.activity),
    places: getLibraryImage(settings, "places", activePrompt.place)
  };
  $("prompt-illustration").replaceChildren(createSceneIllustration(activePrompt, images));
  const parts = $("prompt-parts");
  parts.replaceChildren();
  for (const value of [activePrompt.person, activePrompt.activity, activePrompt.place]) {
    const part = document.createElement("span");
    part.textContent = value;
    parts.append(part);
  }
  $("prompt-area").hidden = false;
  return true;
}

function replacePrompt() {
  if (timerHandle === null || roundFinished) return;
  if (drawNewPrompt()) {
    $("round-status").textContent = `Nytt uttrykk – tiden fortsetter for ${teams[currentTeam]}.`;
  }
}

function finishTurn() {
  if (roundFinished) return;
  roundFinished = true;
  const elapsed = Math.max(0, Date.now() - turnStartedAt);
  const recordedTime = Math.round(elapsed / 100) * 100;
  if (timerHandle !== null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
  turnStartedAt = null;
  teamTimesMs[currentTeam] += recordedTime;
  roundsCompleted[currentTeam]++;
  displayTime(recordedTime);
  $("round-status").textContent = `Riktig! ${teams[currentTeam]} brukte ${formatDuration(recordedTime)} på turen.`;
  renderScoreboard();
  if (roundsCompleted.every(count => count >= roundsPerTeam)) {
    finishGame();
    return;
  }
  showFinishedActions();
}

function advanceTeam() {
  let nextTeam = currentTeam;
  for (let attempt = 0; attempt < teams.length; attempt++) {
    nextTeam = nextTeamIndex(nextTeam, teams.length);
    if (roundsCompleted[nextTeam] < roundsPerTeam) {
      currentTeam = nextTeam;
      break;
    }
  }
  roundFinished = false;
  activePrompt = null;
  $("prompt-area").hidden = true;
  $("round-status").textContent = "Klar for neste tur?";
  displayTime(0);
  renderScoreboard();
  showStartAction();
}

function finishGame() {
  const winners = getWinningTeamIndices(teamTimesMs);
  $("game-screen").classList.remove("game-active");
  $("round-actions").hidden = true;
  $("round-panel").hidden = true;
  $("results-panel").hidden = false;
  $("back-to-setup").textContent = "Til oppsett";
  $("winner-summary").textContent = winners.length === 1
    ? `${teams[winners[0]]} vinner med kortest samlet tid!`
    : `Uavgjort mellom ${winners.map(index => teams[index]).join(" og ")}!`;
  const results = teams
    .map((team, index) => ({ team, time: teamTimesMs[index], index }))
    .sort((a, b) => a.time - b.time);
  const list = $("final-results");
  list.replaceChildren();
  for (const result of results) {
    const item = document.createElement("li");
    item.textContent = `${result.team} – ${formatDuration(result.time)}`;
    if (winners.includes(result.index)) item.classList.add("winner");
    list.append(item);
  }
}

function endGame() {
  if (timerHandle !== null) window.clearInterval(timerHandle);
  timerHandle = null;
  turnStartedAt = null;
  $("game-screen").classList.remove("game-active");
  $("game-screen").hidden = true;
  $("setup-screen").hidden = false;
  $("round-panel").hidden = false;
  $("results-panel").hidden = true;
  activePrompt = null;
  saveData();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addTeam() {
  const input = $("team-name");
  const name = input.value.trim();
  if (!name) return showSetupMessage("Skriv inn et lagnavn.");
  if (teams.length >= 6) return showSetupMessage("Dere kan ha opptil seks lag.");
  if (teams.some(team => team.toLocaleLowerCase("no") === name.toLocaleLowerCase("no"))) {
    return showSetupMessage("Dette lagnavnet finnes allerede.");
  }
  teams.push(name);
  input.value = "";
  showSetupMessage();
  renderTeams();
  saveData();
}

$("add-team").addEventListener("click", addTeam);
$("team-name").addEventListener("keydown", event => {
  if (event.key === "Enter") addTeam();
});
$("round-count").addEventListener("change", () => {
  const value = Number($("round-count").value);
  if (Number.isInteger(value) && value >= 1 && value <= 20) {
    roundsPerTeam = value;
    settings.roundsPerTeam = value;
    saveData();
  }
});
$("round-count").addEventListener("input", () => {
  const value = Number($("round-count").value);
  if (Number.isInteger(value) && value >= 1 && value <= 20) {
    roundsPerTeam = value;
    settings.roundsPerTeam = value;
    saveData();
  }
});
$("audience-filter").addEventListener("change", () => {
  settings.activeAudiences = [...$("audience-filter").querySelectorAll('input[type="checkbox"]:checked')]
    .map(input => input.value);
  saveData();
  showSetupMessage();
});
$("start-game").addEventListener("click", startGame);
$("back-to-setup").addEventListener("click", endGame);

renderTeams();
$("round-count").value = String(roundsPerTeam);
$("audience-filter").querySelectorAll('input[type="checkbox"]').forEach(input => {
  input.checked = settings.activeAudiences.includes(input.value);
});
if (loadedSettings.error) setStorageNote(loadedSettings.error);
if (loadedSettings.migrated) setStorageNote(saveSettings(settings));
if (loadedPromptHistory.error) setStorageNote(loadedPromptHistory.error);
const librarySummary = Object.values(settings.library).map(items => items.length);
$("library-summary").textContent = `${librarySummary[0]} personer · ${librarySummary[1]} aktiviteter · ${librarySummary[2]} steder`;
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch(error => {
    setStorageNote(`Frakoblet bruk kunne ikke aktiveres: ${error.message}`);
  });
}
