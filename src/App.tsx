import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
    Clapperboard,
    Film,
    RotateCcw,
    Play,
    Pause,
    Plus,
    X,
    Maximize,
    ArrowUpRight,
    SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { FrameDriver, Palette } from '@/components/IntroScene';
const IntroScene = lazy(() => import('@/components/IntroScene'));
const INITIAL_LINES = ['20th', 'CENTURY', 'FOX'];
const PALETTE_LABELS: Record<Palette, string> = {
    rose: 'Rose dusk',
    gold: 'Golden hour',
    midnight: 'Midnight',
    crimson: 'Crimson',
    vampire: 'Vampire',
    mask: 'The Mask',
    upsidedown: 'Upside Down',
    skynet: 'Skynet',
    hogwarts: 'Hogwarts',
    middleearth: 'Middle-earth',
    galaxy: 'A galaxy far away',
};
const EXPORT_FPS = 30;
const EXPORT_FRAMES = EXPORT_FPS * 12;
const QUALITIES = {
    '480p': { width: 854, height: 480 },
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
} as const;
type Quality = keyof typeof QUALITIES;
type ExportJob = {
    id: number;
    phase: 'rendering' | 'encoding';
    lines: string[];
    palette: Palette;
    searchlights: boolean;
    quality: Quality;
    done: number;
    percent: number;
};
export default function App() {
    const [lines, setLines] = useState(INITIAL_LINES);
    const [palette, setPalette] = useState<Palette>('rose');
    const [playing, setPlaying] = useState(
        () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const [replay, setReplay] = useState(0);
    const [progress, setProgress] = useState(0);
    const [lights, setLights] = useState(true);
    const [message, setMessage] = useState('');
    const [quality, setQuality] = useState<Quality>('720p');
    const [job, setJob] = useState<ExportJob | null>(null);
    const [driver, setDriver] = useState<FrameDriver | null>(null);
    const stage = useRef<HTMLDivElement>(null);
    const exporting = job !== null;
    const jobId = job?.id;
    useEffect(() => {
        if (!driver || jobId === undefined) return;
        let cancelled = false;
        void (async () => {
            try {
                const { canvasToBlob, encodeFrames, downloadBlob } =
                    await import('@/lib/video-export');
                const frames: Blob[] = [];
                driver.renderAt(0);
                for (let i = 0; i < EXPORT_FRAMES && !cancelled; i++) {
                    driver.renderAt(i / EXPORT_FPS);
                    frames.push(await canvasToBlob(driver.canvas));
                    setJob((j) => j && { ...j, done: i + 1 });
                }
                if (cancelled) return;
                setJob((j) => j && { ...j, phase: 'encoding', percent: 0 });
                const video = await encodeFrames(frames, EXPORT_FPS, (p) =>
                    setJob((j) => j && { ...j, percent: p }),
                );
                downloadBlob(video, 'monument-intro.mp4');
                setMessage('Video exported as monument-intro.mp4');
            } catch (error) {
                setMessage(
                    'Video export failed: ' +
                        (error instanceof Error
                            ? error.message
                            : String(error)),
                );
            } finally {
                if (!cancelled) setJob(null);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [driver, jobId]);
    const startExport = () => {
        if (exporting) return;
        if (typeof WebAssembly === 'undefined') {
            setMessage(
                'Video export needs WebAssembly, which this browser lacks.',
            );
            return;
        }
        setMessage('');
        setJob({
            id: Date.now(),
            phase: 'rendering',
            lines,
            palette,
            searchlights: lights,
            quality,
            done: 0,
            percent: 0,
        });
    };
    const restart = () => {
        setReplay((n) => n + 1);
        setPlaying(true);
    };
    return (
        <main>
            <header className="app-header">
                <a className="brand" href="/" aria-label="Monument Studio home">
                    <Clapperboard size={23} strokeWidth={1.6} />
                    <span>
                        monument<span className="brand-light"> / studio</span>
                    </span>
                </a>
                <span className="header-caption">
                    A LITTLE HOLLYWOOD. ALL YOURS.
                </span>
                <span className="version">
                    <i /> INTERACTIVE 3D
                </span>
            </header>
            <section className="workspace">
                <div className="stage-column">
                    <div className="stage-heading">
                        <span>
                            <span className="eyebrow">
                                THE SOUND OF SOMETHING BIG
                            </span>
                            <h1>Your name. In lights.</h1>
                        </span>
                        <span className="scene-number">
                            SCENE 001 <span> / </span> THE MONUMENT
                        </span>
                    </div>
                    <div ref={stage} className={`stage palette-${palette}`}>
                        <Suspense
                            fallback={
                                <div className="loading">
                                    Setting the scene…
                                </div>
                            }
                        >
                            <IntroScene
                                lines={lines}
                                palette={palette}
                                playing={playing}
                                replay={replay}
                                searchlights={lights}
                                onProgress={setProgress}
                            />
                        </Suspense>
                        <div className="stage-top">
                            <span className="live-label">
                                <i /> LIVE PREVIEW
                            </span>
                            <Button
                                className="glass-button"
                                variant="ghost"
                                size="icon"
                                aria-label="Fullscreen preview"
                                onClick={async () => {
                                    try {
                                        if (!document.fullscreenElement)
                                            await stage.current?.requestFullscreen();
                                        else await document.exitFullscreen();
                                    } catch {
                                        setMessage(
                                            'Fullscreen is unavailable in this browser.',
                                        );
                                    }
                                }}
                            >
                                <Maximize size={16} />
                            </Button>
                        </div>
                        <div className="stage-bottom">
                            <span>A MONUMENTAL PRODUCTION</span>
                            <span>EST. RIGHT NOW</span>
                        </div>
                        <div className="vignette" />
                    </div>
                    <div className="transport">
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={
                                playing ? 'Pause animation' : 'Play animation'
                            }
                            onClick={() => setPlaying((v) => !v)}
                        >
                            {playing ? <Pause size={17} /> : <Play size={17} />}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Replay intro"
                            onClick={restart}
                        >
                            <RotateCcw size={16} />
                        </Button>
                        <span className="time">
                            00:
                            {String(Math.floor(progress * 12)).padStart(2, '0')}
                        </span>
                        <progress
                            className="timeline"
                            aria-label="Intro progress"
                            value={progress}
                            max={1}
                        />
                        <span className="time">00:12</span>
                        <span className="transport-note">
                            {progress >= 1
                                ? 'HOLDING THE SHOT'
                                : playing
                                  ? 'CAMERA ROLLING'
                                  : 'PAUSED'}
                        </span>
                    </div>
                    <div className="under-stage">
                        <span>
                            {progress >= 1
                                ? 'Drag to explore. Scroll to get closer.'
                                : 'Inspired by the golden age of the silver screen.'}
                        </span>
                        <span>
                            BUILT IN THREE DIMENSIONS <ArrowUpRight size={13} />
                        </span>
                    </div>
                </div>
                <aside className="editor">
                    <div className="editor-title">
                        <SlidersHorizontal size={17} />
                        <h2>Make it yours</h2>
                        <span>01—03</span>
                    </div>
                    <div className="editor-section">
                        <div className="section-label">
                            <span>01</span>
                            <h3>The title</h3>
                        </div>
                        <p>
                            Big words deserve a big entrance.
                            <br />
                            One line, one level of the monument.
                        </p>
                        <div className="line-list">
                            {lines.map((line, i) => (
                                <div className="line-field" key={i}>
                                    <label htmlFor={`line-${i}`}>
                                        LINE {String(i + 1).padStart(2, '0')}
                                        {i === 0 && <span>THE HEADLINER</span>}
                                    </label>
                                    <div className="input-wrap">
                                        <Input
                                            id={`line-${i}`}
                                            value={line}
                                            maxLength={24}
                                            placeholder="Your text"
                                            onChange={(e) =>
                                                setLines((old) =>
                                                    old.map((v, j) =>
                                                        j === i
                                                            ? e.target.value
                                                            : v,
                                                    ),
                                                )
                                            }
                                        />
                                        {lines.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                aria-label={`Remove line ${i + 1}`}
                                                onClick={() =>
                                                    setLines((old) =>
                                                        old.filter(
                                                            (_, j) => j !== i,
                                                        ),
                                                    )
                                                }
                                            >
                                                <X size={13} />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button
                            className="add-line"
                            variant="ghost"
                            disabled={lines.length >= 5}
                            onClick={() =>
                                setLines((old) => [...old, 'PICTURES'])
                            }
                        >
                            <Plus size={14} /> Add a line{' '}
                            <span>{lines.length}/5</span>
                        </Button>
                    </div>
                    <div className="editor-section">
                        <div className="section-label">
                            <span>02</span>
                            <h3>The atmosphere</h3>
                        </div>
                        <p>Set the mood for your opening shot.</p>
                        <div className="palette-options">
                            {(
                                Object.entries(PALETTE_LABELS) as [
                                    Palette,
                                    string,
                                ][]
                            ).map(([value, label]) => (
                                <button
                                    key={value}
                                    className={`palette-option ${palette === value ? 'selected' : ''}`}
                                    onClick={() => setPalette(value)}
                                    aria-pressed={palette === value}
                                >
                                    <span className={`swatch ${value}`} />
                                    <span>{label}</span>
                                </button>
                            ))}
                        </div>
                        <label className="toggle-row" htmlFor="searchlights">
                            <span>
                                Searchlights
                                <span className="sub-label">
                                    A touch of premiere-night magic
                                </span>
                            </span>
                            <input
                                id="searchlights"
                                type="checkbox"
                                checked={lights}
                                onChange={(e) => setLights(e.target.checked)}
                            />
                        </label>
                    </div>
                    <div className="editor-section final-section">
                        <div className="section-label">
                            <span>03</span>
                            <h3>Action.</h3>
                        </div>
                        <div
                            className="quality-options"
                            aria-label="Video quality"
                        >
                            {(Object.keys(QUALITIES) as Quality[]).map((q) => (
                                <button
                                    key={q}
                                    type="button"
                                    aria-pressed={quality === q}
                                    className={`quality-option ${quality === q ? 'selected' : ''}`}
                                    disabled={exporting}
                                    onClick={() => setQuality(q)}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                        <Button
                            className="export-button"
                            disabled={exporting}
                            onClick={startExport}
                            style={
                                {
                                    '--export-progress': !job
                                        ? 0
                                        : job.phase === 'rendering'
                                          ? (job.done / EXPORT_FRAMES) * 0.5
                                          : 0.5 + job.percent * 0.5,
                                } as React.CSSProperties
                            }
                        >
                            <Film size={15} />
                            {!job
                                ? 'Export as video'
                                : job.phase === 'rendering'
                                  ? `Rendering frame ${job.done} / ${EXPORT_FRAMES}`
                                  : `Encoding ${Math.round(job.percent * 100)}%`}
                            <span>MP4 {job?.quality ?? quality}</span>
                        </Button>
                        {message && (
                            <output className="message">{message}</output>
                        )}
                    </div>
                    <div className="editor-footnote">
                        YOUR WORDS. A CINEMATIC ENTRANCE.
                    </div>
                </aside>
            </section>
            {job && (
                <div
                    className="export-stage"
                    aria-hidden
                    style={{
                        width: QUALITIES[job.quality].width,
                        height: QUALITIES[job.quality].height,
                    }}
                >
                    <Suspense fallback={null}>
                        <IntroScene
                            lines={job.lines}
                            palette={job.palette}
                            searchlights={job.searchlights}
                            playing={false}
                            manual
                            onFrameDriver={setDriver}
                        />
                    </Suspense>
                </div>
            )}
            <footer>
                <span>
                    MONUMENT STUDIO <span className="footer-cross">✳</span> AN
                    EXPERIMENT IN MAIN CHARACTER ENERGY
                </span>
                <span>Made for the opening credits.</span>
            </footer>
        </main>
    );
}
