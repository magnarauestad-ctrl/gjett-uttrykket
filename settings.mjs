export const STORAGE_KEY = "gjett-uttrykket-v1";

export const CATEGORIES = [
  { key: "people", label: "Personer og figurer", placeholder: "Legg til en person eller figur" },
  { key: "activities", label: "Aktiviteter", placeholder: "Legg til en aktivitet" },
  { key: "places", label: "Steder", placeholder: "Legg til et sted" }
];

const BASE_LIBRARY = {
  people: ["Julenissen", "Albert Einstein", "Pippi Langstrømpe", "Sherlock Holmes", "Mona Lisa", "Taylor Swift", "Donald Duck"],
  activities: ["danser swing", "baker en kake", "spiller fotball", "pusser tennene", "dirigerer et orkester", "surfer", "gjør yoga", "bygger en snømann", "tar en selfie", "synger opera"],
  places: ["på stranden", "på månen", "i biblioteket", "på bussen", "på fjellet", "i matbutikken", "i et romskip", "på skolen", "under vann", "på Nordpolen"]
};

const LIBRARY_V2_ADDITIONS = {
  people: [
    "Astronaut", "Viking", "Troll", "Superhelt", "Pirat", "Dronning", "Konge", "Ninja", "Robot", "Detektiv",
    "Baker", "Fotballspiller", "Popstjerne", "Cowboy", "Gartner", "Klovn", "Prinsesse", "Lærer", "Spøkelse", "Heks"
  ],
  activities: [
    "går på stylter", "sjonglerer med appelsiner", "leter etter en skatt", "spiller luftgitar", "jonglerer med ballonger",
    "danser ballett", "maler et portrett", "sykler på en enhjulssykkel", "vasker en elefant", "spiser spaghetti",
    "gjør magiske triks", "kaster frisbee", "trener karate", "flyr en drage", "spiller trommer",
    "vinker til romvesener", "hopper tau", "går på skøyter", "prøver å stå på hendene", "leter etter brillene sine",
    "spiller sjakk", "ruller på rulleskøyter", "planter blomster", "balanserer på ett bein", "later som den er en statue",
    "snorker høyt", "spiser en kjempeis", "spiller blokkfløyte", "går på ski", "klatrer i et tre"
  ],
  places: [
    "i et slott", "på taket", "i en heis", "på en vulkan", "i et telt", "på en bondegård", "i en dyrehage",
    "i en fornøyelsespark", "på en togstasjon", "i en ubåt", "på et sirkus", "i en hule", "på en isbre",
    "i jungelen", "på en fotballbane", "i en kino", "på en øde øy", "i en labyrint", "i en luftballong",
    "på et piratskip", "på en romstasjon", "på en bro", "i en restaurant", "på et museum", "i en skog",
    "ved et fyrtårn", "på en scene", "i en park"
  ]
};

function uniqueItems(items) {
  const seen = new Set();
  return items.filter(item => {
    if (typeof item !== "string" || !item.trim()) return false;
    const value = item.trim();
    const key = value.toLocaleLowerCase("no");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 200);
}

function defaultLibrary() {
  return Object.fromEntries(CATEGORIES.map(({ key }) => [
    key,
    uniqueItems([...BASE_LIBRARY[key], ...LIBRARY_V2_ADDITIONS[key]])
  ]));
}

export const DEFAULT_SETTINGS = {
  library: defaultLibrary(),
  teams: ["Lag 1", "Lag 2"],
  roundsPerTeam: 3,
  libraryVersion: 2
};

export function loadSettings() {
  const settings = structuredClone(DEFAULT_SETTINGS);
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return { settings, migrated: false, error: `Kunne ikke lese lokale innstillinger: ${error.message}` };
  }
  if (!raw) return { settings, migrated: false, error: "" };

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return { settings, migrated: false, error: `Lagrede innstillinger kunne ikke leses: ${error.message}` };
  }
  if (!parsed || typeof parsed !== "object") {
    return { settings, migrated: false, error: "Lagrede innstillinger hadde feil format; standardoppsettet brukes." };
  }

  if (parsed.library && typeof parsed.library === "object") {
    for (const { key } of CATEGORIES) {
      if (Array.isArray(parsed.library[key])) settings.library[key] = uniqueItems(parsed.library[key]);
    }
  }
  if (Array.isArray(parsed.teams)) {
    const savedTeams = uniqueItems(parsed.teams).filter(name => name.length <= 24).slice(0, 6);
    if (savedTeams.length >= 2) settings.teams = savedTeams;
  }
  if (Number.isInteger(parsed.roundsPerTeam) && parsed.roundsPerTeam >= 1 && parsed.roundsPerTeam <= 20) {
    settings.roundsPerTeam = parsed.roundsPerTeam;
  }

  const oldLibraryVersion = Number.isInteger(parsed.libraryVersion) ? parsed.libraryVersion : 1;
  if (oldLibraryVersion < 2) {
    for (const { key } of CATEGORIES) {
      const currentItems = settings.library[key];
      if (currentItems.length === 0) continue;
      settings.library[key] = uniqueItems([...currentItems, ...LIBRARY_V2_ADDITIONS[key]]);
    }
  }
  settings.libraryVersion = 2;
  return { settings, migrated: oldLibraryVersion < 2, error: "" };
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...settings,
      libraryVersion: 2
    }));
    return "";
  } catch (error) {
    return `Kunne ikke lagre endringen i denne nettleseren: ${error.message}`;
  }
}
