import fs from 'fs';
import path from 'path';

const fileIds = [
  '1wT2lMuzEO4KBNCQ2kHv1aZo7k9Zj75O2',
  '14eBn_lD41JH6cL7La09JH0sA4m2C7lFf',
  '1zCwlXOuJlqjMhqUGY7dUhKQ0Gjl9KYXa',
  '1j5ZQef5TYatBuAKoB73daNrY46FPs_Aj',
  '12QvvgwOI4gAToGGCRbBZBmda5lT44YW1',
  '1o6gdEo-EpIVRyleSZHzlp1gFufGHqdLr',
  '1s-sY-z70tVBkoCUq2IquJ6M5g62i1qhz',
  '15P5nNYHEITn7kXtj5eCR27ZqWoXsV8KD',
  '1rA7bDPTe6uN1NpvOLOrI5WGeL1M0Ha9-',
  '1DQzg0mFv5thWf_-QGkVKsO1-vTKiaDIF',
  '10JU4bACpv7FdW7yIC8HbYuBz3WyaFc1w',
  '1lx-ce71SB21-c3f6SmY7tqidqbm4Pe_t',
  '1DQ58aCFFbQqrev3_TWBNtFaalQ4aSuFJ',
  '1mkMQ6gzIBK1DpUvW98wOEpLJPk_oYWpk',
  '1ZsX8hLPucHwqP7TpdEo-s8hwUwG2Ib6l',
  '1ecDB-rTW4rMApzf-2OZlSHUQEzg_bQId',
  '1u4ucYKgBg50IZj9K83OyMHKVvjuhmA0D',
  '1J0K3cJlmIuxjNM_ATuHNQv97c20unGV5',
  '145QHZhikPa6ZlHXsDSC2zcJNGGK5Wl0R',
  '1-mJ7XERWNhXNCt6R9L4Pl75o1c0ZlZdr'
];

const publicDir = path.resolve('public/gdrive');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

async function downloadAll() {
  console.log(`Downloading ${fileIds.length} images from Google Drive...`);
  let downloadedCount = 0;

  for (let i = 0; i < fileIds.length; i++) {
    const id = fileIds[i];
    const url = `https://lh3.googleusercontent.com/d/${id}`;
    const dest = path.join(publicDir, `img_${i + 1}.jpg`);

    try {
      const res = await fetch(url);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        fs.writeFileSync(dest, Buffer.from(buffer));
        downloadedCount++;
        console.log(`[${i + 1}/${fileIds.length}] Saved img_${i + 1}.jpg (${buffer.byteLength} bytes)`);
      } else {
        console.warn(`Failed ID ${id}: status ${res.status}`);
      }
    } catch (e) {
      console.warn(`Error ID ${id}: ${e.message}`);
    }
  }

  console.log(`Done! Downloaded ${downloadedCount} images.`);
}

downloadAll();
