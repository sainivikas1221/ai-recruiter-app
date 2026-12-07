/**
 * Just enough geography to answer two questions for a user who says where they want to work:
 * is this job in one of their places, and is this remote job open to someone living there?
 */

// Spellings of the same city, plus metro areas people name as one place.
const CITY_GROUPS: string[][] = [
  ["gurgaon", "gurugram"],
  ["bangalore", "bengaluru"],
  ["delhi", "new delhi"],
  ["mumbai", "bombay", "navi mumbai"],
  ["chennai", "madras"],
  ["kolkata", "calcutta"],
  ["noida", "greater noida"],
];
const METROS: Record<string, string[]> = {
  "delhi ncr": ["delhi", "new delhi", "gurgaon", "gurugram", "noida", "greater noida", "faridabad", "ghaziabad"],
  ncr: ["delhi", "new delhi", "gurgaon", "gurugram", "noida", "greater noida", "faridabad", "ghaziabad"],
  "bay area": ["san francisco", "oakland", "san jose", "palo alto", "mountain view", "menlo park", "sunnyvale"],
};

// City → country, for cities people commonly name.
const CITY_COUNTRY: Record<string, string> = {
  gurgaon: "india", gurugram: "india", delhi: "india", "new delhi": "india", noida: "india",
  "greater noida": "india", faridabad: "india", ghaziabad: "india", bangalore: "india",
  bengaluru: "india", mumbai: "india", bombay: "india", "navi mumbai": "india", pune: "india",
  hyderabad: "india", chennai: "india", madras: "india", kolkata: "india", calcutta: "india",
  ahmedabad: "india", jaipur: "india", chandigarh: "india", kochi: "india", indore: "india",
  london: "uk", manchester: "uk", edinburgh: "uk", dublin: "ireland", berlin: "germany",
  munich: "germany", hamburg: "germany", paris: "france", amsterdam: "netherlands",
  madrid: "spain", barcelona: "spain", lisbon: "portugal", warsaw: "poland", zurich: "switzerland",
  stockholm: "sweden", "new york": "us", "san francisco": "us", seattle: "us", austin: "us",
  boston: "us", chicago: "us", "los angeles": "us", toronto: "canada", vancouver: "canada",
  singapore: "singapore", dubai: "uae", "abu dhabi": "uae", sydney: "australia",
  melbourne: "australia", tokyo: "japan",
};

