// Hoho the owl, the companion character. The drawing lives only here so it can be replaced later.
const R = 'stroke-linecap="round" stroke-linejoin="round"';
const belly = [[79, 156], [107, 156], [93, 170], [79, 182], [107, 182]]
  .map(([x, y]) => `<path d="M${x} ${y}q7 8 14 0" fill="none" stroke="#B9A8F0" stroke-width="3.5" ${R}/>`).join('');
const eye = (x: number) =>
  `<circle cx="${x}" cy="89" r="16" fill="#2B2118"/><circle cx="${x + 5.6}" cy="82.9" r="5.8" fill="#fff"/><circle cx="${x - 5.6}" cy="95.4" r="2.6" fill="#fff"/>`;

export const HOHO_SVG =
  '<svg width="84" height="90" viewBox="0 0 200 216" role="img" aria-label="Hoho the owl">'
  + '<ellipse cx="100" cy="207" rx="52" ry="7" fill="rgba(43,33,24,.12)"/>'
  + '<path d="M42 62L40 16L78 40Q100 34 122 40L160 16L158 62C172 92 166 158 144 182Q124 202 100 202T56 182C34 158 28 92 42 62z" fill="#6D5BD0"/>'
  + '<ellipse cx="100" cy="162" rx="38" ry="34" fill="#F4ECFF"/>' + belly
  + '<circle cx="72" cy="88" r="31" fill="#F4ECFF"/><circle cx="128" cy="88" r="31" fill="#F4ECFF"/>' + eye(74) + eye(126)
  + `<path d="M90 108q10 -6 20 0l-10 17z" fill="#F59E0B" stroke="#F59E0B" stroke-width="4" ${R}/>`
  + `<path d="M90 130q10 12 20 0z" fill="#2B2118" stroke="#2B2118" stroke-width="3" ${R}/>`
  + `<path d="M46 134Q2 130 6 90Q38 94 56 140z" fill="#4C3FA6" stroke="#4C3FA6" stroke-width="5" ${R}/>`
  + `<path d="M154 134Q198 130 194 90Q162 94 144 140z" fill="#4C3FA6" stroke="#4C3FA6" stroke-width="5" ${R}/>`
  + `<path d="M68 204q2 -10 10 -10t10 10" fill="none" stroke="#F59E0B" stroke-width="7" ${R}/>`
  + `<path d="M112 204q2 -10 10 -10t10 10" fill="none" stroke="#F59E0B" stroke-width="7" ${R}/>`
  + '</svg>';
