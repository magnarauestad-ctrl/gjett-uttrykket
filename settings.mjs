export const STORAGE_KEY = "gjett-uttrykket-v1";
export const PROMPT_HISTORY_STORAGE_KEY = "gjett-uttrykket-prompt-history-v1";
export const MAX_PROMPT_HISTORY = 18;
export const MAX_LIBRARY_IMAGE_DATA_URL_LENGTH = 180_000;
export const MAX_LIBRARY_IMAGES_TOTAL_LENGTH = 2_500_000;

export const CATEGORIES = [
  { key: "people", label: "Personer og figurer", placeholder: "Legg til en person eller figur" },
  { key: "activities", label: "Aktiviteter", placeholder: "Legg til en aktivitet" },
  { key: "places", label: "Steder", placeholder: "Legg til et sted" }
];

export const AUDIENCES = [
  { key: "children", label: "Barn" },
  { key: "teens", label: "Ungdom" },
  { key: "adults", label: "Voksne" }
];

const EMPTY_LIBRARY_IMAGES = Object.fromEntries(CATEGORIES.map(({ key }) => [key, {}]));
const EMPTY_LIBRARY_AUDIENCES = Object.fromEntries(CATEGORIES.map(({ key }) => [key, {}]));
const IMAGE_DATA_URL_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
const LIBRARY_VERSION = 4;

export function libraryImageKey(value) {
  return value.trim().toLocaleLowerCase("no");
}

export function getLibraryImage(settings, category, value) {
  return settings.libraryImages?.[category]?.[libraryImageKey(value)] || "";
}

export function getLibraryForAudiences(settings, audiences = settings.activeAudiences) {
  const selected = new Set(AUDIENCES
    .map(({ key }) => key)
    .filter(key => Array.isArray(audiences) && audiences.includes(key)));
  return Object.fromEntries(CATEGORIES.map(({ key }) => [
    key,
    settings.library[key].filter(value => {
      const audience = settings.libraryAudiences?.[key]?.[libraryImageKey(value)];
      return !audience || selected.size === 0 || selected.has(audience);
    })
  ]));
}

function normalizePromptHistory(history, library) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(prompt =>
      prompt &&
      typeof prompt === "object" &&
      !Array.isArray(prompt) &&
      library.people.includes(prompt.person) &&
      library.activities.includes(prompt.activity) &&
      library.places.includes(prompt.place)
    )
    .slice(-MAX_PROMPT_HISTORY)
    .map(({ person, activity, place }) => ({ person, activity, place }));
}

export function loadPromptHistory(library) {
  let raw;
  try {
    raw = localStorage.getItem(PROMPT_HISTORY_STORAGE_KEY);
  } catch (error) {
    return { history: [], error: `Tidligere uttrykk kunne ikke leses: ${error.message}` };
  }
  if (!raw) return { history: [], error: "" };

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    return { history: [], error: `Lagret uttrykkshistorikk kunne ikke leses: ${error.message}` };
  }
  if (!Array.isArray(parsed)) {
    return { history: [], error: "Lagret uttrykkshistorikk hadde feil format." };
  }
  return { history: normalizePromptHistory(parsed, library), error: "" };
}

export function savePromptHistory(history, library) {
  try {
    localStorage.setItem(
      PROMPT_HISTORY_STORAGE_KEY,
      JSON.stringify(normalizePromptHistory(history, library))
    );
    return "";
  } catch (error) {
    return `Uttrykkshistorikken kunne ikke lagres: ${error.message}`;
  }
}

const NAMED_PEOPLE = [
  "Pippi Langstrømpe",
  "Kaptein Sabeltann",
  "Pinky fra Kaptein Sabeltann",
  "Sunniva fra Kaptein Sabeltann",
  "Fantorangen",
  "Brannbamsen Bjørnis",
  "Klatremus",
  "Morten Skogmus",
  "Emil i Lønneberget",
  "Ronja Røverdatter",
  "Mummitrollet",
  "Lille My",
  "Snusmumrikken",
  "Donald Duck",
  "Mikke Mus",
  "Minni Mus",
  "Elsa",
  "Anna fra Frost",
  "Olaf fra Frost",
  "Bluey",
  "Bingo fra Bluey",
  "Peppa Gris",
  "Chase fra Paw Patrol",
  "Skye fra Paw Patrol",
  "Marshall fra Paw Patrol",
  "Mario",
  "Luigi",
  "Prinsesse Peach",
  "Yoshi",
  "Pikachu",
  "Sonic",
  "Steve fra Minecraft",
  "Alex fra Minecraft",
  "Harry Potter",
  "Hermine Grang",
  "Ronny Wiltersen",
  "Spider-Man",
  "Batman",
  "Barbie",
  "Stitch",
  "Vaiana",
  "Tannlaus",
  "Erling Braut Haaland",
  "Taylor Swift",
  "MrBeast",
  "Wednesday Addams",
  "Goku",
  "Peely fra Fortnite",
  "Hikken fra Dragetreneren"
];