// How each country is written in job locations, and the wider regions it belongs to.
const COUNTRIES: Record<string, { names: RegExp[]; regions: string[] }> = {
  india: { names: [/\bindia\b/i], regions: ["asia", "apac", "south asia"] },
  us: { names: [/\bunited states\b|\busa\b|\bamerica\b/i, /\bU\.S\.?|\bUS\b/], regions: ["americas", "north america"] },
  canada: { names: [/\bcanada\b/i], regions: ["americas", "north america"] },
  uk: { names: [/\bunited kingdom\b|\bengland\b|\bbritain\b|\bscotland\b/i, /\bU\.K\.?|\bUK\b/], regions: ["europe", "emea"] },
  ireland: { names: [/\bireland\b/i], regions: ["europe", "emea"] },
  germany: { names: [/\bgermany\b|\bdeutschland\b/i], regions: ["europe", "emea", "eu"] },
  france: { names: [/\bfrance\b/i], regions: ["europe", "emea", "eu"] },
  netherlands: { names: [/\bnetherlands\b/i], regions: ["europe", "emea", "eu"] },
  spain: { names: [/\bspain\b/i], regions: ["europe", "emea", "eu"] },
  portugal: { names: [/\bportugal\b/i], regions: ["europe", "emea", "eu"] },
  poland: { names: [/\bpoland\b/i], regions: ["europe", "emea", "eu"] },
  switzerland: { names: [/\bswitzerland\b/i], regions: ["europe", "emea"] },
  sweden: { names: [/\bsweden\b/i], regions: ["europe", "emea", "eu"] },
  singapore: { names: [/\bsingapore\b/i], regions: ["asia", "apac"] },
  uae: { names: [/\buae\b|\bunited arab emirates\b/i], regions: ["emea", "middle east"] },
  australia: { names: [/\baustralia\b/i], regions: ["apac", "oceania"] },
  japan: { names: [/\bjapan\b/i], regions: ["asia", "apac"] },
  brazil: { names: [/\bbrazil\b/i], regions: ["americas", "latam", "latin america", "south america"] },
  mexico: { names: [/\bmexico\b/i], regions: ["americas", "latam", "latin america", "north america"] },
  italy: { names: [/\bitaly\b/i], regions: ["europe", "emea", "eu"] },
  belgium: { names: [/\bbelgium\b/i], regions: ["europe", "emea", "eu"] },
  austria: { names: [/\baustria\b/i], regions: ["europe", "emea", "eu"] },
  denmark: { names: [/\bdenmark\b/i], regions: ["europe", "emea", "eu", "nordics"] },
  norway: { names: [/\bnorway\b/i], regions: ["europe", "emea", "nordics"] },
  finland: { names: [/\bfinland\b/i], regions: ["europe", "emea", "eu", "nordics"] },
  romania: { names: [/\bromania\b/i], regions: ["europe", "emea", "eu"] },
  czechia: { names: [/\bczech/i], regions: ["europe", "emea", "eu"] },
  greece: { names: [/\bgreece\b/i], regions: ["europe", "emea", "eu"] },
  ukraine: { names: [/\bukraine\b/i], regions: ["europe", "emea"] },
  turkey: { names: [/\bturkey\b|\bt[uü]rkiye\b/i], regions: ["europe", "emea", "middle east"] },
  israel: { names: [/\bisrael\b/i], regions: ["emea", "middle east"] },
  "saudi arabia": { names: [/\bsaudi\b/i], regions: ["emea", "middle east"] },
  "south africa": { names: [/\bsouth africa\b/i], regions: ["emea", "africa"] },
  nigeria: { names: [/\bnigeria\b/i], regions: ["emea", "africa"] },
  kenya: { names: [/\bkenya\b/i], regions: ["emea", "africa"] },
  egypt: { names: [/\begypt\b/i], regions: ["emea", "africa", "middle east"] },
  argentina: { names: [/\bargentina\b/i], regions: ["americas", "latam", "latin america", "south america"] },
  colombia: { names: [/\bcolombia\b/i], regions: ["americas", "latam", "latin america", "south america"] },
  chile: { names: [/\bchile\b/i], regions: ["americas", "latam", "latin america", "south america"] },
  peru: { names: [/\bperu\b/i], regions: ["americas", "latam", "latin america", "south america"] },
  philippines: { names: [/\bphilippines\b/i], regions: ["asia", "apac", "southeast asia"] },
  indonesia: { names: [/\bindonesia\b/i], regions: ["asia", "apac", "southeast asia"] },
  malaysia: { names: [/\bmalaysia\b/i], regions: ["asia", "apac", "southeast asia"] },
  vietnam: { names: [/\bvietnam\b/i], regions: ["asia", "apac", "southeast asia"] },
  thailand: { names: [/\bthailand\b/i], regions: ["asia", "apac", "southeast asia"] },
  pakistan: { names: [/\bpakistan\b/i], regions: ["asia", "apac", "south asia"] },
  bangladesh: { names: [/\bbangladesh\b/i], regions: ["asia", "apac", "south asia"] },
  "sri lanka": { names: [/\bsri lanka\b/i], regions: ["asia", "apac", "south asia"] },
  nepal: { names: [/\bnepal\b/i], regions: ["asia", "apac", "south asia"] },
  china: { names: [/\bchina\b/i], regions: ["asia", "apac"] },
  "south korea": { names: [/\bkorea\b/i], regions: ["asia", "apac"] },
  "new zealand": { names: [/\bnew zealand\b/i], regions: ["apac", "oceania"] },
};

// US states and Canadian provinces that job posts name without the country ("Remote - Texas").
const STATES: Record<string, string> = Object.fromEntries([
  ...[
    "alabama", "alaska", "arizona", "arkansas", "california", "colorado", "connecticut", "delaware",
    "florida", "hawaii", "idaho", "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana",
    "maine", "maryland", "massachusetts", "michigan", "minnesota", "mississippi", "missouri", "montana",
    "nebraska", "nevada", "new hampshire", "new jersey", "new mexico", "north carolina", "north dakota",
    "ohio", "oklahoma", "oregon", "pennsylvania", "rhode island", "south carolina", "south dakota",
    "tennessee", "texas", "utah", "vermont", "virginia", "wisconsin", "wyoming",
  ].map((s) => [s, "us"]),
  ...["ontario", "quebec", "british columbia", "alberta", "manitoba", "nova scotia"].map((s) => [s, "canada"]),
]);

const REGION_WORDS = [
  "europe", "emea", "eu", "americas", "north america", "south america", "latam", "latin america",
  "asia", "apac", "south asia", "southeast asia", "middle east", "oceania", "africa", "nordics",
];

