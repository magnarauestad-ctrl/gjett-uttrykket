const SVG_NS = "http://www.w3.org/2000/svg";

const SYMBOLS = {
  people: [
    [/julenissen|santa|nisse/, "🎅"],
    [/einstein|forsker|vitensk/, "🧑‍🔬"],
    [/pippi/, "👧"],
    [/kaptein sabeltann|pinky fra|sunniva fra/, "🏴‍☠️"],
    [/fantorangen/, "🍊"],
    [/bjørnis|brannbamse/, "🐻"],
    [/klatremus|morten skogmus/, "🐭"],
    [/emil i lønneberget|ronja røverdatter/, "🧒"],
    [/mummitrollet/, "🦛"],
    [/lille my/, "👧"],
    [/snusmumrikken/, "🎒"],
    [/sherlock|detektiv/, "🕵️"],
    [/mona lisa/, "🖼️"],
    [/taylor swift|sanger|artist/, "🎤"],
    [/donald(?: duck)?/, "🦆"],
    [/mikke mus|minni mus/, "🐭"],
    [/elsa|anna fra frost|prinsesse peach/, "👸"],
    [/olaf fra frost/, "⛄"],
    [/bluey|bingo fra bluey|paw patrol|chase fra|skye fra|marshall fra/, "🐶"],
    [/peppa gris/, "🐷"],
    [/mario|luigi/, "🍄"],
    [/yoshi/, "🦖"],
    [/pikachu/, "⚡"],
    [/sonic/, "🦔"],
    [/minecraft|steve fra|alex fra/, "⛏️"],
    [/harry potter|hermine grang|ronny wiltersen/, "🪄"],
    [/spider-man/, "🕷️"],
    [/batman/, "🦇"],
    [/barbie/, "🎀"],
    [/stitch/, "👽"],
    [/vaiana/, "🌊"],
    [/tannlaus|hikken fra/, "🐉"],
    [/haaland/, "⚽"],
    [/mrbeast/, "🎥"],
    [/wednesday addams/, "🖤"],
    [/goku/, "🥋"],
    [/peely fra fortnite/, "🍌"],
    [/astronaut/, "👨‍🚀"],
    [/viking/, "🪓"],
    [/troll/, "🧌"],
    [/superhelt/, "🦸"],
    [/pirat|sjøørøver/, "🏴‍☠️"],
    [/dronning/, "👑"],
    [/konge/, "🤴"],
    [/ninja/, "🥷"],
    [/robot/, "🤖"],
    [/baker/, "🧑‍🍳"],
    [/fotballspiller/, "⚽"],
    [/popstjerne/, "🎤"],
    [/cowboy/, "🤠"],
    [/gartner/, "🧑‍🌾"],
    [/klovn/, "🤡"],
    [/prinsesse/, "👸"],
    [/lærer/, "🧑‍🏫"],
    [/spøkelse/, "👻"],
    [/heks/, "🧙"]
  ],
  activities: [
    [/dans|swing/, "💃"],
    [/bak|kake|matlag/, "🧁"],
    [/fotball/, "⚽"],
    [/tann|pusser/, "🪥"],
    [/orkester|diriger/, "🎼"],
    [/surf/, "🏄"],
    [/yoga/, "🧘"],
    [/snømann|snowman/, "⛄"],
    [/selfie|foto|bilde/, "🤳"],
    [/opera|syng/, "🎤"],
    [/stylte|sjong/, "🤹"],
    [/skatt/, "🗺️"],
    [/luftgitar/, "🎸"],
    [/ballett/, "🩰"],
    [/maler|portrett/, "🎨"],
    [/enhjul|sykler/, "🚲"],
    [/elefant/, "🐘"],
    [/spaghetti/, "🍝"],
    [/magiske triks/, "🪄"],
    [/frisbee/, "🥏"],
    [/karate/, "🥋"],
    [/flyr en drage/, "🪁"],
    [/trommer/, "🥁"],
    [/romvesen/, "👽"],
    [/hopper tau/, "🪢"],
    [/skøyter|rulleskøyter/, "⛸️"],
    [/hendene/, "🤸"],
    [/brill/, "👓"],
    [/sjakk/, "♟️"],
    [/blomster|planter/, "💐"],
    [/statue/, "🗿"],
    [/snork|lur/, "😴"],
    [/kjempeis/, "🍦"],
    [/blokkfløyte/, "🎶"],
    [/ski/, "🎿"],
    [/klatrer/, "🧗"]
  ],
  places: [
    [/strand|beach/, "🏖️"],
    [/romskip|space/, "🚀"],
    [/måne|moon/, "🌙"],
    [/slott|castle/, "🏰"],
    [/taket|roof/, "🏠"],
    [/heis|elevator/, "🛗"],
    [/vulkan|volcano/, "🌋"],
    [/telt|camp/, "⛺"],
    [/bondegård|farm/, "🚜"],
    [/dyrehage|zoo/, "🦒"],
    [/fornøyelsespark|karusell/, "🎡"],
    [/togstasjon|train station/, "🚉"],
    [/ubåt|submarine/, "🚢"],
    [/sirkus|circus/, "🎪"],
    [/hule|cave/, "🪨"],
    [/isbre|glacier/, "🧊"],
    [/jungel|jungle/, "🌴"],
    [/fotballbane|stadion/, "🏟️"],
    [/kino|cinema/, "🎬"],
    [/øde øy|island/, "🏝️"],
    [/labyrint|maze/, "🧩"],
    [/luftballong|balloon/, "🎈"],
    [/piratskip|pirate ship/, "🏴‍☠️"],
    [/romstasjon|space station/, "🛰️"],
    [/bro|bridge/, "🌉"],
    [/restaurant/, "🍽️"],
    [/museum/, "🏛️"],
    [/skog|forest/, "🌲"],
    [/fyrtårn|lighthouse/, "🗼"],
    [/scene|stage/, "🎭"],
    [/park/, "🌳"],
    [/bibliotek|library/, "📚"],
    [/buss|bus/, "🚌"],
    [/fjell|mountain/, "⛰️"],
    [/matbutikk|butikk|marked/, "🛒"],
    [/skole|school/, "🏫"],
    [/vann|underwater|hav|sjø/, "🫧"],
    [/nordpol|vinter|snø/, "❄️"]
  ]
};

