import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import fontData from './monument-font.json' with { type: 'json' };

export const monumentFont = new FontLoader().parse(fontData);

export function prepareMonumentText(text: string): string {
    return Array.from(text.normalize('NFC').toUpperCase().normalize('NFC'))
        .map((char) => (monumentFont.data.glyphs[char] ? char : '?'))
        .join('');
}