/** Adzuna's country codes, for searching where the user lives. */
export const ADZUNA_COUNTRY: Record<string, string> = {
  india: "in", us: "us", uk: "gb", canada: "ca", australia: "au", germany: "de", france: "fr",
  netherlands: "nl", spain: "es", poland: "pl", switzerland: "ch", singapore: "sg", brazil: "br",
  mexico: "mx",
};

/** How a country key is written for people and search boxes: "india" → "India", "uk" → "UK". */
export function countryLabel(country: string): string {
  return country.length <= 3 ? country.toUpperCase() : country.replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function norm(s: string) {
  return ` ${s.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim()} `;
}

function mentions(text: string, place: string) {
  return norm(text).includes(` ${place} `);
}

export type UserPlaces = { cities: Set<string>; countries: Set<string>; label: string };

/** Expands what the user typed ("Gurgaon", "Delhi NCR", "India") into matchable places. */
export function userPlaces(locations: string[]): UserPlaces {
  const cities = new Set<string>();
  const countries = new Set<string>();
  for (const raw of locations) {
    const place = norm(raw).trim();
    if (!place) continue;
    const country = Object.entries(COUNTRIES).find(([, c]) => c.names.some((r) => r.test(raw)))?.[0];
    if (country && !CITY_COUNTRY[place]) {
      countries.add(country);
      continue;
    }
    const group = METROS[place] ?? CITY_GROUPS.find((g) => g.includes(place)) ?? [place];
    for (const c of group) {
      cities.add(c);
      if (CITY_COUNTRY[c]) countries.add(CITY_COUNTRY[c]);
    }
  }
  return { cities, countries, label: locations.join(", ") };
}

export function countriesIn(text: string): string[] {
  const found = new Set<string>();
  for (const [country, c] of Object.entries(COUNTRIES)) if (c.names.some((r) => r.test(text))) found.add(country);
  for (const [city, country] of Object.entries(CITY_COUNTRY)) if (mentions(text, city)) found.add(country);
  for (const [state, country] of Object.entries(STATES)) if (mentions(text, state)) found.add(country);
  return [...found];
}

/** Whether an on-site or hybrid job is in one of the user's places. */
export function inUserPlace(jobLocation: string | null, user: UserPlaces): "city" | "country" | null {
  if (!jobLocation) return null;
  for (const city of user.cities) if (mentions(jobLocation, city)) return "city";
  if (countriesIn(jobLocation).some((c) => user.countries.has(c))) return "country";
  return null;
}

/**
 * Whether someone living in the user's places can take this remote job.
 * "worldwide" when it is open anywhere, "country" when it names their country or region,
 * false when it is limited to somewhere else.
 */
export function remoteOpenTo(jobLocation: string | null, user: UserPlaces): "worldwide" | "country" | false {
  const text = (jobLocation ?? "").trim();
  if (!text || /^(100% )?remote$/i.test(text)) return "worldwide";
  if (!user.countries.size) return "worldwide";
  // "Anywhere in the US" names a place, so the place decides; "Worldwide" alone names none.
  const verdict = placesVerdict(text, user);
  if (verdict) return verdict;
  if (verdict === false) return false;
  // "Worldwide" or a place we don't recognize: leave it in rather than hide a job by mistake.
  return "worldwide";
}

/** "country" when the text names the user's country or region, false when it names only other places. */
function placesVerdict(text: string, user: UserPlaces): "country" | false | null {
  const jobCountries = countriesIn(text);
  if (jobCountries.some((c) => user.countries.has(c))) return "country";
  const userRegions = new Set([...user.countries].flatMap((c) => COUNTRIES[c]?.regions ?? []));
  const jobRegions = REGION_WORDS.filter((r) => mentions(text, r));
  if (jobRegions.some((r) => userRegions.has(r))) return "country";
  if (jobCountries.length || jobRegions.length) return false;
  return null;
}

// Sentences in a job description that limit who can apply to people in certain places.
const RESTRICTIONS: RegExp[] = [
  /\b(?:must|should|need to|needs to|required to|have to|will need to|you(?:'re| are)|candidates? (?:are|is)|applicants? (?:are|is))\s+(?:currently\s+)?(?:be\s+)?(?:located|based|living|residing|reside|live|resident)\s+(?:in|within|inside)\s+([^.;:!?\n]{2,80})/gi,
  /\b(?:only|exclusively)\s+(?:open|available|accepting applications|hiring|considering|accept(?:ing)? candidates)\s*(?:to|from|for)?\s*(?:candidates|applicants|residents|people|talent|those)?\s*(?:who\s+(?:are\s+)?(?:located|based|living|reside)\s+)?(?:in|from|within)\s+([^.;:!?\n]{2,80})/gi,
  /\b(?:open|available)\s+(?:only\s+)?to\s+(?:candidates|applicants|residents|people)\s+(?:located\s+|based\s+|living\s+)?(?:only\s+)?(?:in|from|within)\s+([^.;:!?\n]{2,80})/gi,
  /\b(?:authori[sz]ed|eligible|legally (?:able|allowed)|permitted|right)\s+to\s+work\s+(?:in|for)\s+([^.;:!?\n]{2,80})/gi,
  /\b(?:residents?|citizens?)\s+of\s+([^.;:!?\n]{2,80})/gi,
  /\b([A-Z][A-Za-z.]{1,15}(?:\s[A-Z][a-z]+)?)[- ]based\s+(?:candidates|applicants|talent|individuals|people|only|contractors|employees)/g,
  /\b([A-Z][A-Za-z.]{1,15}(?:\s[A-Z][a-z]+)?)\s+(?:residents|citizens|citizenship|work authori[sz]ation|work permit)\b/g,
  /\b([A-Z][A-Za-z.]{1,15}(?:\s[A-Z][a-z]+)?)\s*\(?\s*only\s*\)?/g,
];

/**
 * Whether a remote job's text (title and description) limits it to people living somewhere
 * other than the user's places, e.g. "Candidates must be based in the US" or "EU residents only".
 * A sentence that also names the user's country or region ("US or India") does not count.
 */
export function restrictedElsewhere(text: string | null, user: UserPlaces): boolean {
  if (!text || !user.countries.size) return false;
  const sample = text.slice(0, 6000);
  for (const re of RESTRICTIONS) {
    for (const m of sample.matchAll(re)) {
      const phrase = m[1].replace(/\b(?:the|that|this|our|your|a)\b/gi, " ");
      if (/country (?:you|where|of)|where you (?:live|reside)|your (?:country|location)/i.test(phrase)) continue;
      if (placesVerdict(phrase, user) === false) return true;
    }
  }
  return false;
}

/** Whether a job described as remote actually asks for office days. */
export function soundsHybrid(text: string | null): boolean {
  if (!text) return false;
  return (
    /\bhybrid\s+(?:role|position|job|work|working|model|schedule|setup|set-up|arrangement|opportunity|environment|policy)\b/i.test(text) ||
    /\b(?:this|the) (?:role|position|job) is hybrid\b/i.test(text) ||
    /\b(?:\d|one|two|three|four)\s*(?:days?|x)\s*(?:a|per|each|\/)\s*week\s+(?:in|at|from)\s+(?:the|our)?\s*(?:office|studio|hq)/i.test(text) ||
    /\b(?:in[- ]office|on[- ]?site)\s+(?:\d|one|two|three|four)\s*(?:days?|x)\s*(?:a|per|each|\/)\s*week/i.test(text)
  );
}

const CURRENCY: Record<string, string> = {
  india: "INR", us: "USD", canada: "CAD", uk: "GBP", ireland: "EUR", germany: "EUR", france: "EUR",
  netherlands: "EUR", spain: "EUR", portugal: "EUR", poland: "PLN", switzerland: "CHF", sweden: "SEK",
  singapore: "SGD", uae: "AED", australia: "AUD", japan: "JPY", brazil: "BRL", mexico: "MXN",
};

/** The local currency of a place someone names, e.g. "Gurugram" → INR. */
export function currencyFor(place: string): string | null {
  return countriesIn(place).map((c) => CURRENCY[c]).find(Boolean) ?? null;
}

/** The first known city in a resume's header, written as people write it ("Gurugram"). */
export function homeCity(resumeText: string): string | null {
  const header = resumeText.split("\n").slice(0, 15).join("\n");
  let best: { city: string; at: number } | null = null;
  for (const city of Object.keys(CITY_COUNTRY)) {
    const m = new RegExp(`(^|[^a-z])${city}(?![a-z])`, "i").exec(header);
    const at = m ? m.index + m[1].length : -1;
    if (at >= 0 && (!best || at < best.at || (at === best.at && city.length > best.city.length))) best = { city, at };
  }
  return best ? best.city.replace(/\b[a-z]/g, (c) => c.toUpperCase()) : null;
}
