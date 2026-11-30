import { test, expect } from 'vitest';
import { whatsappUrl, instagramUrl, linkedinUrl } from '../src/js/lib/contact.js';

test('whatsappUrl without text', () => {
  expect(whatsappUrl()).toBe('https://wa.me/5561996727795');
});
test('whatsappUrl encodes text', () => {
  expect(whatsappUrl('Hi David')).toBe('https://wa.me/5561996727795?text=Hi%20David');
});
test('social urls', () => {
  expect(instagramUrl()).toBe('https://instagram.com/davvidzy');
  expect(linkedinUrl()).toBe('https://www.linkedin.com/in/davidanchieta');
});
