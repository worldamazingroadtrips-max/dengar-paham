// Mengukur satu berkas bacaan qari: kapan suaranya mulai, kapan selesai, dan bagian yang hening di tengahnya. Satuannya 10 milidetik.
export async function ukurBunyi(isi) {
  const C = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 16000), x = (await C.decodeAudioData(isi)).getChannelData(0), F = 160, m = Math.floor(x.length / F), e = new Float32Array(m);
  for (let i = 0; i < m; i++) { let j = 0; for (let y = i * F; y < (i + 1) * F; y++) j += x[y] * x[y]; e[i] = Math.sqrt(j / F); }
  const puncak = [...e].sort((p, r) => p - r)[Math.floor(m * .95)] + 1e-7, D = e.map(v => 20 * Math.log10((v + 1e-7) / puncak));
  const lari = i => { for (let y = 0; y < 6; y++) if (i + y >= m || D[i + y] < -36) return false; return true; };
  let aw = 0, ak = m - 6; while (aw < m && !lari(aw)) aw++; while (ak > 0 && !lari(ak)) ak--; ak += 5;
  const kasar = ak; while (ak < m - 1 && ak < kasar + 25 && D[ak + 1] > -38) ak++;
  const diam = []; let mu = -1;
  for (let i = aw; i <= ak; i++) { if (D[i] < -34) { if (mu < 0) mu = i; } else { if (mu >= 0 && i - mu >= 22) diam.push([mu, i]); mu = -1; } }
  return aw >= m ? null : { m, aw, ak: ak + 1, diam };
}
