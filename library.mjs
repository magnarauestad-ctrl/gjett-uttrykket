import { createLibraryIcon } from "./illustration.mjs";
import { CATEGORIES, loadSettings, saveSettings } from "./settings.mjs";

const $ = id => document.getElementById(id);
const loaded = loadSettings();
const settings = loaded.settings;

function setStorageNote(message) {
  $("storage-note").textContent = message;
}

function persistSettings() {
  const error = saveSettings(settings);
  setStorageNote(error || "Endringene er lagret automatisk på denne enheten.");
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

function renderLibrary() {
  const container = $("library-sections");
  container.replaceChildren();
  for (const category of CATEGORIES) {
    const section = document.createElement("section");
    section.className = "library-category";
    const header = document.createElement("div");
    header.className = "category-header";
    const heading = document.createElement("h3");
    heading.textContent = category.label;
    const count = document.createElement("span");
    count.className = "category-count";
    count.textContent = `${settings.library[category.key].length} valg`;
    header.append(heading, count);

    const list = document.createElement("ul");
    list.className = "item-list";
    settings.library[category.key].forEach((value, index) => {
      const item = document.createElement("li");
      item.className = "item-chip";
      item.append(createLibraryIcon(category.key, value));
      const text = document.createElement("span");
      text.textContent = value;
      item.append(text, createIconButton(`Fjern ${value}`, () => {
        settings.library[category.key].splice(index, 1);
        renderLibrary();
        persistSettings();
      }));
      list.append(item);
    });

    const form = document.createElement("form");
    form.className = "category-add";
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 60;
    input.placeholder = category.placeholder;
    input.setAttribute("aria-label", category.placeholder);
    const button = document.createElement("button");
    button.type = "submit";
    button.className = "secondary";
    button.textContent = "Legg til";
    form.append(input, button);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      const duplicate = settings.library[category.key].some(item =>
        item.toLocaleLowerCase("no") === value.toLocaleLowerCase("no")
      );
      if (duplicate) {
        input.setCustomValidity("Dette valget finnes allerede.");
        input.reportValidity();
        input.setCustomValidity("");
        return;
      }
      if (settings.library[category.key].length >= 200) {
        setStorageNote("Hver kategori kan inneholde maksimalt 200 valg.");
        return;
      }
      settings.library[category.key].push(value);
      renderLibrary();
      persistSettings();
      const currentSection = container.querySelector(`[data-category="${category.key}"]`);
      currentSection?.querySelector(".category-add input")?.focus();
    });

    section.dataset.category = category.key;
    section.append(header, list, form);
    container.append(section);
  }
}

if (loaded.error) setStorageNote(loaded.error);
if (loaded.migrated) {
  const error = saveSettings(settings);
  if (error) setStorageNote(error);
}
renderLibrary();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch(error => {
    setStorageNote(`Frakoblet bruk kunne ikke aktiveres: ${error.message}`);
  });
}
