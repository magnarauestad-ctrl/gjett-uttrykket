export function phraseKey(person, activity, place) {
  return JSON.stringify([person, activity, place]);
}

const PROMPT_PARTS = ["person", "activity", "place"];

function drawFromPools(pools, usedKeys, random) {
  const [people, activities, places] = pools;
  const total = people.length * activities.length * places.length;
  for (let attempt = 0; attempt < Math.min(total, 80); attempt++) {
    const person = people[Math.floor(random() * people.length)];
    const activity = activities[Math.floor(random() * activities.length)];
    const place = places[Math.floor(random() * places.length)];
    const key = phraseKey(person, activity, place);
    if (!usedKeys.has(key)) return { person, activity, place, key };
  }

  for (const person of people) {
    for (const activity of activities) {
      for (const place of places) {
        const key = phraseKey(person, activity, place);
        if (!usedKeys.has(key)) return { person, activity, place, key };
      }
    }
  }
  return null;
}

export function drawPrompt(library, usedKeys = new Set(), random = Math.random, recentPrompts = []) {
  const { people, activities, places } = library;
  if (![people, activities, places].every(items => Array.isArray(items) && items.length > 0)) {
    throw new Error("Hver uttrykksliste må inneholde minst ett valg.");
  }

  const total = people.length * activities.length * places.length;
  if (usedKeys.size >= total) usedKeys.clear();

  const history = Array.isArray(recentPrompts) ? recentPrompts : [];
  const lookbacks = [...new Set([18, 8, 2, 1, 0].map(count => Math.min(count, history.length)))];
  for (const lookback of lookbacks) {
    const recent = lookback === 0 ? [] : history.slice(-lookback);
    const pools = PROMPT_PARTS.map((part, index) => {
      const values = [people, activities, places][index];
      const recentValues = new Set(recent.map(prompt => prompt[part]));
      return values.filter(value => !recentValues.has(value));
    });
    if (pools.some(pool => pool.length === 0)) continue;
    const prompt = drawFromPools(pools, usedKeys, random);
    if (prompt) return prompt;
  }

  throw new Error("Fant ikke et nytt uttrykk i biblioteket.");
}

export function nextTeamIndex(currentIndex, teamCount) {
  if (!Number.isInteger(teamCount) || teamCount < 2) {
    throw new Error("Spillet trenger minst to lag.");
  }
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= teamCount) {
    throw new Error("Ugyldig aktivt lag.");
  }
  return (currentIndex + 1) % teamCount;
}

export function formatPhrase({ person, activity, place }) {
  const sentence = `${person} ${activity} ${place}`.trim();
  return sentence.charAt(0).toLocaleUpperCase("no") + sentence.slice(1);
}

export function formatDuration(milliseconds) {
  const tenths = Math.max(0, Math.round(milliseconds / 100));
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor(tenths / 10) % 60;
  const decimal = tenths % 10;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${decimal}`;
}

export function getWinningTeamIndices(teamTimesMs) {
  if (!Array.isArray(teamTimesMs) || teamTimesMs.length < 2 ||
      teamTimesMs.some(time => !Number.isFinite(time) || time < 0)) {
    throw new Error("Resultatet må inneholde tider for minst to lag.");
  }
  const shortestTime = Math.min(...teamTimesMs);
  return teamTimesMs.flatMap((time, index) => time === shortestTime ? [index] : []);
}