const BASE_LIBRARY = {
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

const LIBRARY_V4_ADDITIONS = {
  people: [
    "Karsten fra Karsten og Petra", "Petra fra Karsten og Petra", "Knerten", "Solan Gundersen",
    "Ludvig fra Flåklypa", "Reodor Felgen", "Karius", "Baktus", "Teskjekjerringa", "Alfons Åberg",
    "Mamma Mø", "Kråka fra Mamma Mø", "Bamse", "Onkel Skrue", "Svampebob Firkant", "Patrick Stjerne",
    "Shrek", "Fiona", "Eselet fra Shrek", "Asterix", "Obelix", "Tintin", "Kaptein Haddock", "Garfield",
    "Snoopy", "Charlie Brown", "Willy Wonka", "Matilda", "Mowgli", "Po fra Kung Fu Panda",
    "Darth Vader", "Yoda", "Luke Skywalker", "Grogu", "Iron Man", "Hulk", "Wonder Woman",
    "Katniss Everdeen", "Percy Jackson", "Lara Croft"
  ],
  activities: [
    "spiller badminton", "bygger et LEGO-tårn", "lager et papirfly", "hopper paradis", "spiller volleyball",
    "spiller håndball", "spiller innebandy", "kaster på blink", "lager pannekaker", "pakker inn en gave",
    "måker snø", "lager en snøengel", "bygger sandslott", "fisker fra en brygge", "går på skattejakt",
    "løser en Rubiks kube", "finner på en dans", "øver på å plystre",
    "pynter en bursdagskake", "gir en hund et bad", "stabler kopper", "tar på seg altfor store sko",
    "går baklengs", "går som en pingvin", "prøver å fange en såpeboble", "bretter en origami-fugl",
    "spiller et dataspill", "skater i en rampe", "rigger opp et telt", "griller pølser",
    "lager frokost på senga", "vanner planter", "danser limbo", "bærer en stabel bøker",
    "går på line", "holder en paraply i storm"
  ],
  places: [
    "i en badstue", "på en ferje", "i et akvarium", "i en skolegård", "på en lekeplass",
    "på et kjøpesenter", "på en flyplass", "i en frisørsalong", "på et sykehus", "i et drivhus",
    "ved et fossefall", "på en campingplass", "i en campingvogn", "i en gymsal", "på en byggeplass",
    "i en klatrepark", "i et planetarium", "i en skøytehall", "på en brygge", "i en konsertsal",
    "i et bakeri", "på en takterrasse", "i en hage", "på en savanne", "i en ørken",
    "på en islagt innsjø", "i en skyskraper", "på en gårdsplass", "på et hotellrom",
    "på en skogssti", "i en tunnel", "på et stadion",
    "i en svømmehall", "på en fjellhytte", "i en kolonihage", "på en fergekai"
  ]
};

const LEGACY_DEFAULT_PEOPLE = new Set([
  "Julenissen", "Albert Einstein", "Pippi Langstrømpe", "Sherlock Holmes", "Mona Lisa", "Taylor Swift", "Donald Duck",
  ...LIBRARY_V2_ADDITIONS.people
].map(item => item.toLocaleLowerCase("no")));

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
  return {
    people: uniqueItems([...NAMED_PEOPLE, ...LIBRARY_V4_ADDITIONS.people]),
    activities: uniqueItems([...BASE_LIBRARY.activities, ...LIBRARY_V2_ADDITIONS.activities, ...LIBRARY_V4_ADDITIONS.activities]),
    places: uniqueItems([...BASE_LIBRARY.places, ...LIBRARY_V2_ADDITIONS.places, ...LIBRARY_V4_ADDITIONS.places])
  };
}

