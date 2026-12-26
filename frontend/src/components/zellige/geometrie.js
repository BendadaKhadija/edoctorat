// Zellige de Fes : des etoiles a 8 branches qui se touchent, et une croix entre quatre etoiles.
const RAYON = 50;                                                              // une case fait 100 x 100
const CREUX = (RAYON * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);         // angle rentrant de l'etoile

const versTexte = (points) => points.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ');

/** Etoile a 8 branches (deux carres croises) centree en 0,0. */
export function etoile(rayon = RAYON) {
  const points = [];
  for (let i = 0; i < 16; i += 1) {
    const angle = (i * Math.PI) / 8;
    const r = (i % 2 === 0 ? RAYON : CREUX) * (rayon / RAYON);
    points.push([r * Math.cos(angle), r * Math.sin(angle)]);
  }
  return versTexte(points);
}

/** Croix pointue qui remplit exactement le vide entre quatre etoiles, centree en 0,0. */
export function croix() {
  const a = RAYON * (1 - Math.cos(Math.PI / 4));   // 14.64
  const b = RAYON * Math.cos(Math.PI / 4);         // 35.36
  const quart = [[0, -RAYON], [a, -b], [a, -a], [b, -a]];
  const points = [];
  for (let k = 0; k < 4; k += 1) {
    quart.forEach(([x, y]) => {
      const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k];
      points.push([x * c - y * s, x * s + y * c]);
    });
  }
  return versTexte(points);
}

/** Nombre "au hasard" entre 0 et 1, mais toujours le meme pour la meme case. */
export function hasard(x, y, graine = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + graine * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
