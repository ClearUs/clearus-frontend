/** Schools whose crest we hold, so it can be shown before they join. */
const CRESTS: Record<string, string> = {
  futo: 'Federal University of Technology, Owerri',
  unilag: 'University of Lagos',
  unn: 'University of Nigeria, Nsukka',
  oau: 'Obafemi Awolowo University',
  ui: 'University of Ibadan',
  abu: 'Ahmadu Bello University',
  uniben: 'University of Benin',
  uniport: 'University of Port Harcourt',
  futa: 'Federal University of Technology, Akure',
  covenant: 'Covenant University',
  babcock: 'Babcock University',
  nnamdizik: 'Nnamdi Azikiwe University',
  unilorin: 'University of Ilorin',
  unijos: 'University of Jos',
  uniuyo: 'University of Uyo'
};

/** The crest of a school searched for by its full name or abbreviation. */
export function findCrest(search: string) {
  const text = search.trim().toLowerCase();
  const code = Object.keys(CRESTS).find((key) => key === text || CRESTS[key].toLowerCase() === text);
  return code && `/images/schools/${code}.webp`;
}
