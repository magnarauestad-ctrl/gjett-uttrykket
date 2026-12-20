import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS,
  getLibraryForAudiences,
  getLibraryImage,
  loadPromptHistory,
  loadSettings,
  MAX_PROMPT_HISTORY,
  PROMPT_HISTORY_STORAGE_KEY,
  savePromptHistory,
  STORAGE_KEY
} from "./settings.mjs";

function loadWithStoredSettings(storedSettings) {
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem(key) {
        return key === STORAGE_KEY ? JSON.stringify(storedSettings) : null;
      }
    }
  });

  try {
    return loadSettings();
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  }
}

function withLocalStorage(initialValues, callback) {
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map(Object.entries(initialValues));
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem(key) {
        return values.get(key) ?? null;
      },
      setItem(key, value) {
        values.set(key, String(value));
      }
    }
  });

  try {
    return callback(values);
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, "localStorage", previousStorage);
    else delete globalThis.localStorage;
  }
}

test("default people are named characters rather than generic roles", () => {
  const people = DEFAULT_SETTINGS.library.people;
  assert.ok(people.includes("Bluey"));
  assert.ok(people.includes("Kaptein Sabeltann"));
  assert.ok(people.includes("Karsten fra Karsten og Petra"));
  assert.ok(!["Troll", "Heks", "Superhelt", "Astronaut"].some(name => people.includes(name)));
});

test("the expanded default library includes new choices across all categories", () => {
  assert.ok(DEFAULT_SETTINGS.library.activities.includes("spiller volleyball"));
  assert.ok(DEFAULT_SETTINGS.library.places.includes("i en badstue"));
});

test("library version 3 migration adds new defaults and preserves custom choices", () => {
  const result = loadWithStoredSettings({
    library: {
      people: ["Min egen figur"],
      activities: ["min egen aktivitet"],
      places: ["mitt eget sted"]
    },
    libraryVersion: 3
  });

  assert.equal(result.migrated, true);
  assert.equal(result.settings.libraryVersion, 4);
  assert.ok(result.settings.library.people.includes("Min egen figur"));
  assert.ok(result.settings.library.people.includes("Karsten fra Karsten og Petra"));
  assert.ok(result.settings.library.activities.includes("min egen aktivitet"));
  assert.ok(result.settings.library.activities.includes("spiller volleyball"));
  assert.ok(result.settings.library.places.includes("mitt eget sted"));
  assert.ok(result.settings.library.places.includes("i en badstue"));
});

test("prompt history is capped and ignores choices removed from the library", () => {
  const library = {
    people: Array.from({ length: MAX_PROMPT_HISTORY + 2 }, (_, index) => `Figur ${index}`),
    activities: ["danser"],
    places: ["på stranden"]
  };
  const history = library.people.map(person => ({
    person,
    activity: "danser",
    place: "på stranden"
  }));
  history.push({ person: "Fjernet figur", activity: "danser", place: "på stranden" });

  withLocalStorage({}, values => {
    assert.equal(savePromptHistory(history, library), "");
    const loaded = loadPromptHistory(library);
    assert.equal(loaded.error, "");
    assert.equal(loaded.history.length, MAX_PROMPT_HISTORY);
    assert.equal(loaded.history[0].person, "Figur 2");
    assert.ok(!loaded.history.some(prompt => prompt.person === "Fjernet figur"));
    assert.ok(values.has(PROMPT_HISTORY_STORAGE_KEY));
  });
});

test("library version 2 migration replaces generic defaults and preserves custom entries", () => {
  const result = loadWithStoredSettings({
    library: {
      people: ["Pippi Langstrømpe", "Troll", "Heks", "Egen figur"],
      activities: DEFAULT_SETTINGS.library.activities,
      places: DEFAULT_SETTINGS.library.places
    },
    libraryImages: {
      people: {
        "egen figur": "data:image/jpeg;base64,AA==",
        troll: "data:image/jpeg;base64,AA=="
      }
    },
    teams: ["Lag 1", "Lag 2"],
    roundsPerTeam: 3,
    libraryVersion: 2
  });

  assert.equal(result.migrated, true);
  assert.equal(result.settings.libraryVersion, 4);
  assert.ok(result.settings.library.people.includes("Egen figur"));
  assert.ok(result.settings.library.people.includes("Bluey"));
  assert.ok(!result.settings.library.people.includes("Troll"));
  assert.ok(!result.settings.library.people.includes("Heks"));
  assert.equal(getLibraryImage(result.settings, "people", "Egen figur"), "data:image/jpeg;base64,AA==");
  assert.equal(getLibraryImage(result.settings, "people", "Troll"), "");
});

test("age filters include all-ages entries and items for every selected group", () => {
  const settings = {
    library: {
      people: ["Barn-figur", "Voksen-figur", "Alle"],
      activities: ["danser"],
      places: ["på stranden"]
    },
    libraryAudiences: {
      people: {
        "barn-figur": "children",
        "voksen-figur": "adults"
      },
      activities: {},
      places: {}
    },
    activeAudiences: ["children"]
  };

  assert.deepEqual(getLibraryForAudiences(settings).people, ["Barn-figur", "Alle"]);
  settings.activeAudiences = ["children", "adults"];
  assert.deepEqual(getLibraryForAudiences(settings).people, ["Barn-figur", "Voksen-figur", "Alle"]);
  settings.activeAudiences = [];
  assert.deepEqual(getLibraryForAudiences(settings).people, settings.library.people);
});

test("accessibility preferences restore only valid boolean values", () => {
  const result = loadWithStoredSettings({
    accessibility: {
      largeText: true,
      highContrast: "yes",
      reducedMotion: true
    },
    audio: {
      enabled: false,
      stressCue: "yes"
    },
    libraryVersion: 4
  });

  assert.deepEqual(result.settings.accessibility, {
    largeText: true,
    highContrast: false,
    reducedMotion: true
  });
  assert.deepEqual(result.settings.audio, {
    enabled: false,
    stressCue: true
  });
});

test("stored age groups are validated and stale item tags are removed", () => {
  const result = loadWithStoredSettings({
    library: {
      people: ["Barn-figur", "Voksen-figur", "Feilmerket figur"],
      activities: ["danser"],
      places: ["på stranden"]
    },
    libraryAudiences: {
      people: {
        "barn-figur": "children",
        "voksen-figur": "adults",
        "ukjent": "children",
        "feilmerket figur": "not-an-age-group"
      }
    },
    activeAudiences: ["children", "unknown", "children"],
    libraryVersion: 3
  });

  assert.deepEqual(result.settings.activeAudiences, ["children"]);
  assert.deepEqual(result.settings.libraryAudiences.people, {
    "barn-figur": "children",
    "voksen-figur": "adults"
  });
});
