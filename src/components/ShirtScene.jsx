import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { asset } from '../asset.js'
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const MODEL_URL = asset('/models/scene.gltf')
const TARGET_HEIGHT = 2.4

// Wersja modelu przerobiona na materiał tkaniny (matowy, z delikatnym "sheen").
function useFabricScene() {
    const { scene } = useGLTF(MODEL_URL)

    return useMemo(() => {
        const root = scene.clone(true)

        root.traverse((child) => {
            if (!child.isMesh) return
            const old = child.material
            child.material = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color('#ffffff'),
                roughness: 0.85,
                metalness: 0,
                sheen: 1,
                sheenRoughness: 0.55,
                sheenColor: new THREE.Color('#ffffff'),
                side: THREE.DoubleSide,
            })
            old?.dispose?.()
        })

        return root
    }, [scene])
}

function Shirt3D({ pointer, section }) {
    const intro = useRef()
    const group = useRef()
    const fitted = useRef()
    const model = useFabricScene()

    // Wejście: GSAP animuje obiekt Three.js, gdy sekcja wjedzie na ekran
    useGSAP(() => {
        if (!intro.current || !section.current) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        const tl = gsap.timeline({
            defaults: { duration: 2.2, ease: 'expo.out' },
            scrollTrigger: { trigger: section.current, start: 'top 65%', once: true },
        })
        tl.from(intro.current.position, { y: -0.6 })
            .from(intro.current.rotation, { y: -Math.PI * 0.75 }, 0)
            .from(intro.current.scale, { x: 0.8, y: 0.8, z: 0.8 }, 0)
    })

    // Model ma dziwne współrzędne (setki jednostek od środka).
    // Centrujemy go i skalujemy do stałej wysokości.
    useLayoutEffect(() => {
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const scale = TARGET_HEIGHT / size.y

        fitted.current.scale.setScalar(scale)
        fitted.current.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
    }, [model])

    useFrame((state, delta) => {
        const t = state.clock.elapsedTime
        // wolne, lekkie "oddychanie" + podążanie za myszą z opóźnieniem
        const targetY = Math.sin(t * 0.35) * 0.25 + pointer.current.x * 0.6
        const targetX = pointer.current.y * -0.2
        const k = 1 - Math.pow(0.001, delta)

        group.current.rotation.y += (targetY - group.current.rotation.y) * k
        group.current.rotation.x += (targetX - group.current.rotation.x) * k
        group.current.position.y = Math.sin(t * 0.6) * 0.04
    })

    return (
        <group ref={intro}>
            <group ref={group}>
                <group ref={fitted}>
                    <primitive object={model} />
                </group>
            </group>
        </group>
    )
}

function Lights() {
    return (
        <>
            <ambientLight intensity={0.35} />
            {/* światło kluczowe */}
            <spotLight position={[3, 4, 4]} angle={0.5} penumbra={1} intensity={45} />
            {/* kontra z tyłu (rim light) */}
            <spotLight position={[-4, 2, -3]} angle={0.6} penumbra={1} intensity={90} color="#9bb4ff" />

            {/* "softboxy" zamiast pobieranego HDRI - odbicia i miękkie światło z otoczenia */}
            <Environment resolution={256}>
                <Lightformer form="rect" intensity={1.2} position={[0, 5, 2]} scale={[8, 3, 1]} />
                <Lightformer form="rect" intensity={1.4} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
                <Lightformer form="rect" intensity={1.0} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
            </Environment>
        </>
    )
}

export default function ShirtScene() {
    const root = useRef(null)

    // wspólna pozycja myszy (-1..1), czytana w pętli renderu
    const pointer = useRef({ x: 0, y: 0 })

    const onPointerMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointer.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1
    }

    useGSAP(
        () => {
            const mm = gsap.matchMedia()
            mm.add('(prefers-reduced-motion: no-preference)', () => {
                SplitText.create('[data-hero-meta]', {
                    type: 'lines',
                    mask: 'lines',
                    onSplit: (self) =>
                        gsap.from(self.lines, {
                            yPercent: 110,
                            duration: 1.2,
                            ease: 'power4.out',
                            stagger: 0.08,
                            delay: 0.2,
                            scrollTrigger: { trigger: root.current, start: 'top 65%', once: true },
                        }),
                })
            })
        },
        { scope: root },
    )

    return (
        <section
            ref={root}
            id="scene3d"
            className="relative h-svh w-full overflow-hidden bg-[#F6F4F1]"
            onPointerMove={onPointerMove}
        >
            <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.1, 6.6], fov: 32 }}
                gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25 }}
            >
                <Suspense fallback={null}>
                    <Lights />
                    <Shirt3D pointer={pointer} section={root} />
                </Suspense>
            </Canvas>

            <h1 className="sr-only">BLANK 001 — White Tee</h1>

            <p
                data-hero-meta
                className="pointer-events-none absolute right-6 bottom-6 text-right text-sm leading-[1.15] text-black/80 md:right-[150px] md:text-base"
            >
                “BLANK 001” White Tee
                <br />
                Limited run of 300 pieces
                <br />
                Drop 12.12.2026 12:00 CET
            </p>
        </section>
    )
}

useGLTF.preload(MODEL_URL)
