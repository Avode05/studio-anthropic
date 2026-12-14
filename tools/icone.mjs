// Genera icons/icon-192.png e icon-512.png (PNG senza librerie): fondo blu, cerchio chiaro, "pagina" blu.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };

function png(n) {
  const raw = Buffer.alloc(n * (n * 3 + 1));
  const c = n / 2;
  for (let y = 0; y < n; y++) {
    raw[y * (n * 3 + 1)] = 0;
    for (let x = 0; x < n; x++) {
      let col = [0x1f, 0x3a, 0x5f];
      const r = Math.hypot(x - c, y - c);
      if (r < n * 0.36) col = [0xe8, 0xf0, 0xfa];
      if (Math.abs(x - c) < n * 0.14 && Math.abs(y - c) < n * 0.19) col = [0x1f, 0x3a, 0x5f];
      raw.set(col, y * (n * 3 + 1) + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(n, 0); ihdr.writeUInt32BE(n, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const n of [192, 512]) writeFileSync(new URL(`../icons/icon-${n}.png`, import.meta.url), png(n));
console.log('icone create');
