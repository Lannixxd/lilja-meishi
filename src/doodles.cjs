// Small doodles: lily mark, sparkles
const { ink } = require('./lib.cjs');

// Lilja = "lily" in Swedish, and the lily is the 7/24 birth flower.
// Trumpet lily seen from the side, opening to the upper right. Origin = where bloom meets stem.
function lily(color, { seed = 70, tint = null } = {}) {
  const P = (d, o = {}) => `<path d="${ink(d, { size: 3.2, thinning: 0.5, taper: [0.12, 0.25], seed: seed++, ...o })}"/>`;
  let s = '';
  // tube + three flared petals with recurved tips
  s += P('M 0 -4 C 14 -6, 26 -10, 36 -20 C 44 -30, 54 -36, 64 -31 C 58 -27, 52 -21, 47 -14', { taper: [0.05, 0.15] });
  s += P('M 47 -14 C 56 -12, 64 -6, 72 3 C 63 4, 54 4, 47 5', { taper: [0.05, 0.15] });
  s += P('M 0 4 C 14 6, 26 8, 35 13 C 44 18, 54 26, 58 34 C 49 31, 40 22, 47 5', { taper: [0.05, 0.15] });
  s += P('M 6 0 C 18 -2, 30 -6, 42 -10', { size: 2, taper: [0.2, 0.5] });                    // crease
  // stamens
  s += P('M 44 -6 C 56 -10, 66 -14, 78 -16', { size: 1.7, taper: [0.1, 0.02] });
  s += P('M 44 -2 C 58 -2, 70 2, 80 6', { size: 1.7, taper: [0.1, 0.02] });
  s += `<ellipse cx="80" cy="-16.5" rx="3.6" ry="2.3" transform="rotate(-12 80 -16.5)"/><ellipse cx="82" cy="6.8" rx="3.6" ry="2.3" transform="rotate(22 82 6.8)"/>`;
  // stem + leaves
  s += P('M 0 0 C -12 4, -24 16, -30 44', { size: 3.4, taper: [0.02, 0.2] });
  s += P('M -20 20 C -36 14, -46 2, -44 -8 C -32 -4, -24 6, -20 20', { size: 2.8, taper: [0.05, 0.05] });
  const wash = tint ? `<path d="M 4 0 C 20 -16, 46 -42, 70 -30 C 84 -18, 82 14, 62 32 C 40 30, 18 14, 4 0 Z" fill="${tint}" transform="translate(5 5)"/>` : '';
  return `${wash}<g fill="${color}">${s}</g>`;
}

// four-point sparkle
function sparkle(x, y, r, color, seed = 90) {
  const d = `M ${x} ${y - r} Q ${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y} Q ${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r} Q ${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y} Q ${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r} Z`;
  return `<path d="${d}" fill="${color}"/>`;
}

module.exports = { lily, sparkle };