export const DEFAULT_SETTINGS = {
  library: defaultLibrary(),
  libraryImages: EMPTY_LIBRARY_IMAGES,
  libraryAudiences: EMPTY_LIBRARY_AUDIENCES,
  activeAudiences: [],
  teams: ["Lag 1", "Lag 2"],
  roundsPerTeam: 3,
  accessibility: {
    largeText: false,
    highContrast: false,
    reducedMotion: false
  },
  audio: {
    enabled: true,
    stressCue: true
  },
  libraryVersion: LIBRARY_VERSION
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
  if (parsed.libraryImages && typeof parsed.libraryImages === "object") {
    for (const { key } of CATEGORIES) {
      const images = parsed.libraryImages[key];
      if (!images || typeof images !== "object" || Array.isArray(images)) continue;
      settings.libraryImages[key] = Object.fromEntries(Object.entries(images).filter(([item, image]) =>
        item === libraryImageKey(item) &&
        item.length <= 60 &&
        typeof image === "string" &&
        image.length <= MAX_LIBRARY_IMAGE_DATA_URL_LENGTH &&
        IMAGE_DATA_URL_PATTERN.test(image)
      ));
    }
  }
  const audienceKeys = new Set(AUDIENCES.map(({ key }) => key));
  if (parsed.libraryAudiences && typeof parsed.libraryAudiences === "object") {
    for (const { key } of CATEGORIES) {
      const audiences = parsed.libraryAudiences[key];
      if (!audiences || typeof audiences !== "object" || Array.isArray(audiences)) continue;
      settings.libraryAudiences[key] = Object.fromEntries(Object.entries(audiences).filter(([item, audience]) =>
        item === libraryImageKey(item) &&
        item.length <= 60 &&
        audienceKeys.has(audience)
      ));
    }
  }
  if (Array.isArray(parsed.activeAudiences)) {
    settings.activeAudiences = [...new Set(parsed.activeAudiences.filter(audience => audienceKeys.has(audience)))];
  }
  if (Array.isArray(parsed.teams)) {
    const savedTeams = uniqueItems(parsed.teams).filter(name => name.length <= 24).slice(0, 6);
    if (savedTeams.length >= 2) settings.teams = savedTeams;
  }
  if (Number.isInteger(parsed.roundsPerTeam) && parsed.roundsPerTeam >= 1 && parsed.roundsPerTeam <= 20) {
    settings.roundsPerTeam = parsed.roundsPerTeam;
  }
  if (parsed.accessibility && typeof parsed.accessibility === "object" && !Array.isArray(parsed.accessibility)) {
    for (const key of ["largeText", "highContrast", "reducedMotion"]) {
      if (typeof parsed.accessibility[key] === "boolean") {
        settings.accessibility[key] = parsed.accessibility[key];
      }
    }
  }
  if (parsed.audio && typeof parsed.audio === "object" && !Array.isArray(parsed.audio)) {
    for (const key of ["enabled", "stressCue"]) {
      if (typeof parsed.audio[key] === "boolean") settings.audio[key] = parsed.audio[key];
    }
  }

  const oldLibraryVersion = Number.isInteger(parsed.libraryVersion) ? parsed.libraryVersion : 1;
  if (oldLibraryVersion < 2) {
    for (const { key } of CATEGORIES) {
      const currentItems = settings.library[key];
      if (currentItems.length === 0) continue;
      settings.library[key] = uniqueItems([...currentItems, ...LIBRARY_V2_ADDITIONS[key]]);
    }
  }
  if (oldLibraryVersion < 3 && settings.library.people.length > 0) {
    settings.library.people = uniqueItems([
      ...settings.library.people.filter(item => !LEGACY_DEFAULT_PEOPLE.has(item.toLocaleLowerCase("no"))),
      ...NAMED_PEOPLE
    ]);
  }
  if (oldLibraryVersion < 4) {
    for (const { key } of CATEGORIES) {
      const currentItems = settings.library[key];
      if (currentItems.length === 0) continue;
      settings.library[key] = uniqueItems([...currentItems, ...LIBRARY_V4_ADDITIONS[key]]);
    }
  }
  for (const { key } of CATEGORIES) {
    const itemKeys = new Set(settings.library[key].map(libraryImageKey));
    settings.libraryImages[key] = Object.fromEntries(Object.entries(settings.libraryImages[key])
      .filter(([item]) => itemKeys.has(item)));
    settings.libraryAudiences[key] = Object.fromEntries(Object.entries(settings.libraryAudiences[key])
      .filter(([item]) => itemKeys.has(item)));
  }
  settings.libraryVersion = LIBRARY_VERSION;
  return { settings, migrated: oldLibraryVersion < LIBRARY_VERSION, error: "" };
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...settings,
      libraryVersion: LIBRARY_VERSION
    }));
    return "";
  } catch (error) {
    return `Kunne ikke lagre endringen i denne nettleseren: ${error.message}`;
  }
}
