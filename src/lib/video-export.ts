import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import coreURL from '@ffmpeg/core?url';
import wasmURL from '@ffmpeg/core/wasm?url';

/** JPEG quality for captured frames; high enough that the intermediate step adds no visible noise. */
export const FRAME_JPEG_QUALITY = 0.97;
/** x264 constant rate factor; lower is better quality (18 is near-transparent, 23 is the default). */
export const VIDEO_CRF = '16';
export const VIDEO_PRESET = 'veryfast';

let instance: Promise<FFmpeg> | null = null;

export function loadFFmpeg(): Promise<FFmpeg> {
    instance ??= (async () => {
        const ffmpeg = new FFmpeg();
        await ffmpeg.load({
            coreURL: await toBlobURL(coreURL, 'text/javascript'),
            wasmURL: await toBlobURL(wasmURL, 'application/wasm'),
        });
        return ffmpeg;
    })().catch((error: unknown) => {
        instance = null;
        throw error;
    });
    return instance;
}

export async function encodeFrames(
    frames: Blob[],
    fps: number,
    onProgress?: (ratio: number) => void,
): Promise<Blob> {
    const ffmpeg = await loadFFmpeg();
    const names = frames.map(
        (_, i) => `frame${String(i).padStart(4, '0')}.jpg`,
    );
    const output = 'out.mp4';
    const report = ({ progress }: { progress: number }) =>
        onProgress?.(Math.min(1, Math.max(0, progress)));
    ffmpeg.on('progress', report);
    try {
        for (let i = 0; i < frames.length; i++) {
            await ffmpeg.writeFile(names[i], await fetchFile(frames[i]));
        }
        const code = await ffmpeg.exec([
            '-framerate',
            String(fps),
            '-i',
            'frame%04d.jpg',
            '-c:v',
            'libx264',
            '-preset',
            VIDEO_PRESET,
            '-crf',
            VIDEO_CRF,
            '-pix_fmt',
            'yuv420p',
            '-movflags',
            '+faststart',
            output,
        ]);
        if (code !== 0) throw new Error(`ffmpeg exited with code ${code}`);
        const data = await ffmpeg.readFile(output);
        if (typeof data === 'string') throw new Error('Unexpected text output');
        return new Blob([data.slice().buffer], { type: 'video/mp4' });
    } finally {
        ffmpeg.off('progress', report);
        await Promise.allSettled(
            [...names, output].map((name) => ffmpeg.deleteFile(name)),
        );
    }
}

export function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function canvasToBlob(
    canvas: HTMLCanvasElement,
    type = 'image/jpeg',
    quality = FRAME_JPEG_QUALITY,
): Promise<Blob> {
    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) =>
                blob
                    ? resolve(blob)
                    : reject(new Error('Frame capture failed')),
            type,
            quality,
        );
    });
}
