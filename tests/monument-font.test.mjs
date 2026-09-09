import test from 'node:test';
import assert from 'node:assert/strict';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { monumentFont, prepareMonumentText } from '../src/lib/monument-font.ts';

const alphabets = {
    Latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,-+',
    Russian: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',
    Ukrainian: 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ',
    Belarusian: 'АБВГДЕЁЖЗІЙКЛМНОПРСТУЎФХЦЧШЫЬЭЮЯ',
    Serbian: 'АБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ',
    Macedonian: 'АБВГДЃЕЖЗЅИЈКЛЉМНЊОПРСТЌУФХЦЧЏШ',
};
for (const [name, letters] of Object.entries(alphabets)) {
    test(`${name}: uppercase/lowercase input retains real glyphs and creates finite 3D outlines`, () => {
        assert.equal(prepareMonumentText(letters.toLowerCase()), letters);
        for (const char of letters) {
            assert.ok(
                monumentFont.data.glyphs[char]?.o,
                `${char} must have outlines`,
            );
            const geometry = new TextGeometry(char, {
                font: monumentFont,
                size: 1,
                depth: 0.48,
                bevelEnabled: true,
                bevelSize: 0.009,
                bevelThickness: 0.012,
                bevelSegments: 2,
                curveSegments: 8,
            });
            assert.ok(geometry.attributes.position.count > 0);
            assert.ok(
                Array.from(geometry.attributes.position.array).every(
                    Number.isFinite,
                ),
            );
            geometry.computeBoundingBox();
            assert.ok(geometry.boundingBox.max.y > geometry.boundingBox.min.y);
            geometry.dispose();
        }
    });
}
test('decomposed Cyrillic is normalized and mixed-script text is preserved', () => {
    assert.equal(prepareMonumentText('е\u0308 и\u0306 і\u0308'), 'Ё Й Ї');
    assert.equal(
        prepareMonumentText('20th ВЕК FOX Україна'),
        '20TH ВЕК FOX УКРАЇНА',
    );
});
test('one Noto Sans Bold font covers letters, digits, and punctuation', () => {
    assert.equal(monumentFont.data.familyName, 'Noto Sans Bold');
    assert.equal(
        prepareMonumentText('Été №20 — Україна ʼ'),
        'ÉTÉ №20 — УКРАЇНА ʼ',
    );
    for (const char of 'OВФЮ') {
        assert.ok(
            monumentFont
                .generateShapes(char, 1)
                .some((shape) => shape.holes.length > 0),
            `${char} preserves its counters`,
        );
    }
});
test('empty and unsupported input keep the established fallback behavior', () => {
    assert.equal(prepareMonumentText(''), '');
    assert.equal(prepareMonumentText('🦊'), '?');
});
