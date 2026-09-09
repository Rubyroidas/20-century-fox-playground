import { lazy, Suspense, useRef, useState } from 'react';
import {
    Clapperboard,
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
import type { Palette } from '@/components/IntroScene';
const IntroScene = lazy(() => import('@/components/IntroScene'));
const INITIAL_LINES = ['20th', 'CENTURY', 'FOX'];
export default function App() {
    const [lines, setLines] = useState(INITIAL_LINES);
    const [palette, setPalette] = useState<Palette>('rose');
    const [playing, setPlaying] = useState(
        () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const [replay, setReplay] = useState(0);
    const [progress, setProgress] = useState(0);
    const [lights, setLights] = useState(true);
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState('');
    const stage = useRef<HTMLDivElement>(null);
    const restart = () => {
        setReplay((n) => n + 1);
        setPlaying(true);
    };
    async function copyLines() {
        try {
            await navigator.clipboard.writeText(JSON.stringify(lines, null, 2));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setMessage(
                'Clipboard unavailable. Your text array: ' +
                    JSON.stringify(lines),
            );
        }
    }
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
                            {(['rose', 'gold', 'midnight'] as const).map(
                                (value) => (
                                    <button
                                        key={value}
                                        className={`palette-option ${palette === value ? 'selected' : ''}`}
                                        onClick={() => setPalette(value)}
                                        aria-pressed={palette === value}
                                    >
                                        <span className={`swatch ${value}`} />
                                        <span>
                                            {value === 'rose'
                                                ? 'Rose dusk'
                                                : value === 'gold'
                                                  ? 'Golden hour'
                                                  : 'Midnight'}
                                        </span>
                                    </button>
                                ),
                            )}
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
                        <Button className="replay-button" onClick={restart}>
                            <Play size={15} fill="currentColor" /> Replay the
                            intro <span>↗</span>
                        </Button>
                        <Button
                            className="copy-button"
                            variant="ghost"
                            onClick={copyLines}
                        >
                            {copied
                                ? 'Text array copied'
                                : 'Copy text as a string array'}
                            <span>{'{ }'}</span>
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
