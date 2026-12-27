// Kunci arti per kata: dihitung dari kata-kata Arabnya saja. Tanda baca, angka warna Nahwu, dan jarak tidak ikut dihitung.
export const kunciKata = t => {
  let a = 2166136261; const s = t.replace(/[^\u0621-\u0652\u0670\u0671 ]/g, '').replace(/ +/g, ' ').trim();
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619);
  return (a >>> 0).toString(36);
};
