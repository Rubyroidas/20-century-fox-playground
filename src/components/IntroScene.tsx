import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { monumentFont as font, prepareMonumentText } from '@/lib/monument-font';
export type Palette = keyof typeof COLORS;
export type FrameDriver = {
    renderAt: (seconds: number) => void;
    canvas: HTMLCanvasElement;
};
export type IntroProps = {
    lines: string[];
    palette?: Palette;
    playing?: boolean;
    replay?: number;
    searchlights?: boolean;
    onProgress?: (value: number) => void;
    /** Disable the frame loop; frames are rendered only through the FrameDriver. */
    manual?: boolean;
    onFrameDriver?: (driver: FrameDriver | null) => void;
};
const COLORS = {
    rose: {
        stone: '#eeae9f',
        side: '#a75169',
        sky: '#3c3e70',
        horizon: '#d596aa',
        light: '#ffe3cc',
        ground: '#58445c',
    },
    gold: {
        stone: '#edc17d',
        side: '#946036',
        sky: '#2e416b',
        horizon: '#d88762',
        light: '#fff0c2',
        ground: '#463c52',
    },
    midnight: {
        stone: '#b2c9dd',
        side: '#535e98',
        sky: '#080f2e',
        horizon: '#3e4676',
        light: '#dce8ff',
        ground: '#141c38',
    },
    crimson: {
        stone: '#eab3ac',
        side: '#8c1026',
        sky: '#2a0410',
        horizon: '#96132c',
        light: '#ffd0c4',
        ground: '#3a0a12',
    },
    vampire: {
        stone: '#d9d2d8',
        side: '#5a1020',
        sky: '#0b0610',
        horizon: '#3a0f1e',
        light: '#e8d9e6',
        ground: '#150a14',
    },
    mask: {
        stone: '#f6e05e',
        side: '#2f9e52',
        sky: '#1d1140',
        horizon: '#8f4fb5',
        light: '#fff6b0',
        ground: '#221338',
    },
    upsidedown: {
        stone: '#e34234',
        side: '#7a1208',
        sky: '#050507',
        horizon: '#2a0604',
        light: '#ff6a4d',
        ground: '#0b0a0c',
    },
    skynet: {
        stone: '#c3cbd2',
        side: '#4a5560',
        sky: '#05070a',
        horizon: '#5a1410',
        light: '#ff3b2f',
        ground: '#0d1014',
    },
    hogwarts: {
        stone: '#e6cf9a',
        side: '#6e1220',
        sky: '#0d1430',
        horizon: '#2f2a55',
        light: '#ffe1a8',
        ground: '#1a1526',
    },
    middleearth: {
        stone: '#dcd3b4',
        side: '#5c6b3e',
        sky: '#2c3a4a',
        horizon: '#b5a171',
        light: '#fff2cf',
        ground: '#2b3327',
    },
    galaxy: {
        stone: '#f5d033',
        side: '#8a6a10',
        sky: '#01020a',
        horizon: '#0a1030',
        light: '#ffe97a',
        ground: '#05060f',
    },
};
type Colors = typeof COLORS.rose;
function Block({
    position,
    size,
    color,
}: {
    position: [number, number, number];
    size: [number, number, number];
    color: string;
}) {
    return (
        <mesh position={position} castShadow receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial color={color} roughness={0.84} />
        </mesh>
    );
}
const PLATEAU_DEPTH = 5.8;
const PLATEAU_Z = -0.55;
const LETTER_FRONT = 2;
const LETTER_Z_SCALE = 3;
// Letters run from their front face all the way to the back edge of the plateau.
const LETTER_DEPTH =
    (LETTER_FRONT - (PLATEAU_Z - PLATEAU_DEPTH / 2)) / LETTER_Z_SCALE;