const FALLBACK_SYMBOLS = {
  people: "🧑",
  activities: "✨",
  places: "📍"
};

const PLACE_THEMES = [
  { pattern: /strand|beach/, sky: "#c8eff4", ground: "#f6dda0", accent: "#16829a", motif: "sun" },
  { pattern: /måne|moon|romskip|space/, sky: "#20355c", ground: "#49628a", accent: "#f5d875", motif: "stars" },
  { pattern: /vann|underwater|hav|sjø/, sky: "#a9e0e8", ground: "#72b7ae", accent: "#176b83", motif: "bubbles" },
  { pattern: /nordpol|vinter|snø|fjel|mountain/, sky: "#d9edf5", ground: "#f8fbfc", accent: "#578ca6", motif: "snow" },
  { pattern: /bibliotek|library|skole|school|butikk|buss|bus/, sky: "#e5eedc", ground: "#c8d8b8", accent: "#5e8460", motif: "windows" }
];

function hashText(value) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function svgElement(name, attributes = {}, text = "") {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text) element.textContent = text;
  return element;
}

export function getIllustrationSymbol(category, value) {
  const normalized = value.toLocaleLowerCase("no");
  const match = SYMBOLS[category]?.find(([pattern]) => pattern.test(normalized));
  return match?.[1] || FALLBACK_SYMBOLS[category] || "✦";
}

export function createLibraryIcon(category, value) {
  const hue = hashText(`${category}:${value}`) % 360;
  const svg = svgElement("svg", {
    class: "library-icon",
    viewBox: "0 0 40 40",
    "aria-hidden": "true",
    focusable: "false"
  });
  svg.append(
    svgElement("rect", { x: "1", y: "1", width: "38", height: "38", rx: "13", fill: `hsl(${hue} 42% 88%)` }),
    svgElement("text", {
      x: "20",
      y: "27",
      "text-anchor": "middle",
      "font-size": "22",
      "font-family": "system-ui, sans-serif"
    }, getIllustrationSymbol(category, value))
  );
  return svg;
}

