import { createLibraryIcon } from "./illustration.mjs";
import {
  AUDIENCES,
  CATEGORIES,
  getLibraryImage,
  libraryImageKey,
  loadSettings,
  MAX_LIBRARY_IMAGE_DATA_URL_LENGTH,
  MAX_LIBRARY_IMAGES_TOTAL_LENGTH,
  saveSettings
} from "./settings.mjs";

const $ = id => document.getElementById(id);
const loaded = loadSettings();
const settings = loaded.settings;

function setStorageNote(message) {
  $("storage-note").textContent = message;
}

function persistSettings() {
  const error = saveSettings(settings);
  setStorageNote(error || "Endringene er lagret automatisk på denne enheten.");
  return error;
}

function compressImage(file) {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Velg en bildefil."));
  }
  if (file.size > 10 * 1024 * 1024) {
    return Promise.reject(new Error("Bildet må være mindre enn 10 MB."));
  }

  return new Promise((resolve, reject) => {
    const source = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(source);
      const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
      if (!longestSide) {
        reject(new Error("Bildet har ugyldige dimensjoner."));
        return;
      }
      const scale = Math.min(1, 480 / longestSide);
      const width = Math.max(1, Math.round(image.naturalWidth * scale));
      const height = Math.max(1, Math.round(image.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Nettleseren kunne ikke behandle bildet."));
        return;
      }
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      let dataUrl;
      try {
        dataUrl = canvas.toDataURL("image/jpeg", 0.76);
        if (dataUrl.length > MAX_LIBRARY_IMAGE_DATA_URL_LENGTH) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.5);
        }
      } catch (error) {
        reject(new Error(`Bildet kunne ikke komprimeres: ${error.message}`));
        return;
      }
      if (dataUrl.length > MAX_LIBRARY_IMAGE_DATA_URL_LENGTH) {
        reject(new Error("Bildet ble for stort etter komprimering. Prøv en mindre bildefil."));
        return;
      }
      resolve(dataUrl);
    };
    image.onerror = () => {
      URL.revokeObjectURL(source);
      reject(new Error("Bildet kunne ikke åpnes i nettleseren."));
    };
    image.src = source;
  });
}

function totalLibraryImageLength() {
  return Object.values(settings.libraryImages)
    .flatMap(images => Object.values(images))
    .reduce((total, image) => total + image.length, 0);
}

async function saveLibraryImage(category, value, file) {
  const itemKey = libraryImageKey(value);
  try {
    const dataUrl = await compressImage(file);
    const images = settings.libraryImages[category];
    const previousImage = images[itemKey] || "";
    if (totalLibraryImageLength() - previousImage.length + dataUrl.length > MAX_LIBRARY_IMAGES_TOTAL_LENGTH) {
      setStorageNote("Bildefilene bruker for mye plass. Fjern et bilde før du legger til et nytt.");
      return;
    }
    images[itemKey] = dataUrl;
    const error = persistSettings();
    if (error) {
      if (previousImage) images[itemKey] = previousImage;
      else delete images[itemKey];
      return;
    }
    renderLibrary();
  } catch (error) {
    setStorageNote(`Bildet kunne ikke lagres: ${error.message}`);
  }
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
      const image = getLibraryImage(settings, category.key, value);
      if (image) {
        const preview = document.createElement("img");
        preview.className = "library-icon library-photo";
        preview.src = image;
        preview.alt = "";
        preview.loading = "lazy";
        item.append(preview);
      } else {
        item.append(createLibraryIcon(category.key, value));
      }
      const text = document.createElement("span");
      text.textContent = value;
      const audienceSelect = document.createElement("select");
      audienceSelect.className = "audience-select";
      audienceSelect.setAttribute("aria-label", `Aldersgruppe for ${value}`);
      const allAges = document.createElement("option");
      allAges.value = "all";
      allAges.textContent = "Alle aldre";
      audienceSelect.append(allAges);
      for (const audience of AUDIENCES) {
        const option = document.createElement("option");
        option.value = audience.key;
        option.textContent = audience.label;
        audienceSelect.append(option);
      }
      audienceSelect.value = settings.libraryAudiences[category.key][libraryImageKey(value)] || "all";
      audienceSelect.addEventListener("change", () => {
        const itemKey = libraryImageKey(value);
        if (audienceSelect.value === "all") delete settings.libraryAudiences[category.key][itemKey];
        else settings.libraryAudiences[category.key][itemKey] = audienceSelect.value;
        persistSettings();
      });
      const imageInput = document.createElement("input");
      imageInput.type = "file";
      imageInput.accept = "image/*";
      imageInput.hidden = true;
      imageInput.setAttribute("aria-label", `Velg bilde for ${value}`);
      imageInput.addEventListener("change", async () => {
        const file = imageInput.files?.[0];
        if (file) await saveLibraryImage(category.key, value, file);
        imageInput.value = "";
      });
      const imageButton = document.createElement("button");
      imageButton.type = "button";
      imageButton.className = "image-picker-button";
      imageButton.textContent = image ? "Bytt" : "Bilde";
      imageButton.setAttribute("aria-label", `${image ? "Bytt" : "Velg"} bilde for ${value}`);
      imageButton.addEventListener("click", () => imageInput.click());
      item.append(text, audienceSelect, imageButton, imageInput);
      if (image) {
        const removeImageButton = document.createElement("button");
        removeImageButton.type = "button";
        removeImageButton.className = "image-picker-button";
        removeImageButton.textContent = "Fjern bilde";
        removeImageButton.setAttribute("aria-label", `Fjern bilde for ${value}`);
        removeImageButton.addEventListener("click", () => {
          delete settings.libraryImages[category.key][libraryImageKey(value)];
          renderLibrary();
          persistSettings();
        });
        item.append(removeImageButton);
      }
      item.append(createIconButton(`Fjern ${value}`, () => {
        delete settings.libraryImages[category.key][libraryImageKey(value)];
        delete settings.libraryAudiences[category.key][libraryImageKey(value)];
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
