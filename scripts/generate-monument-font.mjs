// Usage: node scripts/generate-monument-font.mjs /path/to/NotoSans-Bold.ttf
// Generated outlines are bundled; no converter or TTF is needed at runtime.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const opentype = createRequire(import.meta.url)('opentype.js');
const path = process.argv[2];
if (!path) throw new Error('Provide the path to NotoSans-Bold.ttf');
const bytes = readFileSync(path);
const source = opentype.parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
);
// Preserve one font's native proportions for every script and symbol.
const scale = 1000 / source.unitsPerEm;
const glyphs = {};
for (const code of Object.keys(source.encoding.cmap.glyphIndexMap)
    .map(Number)
    .sort((a, b) => a - b)) {
    const char = String.fromCodePoint(code);
    const glyph = source.charToGlyph(char);
    if (glyph.index === 0) continue;
    const bounds = glyph.getBoundingBox();
    const outline = [];
    for (const command of glyph.path.commands) {
        // Three.js closes contours implicitly; cubic commands use b, not c.
        if (command.type === 'Z') continue;
        outline.push(command.type === 'C' ? 'b' : command.type.toLowerCase());
        for (const [x, y] of [
            ['x', 'y'],
            ['x1', 'y1'],
            ['x2', 'y2'],
        ]) {
            if (command[x] !== undefined)
                outline.push(
                    Math.round(command[x] * scale),
                    Math.round(command[y] * scale),
                );
        }
    }
    glyphs[char] = {
        ha: Math.round(glyph.advanceWidth * scale),
        x_min: Number.isFinite(bounds.x1) ? Math.round(bounds.x1 * scale) : 0,
        x_max: Number.isFinite(bounds.x2) ? Math.round(bounds.x2 * scale) : 0,
        o: outline.join(' '),
    };
}
const scaled = (value) => Math.round(value * scale);
const font = {
    familyName: 'Noto Sans Bold',
    original_font_information: Object.fromEntries(
        Object.entries(source.names.windows ?? source.names).map(
            ([key, value]) => [
                key,
                typeof value === 'string'
                    ? value
                    : (value.en ?? Object.values(value)[0]),
            ],
        ),
    ),
    resolution: 1000,
    ascender: scaled(source.ascender),
    descender: scaled(source.descender),
    underlinePosition: scaled(source.tables.post.underlinePosition),
    underlineThickness: scaled(source.tables.post.underlineThickness),
    boundingBox: {
        xMin: scaled(source.tables.head.xMin),
        xMax: scaled(source.tables.head.xMax),
        yMin: scaled(source.tables.head.yMin),
        yMax: scaled(source.tables.head.yMax),
    },
    glyphs,
};
writeFileSync(
    new URL('../src/lib/monument-font.json', import.meta.url),
    JSON.stringify(font) + '\n',
);
console.log(
    `Generated ${Object.keys(glyphs).length} glyphs from Noto Sans Bold.`,
);