function appendThemeDetails(svg, theme, seed) {
  if (theme.motif === "sun") {
    svg.append(svgElement("circle", { cx: "419", cy: "43", r: "20", fill: "#ffd166" }));
    svg.append(svgElement("path", { d: "M0 170 Q70 150 140 170 T280 170 T480 170 V220 H0Z", fill: theme.ground }));
    svg.append(svgElement("path", { d: "M0 190 Q60 176 120 190 T240 190 T360 190 T480 190", fill: "none", stroke: "#74c4ca", "stroke-width": "5", "stroke-linecap": "round" }));
  } else if (theme.motif === "stars") {
    for (let index = 0; index < 7; index++) {
      const x = 25 + ((seed >>> (index % 16)) + index * 61) % 430;
      const y = 22 + (index * 29) % 95;
      svg.append(svgElement("circle", { cx: String(x), cy: String(y), r: index % 2 ? "2" : "3", fill: "#fff2bd", opacity: ".9" }));
    }
    svg.append(svgElement("path", { d: "M0 176 Q120 147 240 176 T480 176 V220 H0Z", fill: theme.ground }));
  } else if (theme.motif === "bubbles") {
    for (let index = 0; index < 6; index++) {
      const x = 24 + ((seed >>> (index % 16)) + index * 73) % 430;
      const y = 30 + (index * 31) % 110;
      svg.append(svgElement("circle", { cx: String(x), cy: String(y), r: String(4 + index % 3), fill: "none", stroke: "#fff", "stroke-width": "2", opacity: ".75" }));
    }
    svg.append(svgElement("path", { d: "M0 179 Q120 158 240 179 T480 179 V220 H0Z", fill: theme.ground }));
  } else if (theme.motif === "snow") {
    svg.append(svgElement("path", { d: "M0 176 L102 80 L192 176 L302 63 L480 181 V220 H0Z", fill: theme.ground }));
    svg.append(svgElement("path", { d: "M102 80 L78 105 L101 98 L123 109Z M302 63 L273 94 L302 85 L330 99Z", fill: "#fff" }));
  } else {
    svg.append(svgElement("rect", { x: "24", y: "28", width: "57", height: "62", rx: "8", fill: "#fff", opacity: ".58" }));
    svg.append(svgElement("path", { d: "M0 179 Q130 164 240 179 T480 179 V220 H0Z", fill: theme.ground }));
  }
}

export function createSceneIllustration({ person, activity, place }, images = {}) {
  const phrase = `${person} ${activity} ${place}`;
  const normalizedPlace = place.toLocaleLowerCase("no");
  const theme = PLACE_THEMES.find(candidate => candidate.pattern.test(normalizedPlace)) || {
    sky: `hsl(${hashText(place) % 360} 45% 88%)`,
    ground: "#d8dfc7",
    accent: "#64826d",
    motif: "windows"
  };
  const svg = svgElement("svg", {
    class: "scene-illustration",
    viewBox: "0 0 480 220",
    role: "img",
    "aria-label": `Illustrasjon av ${phrase}`,
    focusable: "false"
  });
  const seed = hashText(phrase);
  svg.append(svgElement("rect", { width: "480", height: "220", rx: "22", fill: theme.sky }));
  appendThemeDetails(svg, theme, seed);

  svg.append(svgElement("path", {
    d: "M106 119 H240 M240 119 H374",
    fill: "none",
    stroke: theme.accent,
    "stroke-width": "4",
    "stroke-dasharray": "5 10",
    opacity: ".45"
  }));
  const subjects = [
    { x: 106, symbol: getIllustrationSymbol("people", person), image: images.people, fill: "#fff8ec" },
    { x: 240, symbol: getIllustrationSymbol("activities", activity), image: images.activities, fill: "#fff" },
    { x: 374, symbol: getIllustrationSymbol("places", place), image: images.places, fill: "#fff" }
  ];
  const definitions = svgElement("defs");
  subjects.forEach((subject, index) => {
    if (!subject.image) return;
    const clipId = `subject-image-${seed}-${index}`;
    const clip = svgElement("clipPath", { id: clipId });
    clip.append(svgElement("circle", { cx: String(subject.x), cy: "119", r: "38" }));
    definitions.append(clip);
  });
  if (definitions.hasChildNodes()) svg.append(definitions);
  subjects.forEach((subject, index) => {
    const hue = (seed + index * 113) % 360;
    svg.append(svgElement("circle", { cx: String(subject.x), cy: "119", r: "48", fill: subject.fill, opacity: ".96" }));
    svg.append(svgElement("circle", { cx: String(subject.x), cy: "119", r: "48", fill: `hsl(${hue} 52% 83%)`, opacity: ".22" }));
    if (subject.image) {
      svg.append(svgElement("image", {
        href: subject.image,
        x: String(subject.x - 38),
        y: "81",
        width: "76",
        height: "76",
        preserveAspectRatio: "xMidYMid slice",
        "clip-path": `url(#subject-image-${seed}-${index})`
      }));
    } else {
      svg.append(svgElement("text", {
        x: String(subject.x),
        y: "137",
        "text-anchor": "middle",
        "font-size": "52",
        "font-family": "system-ui, sans-serif"
      }, subject.symbol));
    }
  });
  return svg;
}
