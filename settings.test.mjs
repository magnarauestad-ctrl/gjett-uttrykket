import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SETTINGS,
  getLibraryForAudiences,
  getLibraryImage,
  loadSettings,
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

test("default people are named characters rather than generic roles", () => {
  const people = DEFAULT_SETTINGS.library.people;
  assert.ok(people.includes("Bluey"));
  assert.ok(people.includes("Kaptein Sabeltann"));
  assert.ok(!["Troll", "Heks", "Superhelt", "Astronaut"].some(name => people.includes(name)));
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
  assert.equal(result.settings.libraryVersion, 3);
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
