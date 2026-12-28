// QR version 5-L, byte mode, one Reed–Solomon block, mask 0.
function multiply(a: number, b: number) {
  let product = 0;
  while (b) {
    if (b & 1) product ^= a;
    a = (a << 1) ^ (a & 128 ? 0x11d : 0);
    b >>= 1;
  }
  return product;
}

function codewords(url: string) {
  const bytes = new TextEncoder().encode(url);
  if (bytes.length > 106) throw new RangeError("Invite URL too long");
  const data = [0x40 | (bytes.length >> 4)];
  let tail = bytes.length << 4;
  for (const byte of bytes) {
    data.push((tail & 240) | (byte >> 4));
    tail = byte << 4;
  }
  data.push(tail & 240);
  for (let i = 0; data.length < 108; i++) data.push(i % 2 ? 17 : 236);

  const divisor = [1];
  let root = 1;
  for (let i = 0; i < 26; i++) {
    divisor.push(0);
    for (let j = i + 1; j > 0; j--) divisor[j] ^= multiply(divisor[j - 1], root);
    root = multiply(root, 2);
  }
  const block = [...data, ...Array(26).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = block[i];
    divisor.forEach((value, j) => { block[i + j] ^= multiply(value, lead); });
  }
  return data.concat(block.slice(108));
}

export function inviteQr(url: string) {
  const words = codewords(url);
  const grid = Array.from({ length: 37 }, () => Array<boolean | null>(37).fill(null));
  for (let i = 0; i < 37; i++) grid[6][i] = grid[i][6] = i % 2 === 0;
  for (const [x, y] of [[3, 3], [33, 3], [3, 33], [30, 30]]) {
    const alignment = x === 30;
    const radius = alignment ? 2 : 4;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));
        if (grid[y + dy]?.[x + dx] !== undefined)
          grid[y + dy][x + dx] = alignment ? distance !== 1 : distance !== 2 && distance !== 4;
      }
    }
  }
  for (let i = 0; i < 15; i++) {
    const bit = !!(0x77c4 & (1 << i));
    grid[i < 6 ? i : i < 8 ? i + 1 : 22 + i][8] = bit;
    grid[8][i < 8 ? 36 - i : i === 8 ? 7 : 14 - i] = bit;
  }
  grid[29][8] = true;
  let index = 0;
  let upward = true;
  for (let right = 36; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let row = 0; row < 37; row++) {
      const y = upward ? 36 - row : row;
      for (const x of [right, right - 1]) {
        if (grid[y][x] !== null) continue;
        const bit = (words[index >> 3] >> (7 - index % 8)) & 1;
        grid[y][x] = Boolean(bit ^ ((x + y + 1) % 2));
        index++;
      }
    }
    upward = !upward;
  }
  return grid;
}
