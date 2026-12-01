import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import useInView from '../hooks/useInView.js'

// Wolne miejsce wokół zdjęcia (px), żeby mogło się przesuwać i przechylać poza swoją ramkę
const PAD = 160
// Odpychanie od kursora: zasięg i maksymalne przesunięcie (px)
const REACH = 420
const PUSH = 90
// Przechył w radianach na 1px przesunięcia
const TILT = 0.007
const clampTilt = gsap.utils.clamp(-0.62, 0.62)
const clampLag = gsap.utils.clamp(-110, 110)
const clampBend = gsap.utils.clamp(-60, 60)

const vertexShader = /* glsl */ `
    uniform float uBend;
    varying vec2 vUv;

    void main() {
        vUv = uv;
        vec3 p = position;
        // wygięcie w łuk przy szybkim przewijaniu
        float y = uv.y * 2.0 - 1.0;
        p.z += (1.0 - y * y) * uBend;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
`

const fragmentShader = /* glsl */ `
    uniform sampler2D uMap;
    varying vec2 vUv;

    void main() {
        gl_FragColor = texture2D(uMap, vUv);
        #include <colorspace_fragment>
    }
`

function Plane({ src, slot, mouse }) {
    const mesh = useRef()
    const texture = useTexture(src, (t) => {
        t.colorSpace = THREE.SRGBColorSpace
    })
    const { size, camera } = useThree()

    const width = size.width - PAD * 2
    const height = size.height - PAD * 2

    const uniforms = useMemo(() => ({ uMap: { value: texture }, uBend: { value: 0 } }), [texture])

    // Kamera ustawiona tak, żeby 1 jednostka = 1 piksel na ekranie
    useEffect(() => {
        camera.position.z = size.height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        camera.updateProjectionMatrix()
    }, [camera, size.height])

    const state = useRef({ x: 0, y: 0, lag: 0, vel: 0, lastScroll: window.scrollY })
    const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

    useFrame((_, delta) => {
        const s = state.current
        const frames = Math.min(delta * 60, 3)

        // 1) Odpychanie od kursora
        let targetX = 0
        let targetY = 0
        if (!reduced && slot.current) {
            const r = slot.current.getBoundingClientRect()
            const dx = r.left + r.width / 2 - mouse.current.x
            const dy = r.top + r.height / 2 - mouse.current.y
            const dist = Math.hypot(dx, dy)
            if (dist > 0 && dist < REACH) {
                const force = (1 - dist / REACH) ** 2
                targetX = (dx / dist) * force * PUSH
                targetY = (dy / dist) * force * PUSH
            }
        }
        const k = 1 - Math.pow(1 - 0.07, frames)
        s.x += (targetX - s.x) * k
        s.y += (targetY - s.y) * k

        // 2) Bezwładność przy przewijaniu: zdjęcie zostaje lekko w tyle i wraca
        const scroll = window.scrollY
        const scrollDelta = reduced ? 0 : scroll - s.lastScroll
        s.lastScroll = scroll
        s.vel += (scrollDelta - s.vel) * 0.2
        s.lag = clampLag((s.lag + scrollDelta * 0.5) * Math.pow(0.9, frames))

        const offsetY = s.y + s.lag
        mesh.current.position.set(s.x, -offsetY, 0)
        mesh.current.rotation.y = clampTilt(s.x * TILT)
        mesh.current.rotation.x = clampTilt(offsetY * TILT * 0.6)
        uniforms.uBend.value = clampBend(s.vel * 3)
    })

    return (
        <mesh ref={mesh}>
            <planeGeometry args={[width, height, 24, 32]} />
            <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
        </mesh>
    )
}

export default function PortraitGL({ src, alt, className = '' }) {
    const slot = useRef(null)
    const inView = useInView(slot)
    const mouse = useRef({ x: -1e5, y: -1e5 })

    useEffect(() => {
        const onMove = (e) => {
            mouse.current.x = e.clientX
            mouse.current.y = e.clientY
        }
        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
    }, [])

    return (
        <div ref={slot} className={`relative ${className}`}>
            {/* zwykłe <img> trzyma wymiary i opis dla czytników ekranu; widać je tylko bez WebGL */}
            <img src={src} alt={alt} className="h-full w-full object-cover opacity-0" />

            <Canvas
                frameloop={inView ? 'always' : 'never'}
                dpr={[1, 2]}
                flat
                camera={{ fov: 30, near: 1, far: 5000 }}
                gl={{ alpha: true, antialias: true }}
                className="pointer-events-none"
                style={{ position: 'absolute', inset: -PAD, width: 'auto', height: 'auto' }}
            >
                <Suspense fallback={null}>
                    <Plane src={src} slot={slot} mouse={mouse} />
                </Suspense>
            </Canvas>
        </div>
    )
}