function Lettering({
    text,
    y,
    height,
    colors,
    x = 0,
    width = 8.5,
}: {
    text: string;
    y: number;
    height: number;
    colors: Colors;
    x?: number;
    width?: number;
}) {
    const geometry = useMemo(() => {
        const safeText = prepareMonumentText(text);
        const geo = new TextGeometry(safeText || ' ', {
            font,
            size: 1,
            depth: LETTER_DEPTH,
            curveSegments: 8,
            bevelEnabled: true,
            bevelThickness: 0.012,
            bevelSize: 0.009,
            bevelSegments: 2,
        });
        geo.computeBoundingBox();
        const b = geo.boundingBox!;
        if (!b.isEmpty()) {
            const w = b.max.x - b.min.x;
            const h = b.max.y - b.min.y;
            geo.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -LETTER_DEPTH);
            geo.scale(
                Math.min(
                    width / Math.max(w, 0.01),
                    (height / Math.max(h, 0.01)) * 1.35,
                ),
                height / Math.max(h, 0.01),
                LETTER_Z_SCALE,
            );
        }
        return geo;
    }, [text, height, width]);
    useEffect(() => () => geometry.dispose(), [geometry]);
    return (
        <mesh geometry={geometry} position={[x, y, LETTER_FRONT]} castShadow receiveShadow>
            <meshStandardMaterial
                attach="material-0"
                color={colors.stone}
                roughness={0.65}
            />
            <meshStandardMaterial
                attach="material-1"
                color={colors.side}
                roughness={0.78}
            />
        </mesh>
    );
}
function Monument({ lines, colors }: { lines: string[]; colors: Colors }) {
    const rowHeight = lines.length > 3 ? 1.2 : 1.65;
    return (
        <group>
            <Block
                position={[0, 0.25, 0]}
                size={[13.5, 0.5, 9]}
                color={colors.side}
            />
            <Block
                position={[0, 0.65, 0]}
                size={[12.6, 0.3, 8.3]}
                color={colors.stone}
            />
            <Block
                position={[0, 1.5, 0]}
                size={[11.7, 1.4, 7.5]}
                color={colors.stone}
            />
            <Block
                position={[0, 2.25, 0]}
                size={[12, 0.2, 7.8]}
                color={colors.side}
            />
            <Block
                position={[0, 2.48, 0]}
                size={[11.3, 0.3, 7]}
                color={colors.stone}
            />
            {lines.map((line, i) => {
                const y = 2.75 + (lines.length - i - 1) * (rowHeight + 0.22);
                return (
                    <group key={i}>
                        <Block
                            position={[0, y - 0.12, PLATEAU_Z]}
                            size={[9.7, 0.22, PLATEAU_DEPTH]}
                            color={colors.stone}
                        />
                        {i === 0 && /^\d+(st|nd|rd|th)$/i.test(line) ? (
                            <>
                                <Lettering
                                    text={line.replace(/[a-z]+$/i, '')}
                                    x={-1}
                                    width={6.4}
                                    y={y}
                                    height={2.75}
                                    colors={colors}
                                />
                                <Lettering
                                    text={line.match(/[a-z]+$/i)![0]}
                                    x={3.25}
                                    width={1.5}
                                    y={y + 0.1}
                                    height={0.85}
                                    colors={colors}
                                />
                            </>
                        ) : (
                            <Lettering
                                text={line}
                                y={y}
                                height={i === 0 ? 2.75 : rowHeight}
                                colors={colors}
                            />
                        )}
                    </group>
                );
            })}
            {[-1, 1].map((side) => (
                <group key={side} position={[side * 7.3, 0, -1.3]}>
                    <Block
                        position={[0, 1.4, 0]}
                        size={[2, 2.8, 3.8]}
                        color={colors.side}
                    />
                    <Block
                        position={[0, 2.9, 0]}
                        size={[2.3, 0.22, 4]}
                        color={colors.stone}
                    />
                    <Block
                        position={[0, 3.2, 0]}
                        size={[1.6, 0.4, 3.2]}
                        color={colors.stone}
                    />
                    {[-0.55, 0, 0.55].map((x) => (
                        <Block
                            key={x}
                            position={[x, 1.5, 1.94]}
                            size={[0.13, 2.4, 0.12]}
                            color={colors.stone}
                        />
                    ))}
                </group>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
                <Block
                    key={i}
                    position={[0, 0.08 + i * 0.1, 5.2 - i * 0.28]}
                    size={[5, 0.16 + i * 0.2, 1.2]}
                    color={colors.stone}
                />
            ))}
            <pointLight
                position={[-5, 10, 6]}
                intensity={85}
                color={colors.light}
                distance={24}
            />
        </group>
    );
}
function Searchlight({
    position,
    phase,
    time,
    colors,
}: {
    position: [number, number, number];
    phase: number;
    time: React.RefObject<number>;
    colors: Colors;
}) {
    const pivot = useRef<THREE.Group>(null);
    useFrame(() => {
        if (pivot.current) {
            pivot.current.rotation.z =
                Math.sin(time.current * 0.32 + phase) * 0.55;
            pivot.current.rotation.x =
                Math.cos(time.current * 0.26 + phase) * 0.42;
        }
    });
    const uniforms = useMemo(
        () => ({ color: { value: new THREE.Color(colors.light) } }),
        [colors.light],
    );
    return (
        <group position={position}>
            <mesh position={[0, -0.25, 0]}>
                <cylinderGeometry args={[0.5, 0.65, 0.5, 24]} />
                <meshStandardMaterial color={colors.side} />
            </mesh>
            <group ref={pivot}>
                <mesh
                    rotation={[Math.PI, 0, 0]}
                    position={[0, 13, 0]}
                    renderOrder={2}
                >
                    <coneGeometry args={[3.1, 26, 32, 1, true]} />
                    <shaderMaterial
                        transparent
                        depthWrite={false}
                        side={THREE.DoubleSide}
                        blending={THREE.AdditiveBlending}
                        uniforms={uniforms}
                        vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
                        fragmentShader="varying vec2 vUv; uniform vec3 color; void main(){float a=pow(vUv.y,1.5)*0.13;gl_FragColor=vec4(color,a);}"
                    />
                </mesh>
                <mesh>
                    <sphereGeometry args={[0.28, 16, 16]} />
                    <meshBasicMaterial color={colors.light} />
                </mesh>
            </group>
        </group>
    );
}
function Sky({ colors }: { colors: Colors }) {
    const uniforms = useMemo(
        () => ({
            top: { value: new THREE.Color(colors.sky) },
            bottom: { value: new THREE.Color(colors.horizon) },
        }),
        [colors],
    );
    return (
        <mesh>
            <sphereGeometry args={[160, 32, 16]} />
            <shaderMaterial
                side={THREE.BackSide}
                depthWrite={false}
                uniforms={uniforms}
                vertexShader="varying vec3 vPosition; void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
                fragmentShader="varying vec3 vPosition;uniform vec3 top;uniform vec3 bottom;void main(){float h=normalize(vPosition).y;float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 c=mix(bottom,top,smoothstep(-0.04,0.62,h));gl_FragColor=vec4(c+(grain-0.5)*0.035,1.0);}"
            />
        </mesh>
    );
}
function World({
    lines,
    palette = 'rose',
    playing = true,
    replay = 0,
    searchlights = true,
    onProgress,
    onFrameDriver,
}: IntroProps) {
    const { camera, size, gl, advance } = useThree();
    const time = useRef(0);
    const elapsed = useRef(0);
    const report = useRef(-1);
    const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
    const colors = COLORS[palette];
    const center = 4.5 + Math.max(0, lines.length - 3) * 0.28;
    useEffect(() => {
        elapsed.current = 0;
        report.current = -1;
        onProgress?.(0);
    }, [replay, onProgress]);
    useEffect(() => {
        if (!onFrameDriver) return;
        onFrameDriver({
            canvas: gl.domElement,
            renderAt(seconds) {
                elapsed.current = seconds;
                time.current = seconds;
                advance(seconds, true);
            },
        });
        return () => onFrameDriver(null);
    }, [onFrameDriver, gl, advance]);
    useFrame((_, delta) => {
        if (playing) {
            time.current += Math.min(delta, 0.05);
            elapsed.current = Math.min(
                12,
                elapsed.current + Math.min(delta, 0.05),
            );
        }
        const t = elapsed.current / 12;
        const eased = 1 - Math.pow(1 - t, 3);
        if (t < 1) {
            const a = Math.max(1, 1.35 / (size.width / size.height));
            camera.position.set(
                (15 - eased * 4.5) * a,
                5.8 + eased * 2.4,
                (15 + eased * 6) * a,
            );
            camera.lookAt(0, center, 0);
            if (controls.current) {
                controls.current.target.set(0, center, 0);
                controls.current.update();
            }
        }
        if (controls.current) controls.current.enabled = t >= 1;
        const tick = Math.floor(t * 120);
        if (tick !== report.current) {
            report.current = tick;
            onProgress?.(t);
        }
    });
    return (
        <>
            <Sky colors={colors} />
            <fog attach="fog" args={[colors.ground, 45, 110]} />
            <ambientLight intensity={0.8} color={colors.horizon} />
            <hemisphereLight args={[colors.light, colors.side, 1.1]} />
            <directionalLight
                position={[-12, 16, 15]}
                intensity={3.5}
                color={colors.light}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-18}
                shadow-camera-right={18}
                shadow-camera-top={18}
                shadow-camera-bottom={-10}
                shadow-normalBias={0.04}
            />
            <directionalLight
                position={[8, 7, -12]}
                intensity={1.3}
                color={colors.horizon}
            />
            <Monument lines={lines.length ? lines : ['']} colors={colors} />
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -0.03, 0]}
                receiveShadow
            >
                <planeGeometry args={[220, 220]} />
                <meshStandardMaterial color={colors.ground} roughness={1} />
            </mesh>
            {Array.from({ length: 30 }, (_, i) => {
                const h = 1 + Math.sin(i * 7.3) ** 2 * 5;
                return (
                    <Block
                        key={i}
                        position={[(i - 15) * 3.4, h / 2, -16 - (i % 4) * 4]}
                        size={[2.5, h, 3]}
                        color={colors.ground}
                    />
                );
            })}
            {searchlights && (
                <>
                    {[-1, 1].map((side, i) => (
                        <Searchlight
                            key={side}
                            position={[side * 7.3, 3.5, -1.3]}
                            phase={i * 2.7 + 0.5}
                            time={time}
                            colors={colors}
                        />
                    ))}
                    <Searchlight
                        position={[-10, 1, -8]}
                        phase={4.2}
                        time={time}
                        colors={colors}
                    />
                    <Searchlight
                        position={[10, 1, -9]}
                        phase={1.5}
                        time={time}
                        colors={colors}
                    />
                </>
            )}
            <OrbitControls
                ref={controls}
                enabled={false}
                enablePan={false}
                minDistance={15}
                maxDistance={45}
                minPolarAngle={0.45}
                maxPolarAngle={Math.PI / 2 - 0.03}
                target={[0, center, 0]}
            />
        </>
    );
}
class SceneBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    render() {
        return this.state.failed ? (
            <div className="loading">
                The 3D scene could not start. Please enable WebGL and reload.
            </div>
        ) : (
            this.props.children
        );
    }
}
export default function IntroScene({ manual = false, ...props }: IntroProps) {
    return (
        <SceneBoundary>
            <Canvas
                shadows
                frameloop={manual ? 'never' : 'always'}
                dpr={manual ? 1 : [1, 1.75]}
                camera={{
                    position: [10.5, 8.2, 21],
                    fov: 38,
                    near: 0.1,
                    far: 250,
                }}
                gl={{
                    antialias: true,
                    alpha: false,
                    preserveDrawingBuffer: manual,
                }}
                fallback={
                    <div className="loading">
                        This experience needs WebGL enabled.
                    </div>
                }
            >
                <World {...props} />
            </Canvas>
        </SceneBoundary>
    );
}
