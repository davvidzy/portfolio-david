import { test, expect } from 'vitest';
import { imageSize } from '../scripts/image-size.mjs';

test('png', () => {
  const b = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b);
  b.writeUInt32BE(1200, 16);
  b.writeUInt32BE(800, 20);
  expect(imageSize(b)).toEqual({ w: 1200, h: 800 });
});
test('gif', () => {
  const b = Buffer.alloc(30);
  b.write('GIF89a');
  b.writeUInt16LE(64, 6);
  b.writeUInt16LE(32, 8);
  expect(imageSize(b)).toEqual({ w: 64, h: 32 });
});
test('jpeg: skips other segments until the frame header', () => {
  const b = Buffer.alloc(60);
  Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]).copy(b); // APP0, length 16
  const sof = 2 + 2 + 16;
  Buffer.from([0xff, 0xc0, 0x00, 0x11, 0x08]).copy(b, sof);
  b.writeUInt16BE(600, sof + 5); // height
  b.writeUInt16BE(900, sof + 7); // width
  expect(imageSize(b)).toEqual({ w: 900, h: 600 });
});
test('webp (extended)', () => {
  const b = Buffer.alloc(40);
  b.write('RIFF', 0);
  b.write('WEBP', 8);
  b.write('VP8X', 12);
  b.writeUIntLE(799, 24, 3);
  b.writeUIntLE(399, 27, 3);
  expect(imageSize(b)).toEqual({ w: 800, h: 400 });
});
test('svg: attributes, then viewBox', () => {
  expect(imageSize(Buffer.from('<svg xmlns="x" width="120" height="60"></svg>   '))).toEqual({ w: 120, h: 60 });
  expect(imageSize(Buffer.from('<svg xmlns="x" viewBox="0 0 640 480"></svg>  '))).toEqual({ w: 640, h: 480 });
});
test('unknown data gives null', () => {
  expect(imageSize(Buffer.from('hello world, this is not an image at all'))).toBeNull();
});
