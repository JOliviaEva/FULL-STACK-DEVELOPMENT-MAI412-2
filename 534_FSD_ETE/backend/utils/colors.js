// Gradient palettes used for generated cover art
const PALETTES = [
  ['#e8115b', '#5a0b2a'], ['#1e3264', '#0b1430'], ['#8d67ab', '#2e1f3d'],
  ['#e1118c', '#4a0731'], ['#148a08', '#0a3a05'], ['#bc5900', '#3f1e00'],
  ['#509bf5', '#173b66'], ['#d84000', '#4d1700'], ['#477d95', '#17313d'],
  ['#af2896', '#3c0e33'], ['#27856a', '#0d3328'], ['#7358ff', '#241a5c'],
  ['#e91429', '#4f0710'], ['#0d73ec', '#05285a'], ['#ba5d07', '#3f2003'],
];
const TAG_COLORS = ['#1ed760', '#509bf5', '#f59b23', '#e91e63', '#af2896', '#2dd4bf', '#ff6437', '#a78bfa'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randomPalette = () => pick(PALETTES);
const randomTagColor = () => pick(TAG_COLORS);

module.exports = { PALETTES, TAG_COLORS, randomPalette, randomTagColor };
