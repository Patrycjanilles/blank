import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { asset } from '../asset.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const IMAGES = [
    { src: asset('/media/shirt-front.jpg'), alt: 'BLANK 001 white tee, front' },
    { src: asset('/media/shirt-back.jpg'), alt: 'BLANK 001 white tee, back' },
    { src: asset('/media/shirt-detail.jpg'), alt: 'Close-up of the ribbed neckline and cotton jersey' },
]

const SIZES = [
    { label: 'XS', available: true },
    { label: 'S', available: true },
    { label: 'M', available: true },
    { label: 'L', available: true },
    { label: 'XL', available: false },
]

const PERKS = ['Limited run of 300 numbered pieces', '14-day return period', 'Free shipping across the EU']

const DETAILS = [
    {
        title: 'Description',
        body: [
            'Fitted crew-neck T-shirt with short cap sleeves and a ribbed neckline.',
            'No logo, no print the only mark is the hand-numbered inner label.',
            'Made in Poland.',
        ],
    },
    {
        title: 'Composition & care',
        body: ['100% organic cotton, 220 g/m² single jersey.', 'Wash at 30°C inside out. Do not tumble dry.'],
    },
    {
        title: 'Shipping & returns',
        body: ['Ships within 1–2 business days after the drop.', 'You can return any item within 14 days of delivery.'],
    },
]

const pad = (n) => String(n).padStart(2, '0')

function Gallery() {
    const root = useRef(null)
    const slides = useRef([])
    const current = useRef(0)
    const busy = useRef(false)
    const [index, setIndex] = useState(0)

    const { contextSafe } = useGSAP(
        () => {
            gsap.set(slides.current, { zIndex: (i) => (i === 0 ? 1 : 0) })

            gsap.from(root.current, {
                clipPath: 'inset(100% 0% 0% 0%)',
                duration: 1.4,
                ease: 'expo.inOut',
                scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
            })
        },
        { scope: root },
    )

    // Nowe zdjęcie odsłania się maską (clip-path) z kierunku kliknięcia
    const go = contextSafe((dir) => {
        if (busy.current) return
        busy.current = true

        const from = current.current
        const to = (from + dir + IMAGES.length) % IMAGES.length
        const incoming = slides.current[to]
        const outgoing = slides.current[from]
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        current.current = to
        setIndex(to)

        gsap.set(outgoing, { zIndex: 1 })
        gsap.set(incoming, { zIndex: 2 })

        gsap.timeline({
            defaults: { duration: reduce ? 0 : 1, ease: 'power3.inOut' },
            onComplete: () => {
                gsap.set(outgoing, { zIndex: 0 })
                gsap.set(outgoing.firstChild, { xPercent: 0 })
                busy.current = false
            },
        })
            .fromTo(
                incoming,
                { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)' },
            )
            .fromTo(incoming.firstChild, { scale: 1.15, xPercent: dir * 10 }, { scale: 1, xPercent: 0 }, 0)
            .to(outgoing.firstChild, { xPercent: -dir * 20 }, 0)
    })

    const onKeyDown = (e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
    }

    return (
        <div
            ref={root}
            className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFECE7] md:max-h-[72vh]"
            role="region"
            aria-roledescription="carousel"
            aria-label="Product images"
            tabIndex={0}
            onKeyDown={onKeyDown}
        >
            {IMAGES.map((img, i) => (
                <div
                    key={img.src}
                    ref={(el) => (slides.current[i] = el)}
                    className="absolute inset-0 overflow-hidden"
                    aria-hidden={i !== index}
                >
                    <img src={img.src} alt={img.alt} className="h-full w-full object-cover" draggable={false} />
                </div>
            ))}

            <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="absolute top-1/2 left-2 z-10 -translate-y-1/2 p-4 text-2xl text-black/70 transition-colors hover:text-[#0307fd]"
            >
                ‹
            </button>
            <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next image"
                className="absolute top-1/2 right-2 z-10 -translate-y-1/2 p-4 text-2xl text-black/70 transition-colors hover:text-[#0307fd]"
            >
                ›
            </button>

            <p className="absolute bottom-5 left-5 z-10 text-xs tabular-nums text-black/60" aria-live="polite">
                {pad(index + 1)} / {pad(IMAGES.length)}
            </p>
        </div>
    )
}

function Accordion({ title, body }) {
    const panel = useRef(null)
    const icon = useRef(null)
    const [open, setOpen] = useState(false)
    const { contextSafe } = useGSAP()

    const toggle = contextSafe(() => {
        const next = !open
        setOpen(next)
        gsap.to(panel.current, { height: next ? 'auto' : 0, duration: 0.6, ease: 'power3.inOut' })
        gsap.to(icon.current, { rotation: next ? 45 : 0, duration: 0.4, ease: 'power2.out' })
    })

    return (
        <div className="border-t border-black/15">
            <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                className="flex w-full items-center justify-between py-4 text-left text-sm"
            >
                {title}
                <span ref={icon} className="inline-block text-lg leading-none" aria-hidden="true">
                    +
                </span>
            </button>
            <div ref={panel} className="h-0 overflow-hidden" inert={!open}>
                <div className="flex flex-col gap-2 pb-5 text-sm leading-snug text-black/60">
                    {body.map((line) => (
                        <p key={line}>{line}</p>
                    ))}
                </div>
            </div>
        </div>
    )
}

function ProductInfo() {
    const root = useRef(null)
    const sizesRow = useRef(null)
    const label = useRef(null)
    const resetCall = useRef(null)
    const [size, setSize] = useState(null)
    const [status, setStatus] = useState('')

    const { contextSafe } = useGSAP(
        () => {
            gsap.from('[data-info]', {
                autoAlpha: 0,
                y: 24,
                duration: 1,
                ease: 'power3.out',
                stagger: 0.08,
                scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
            })
        },
        { scope: root },
    )

    const addToCart = contextSafe(() => {
        if (!size) {
            setStatus('Please select a size.')
            gsap.fromTo(sizesRow.current, { x: 0 }, { keyframes: { x: [-8, 8, -5, 5, 0] }, duration: 0.45, ease: 'none' })
            return
        }

        setStatus(`Size ${size} added to your cart.`)
        // Tekst przycisku przewija się do "Added" i po chwili wraca
        resetCall.current?.kill()
        gsap.to(label.current, { yPercent: -50, duration: 0.5, ease: 'power3.inOut' })
        resetCall.current = gsap.delayedCall(2.2, () => {
            gsap.to(label.current, { yPercent: 0, duration: 0.5, ease: 'power3.inOut' })
        })
    })

    return (
        <div ref={root} className="flex flex-col">
            <p data-info className="text-xs tracking-wide uppercase">
                ● BLANK 001
            </p>
            <h2 data-info className="mt-4 text-[clamp(2rem,3.2vw,3rem)] leading-none font-medium tracking-[-0.02em]">
                White Tee
            </h2>
            <p data-info className="mt-3 text-lg tabular-nums">
                249,00 PLN
            </p>

            <fieldset data-info className="mt-10">
                <legend className="mb-3 text-sm text-black/60">Size</legend>
                <div ref={sizesRow} className="grid grid-cols-5 gap-2">
                    {SIZES.map((s) => (
                        <label key={s.label} className={s.available ? 'cursor-pointer' : 'cursor-not-allowed'}>
                            <input
                                type="radio"
                                name="size"
                                value={s.label}
                                disabled={!s.available}
                                checked={size === s.label}
                                onChange={() => {
                                    setSize(s.label)
                                    setStatus('')
                                }}
                                className="peer sr-only"
                            />
                            <span className="flex h-11 items-center justify-center border border-black/20 px-3 text-sm transition-colors peer-checked:border-black peer-checked:bg-black peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-[#0307fd] peer-disabled:text-black/30 peer-disabled:line-through hover:border-black">
                                {s.label}
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <button
                data-info
                type="button"
                onClick={addToCart}
                className="mt-6 h-14 w-full overflow-hidden bg-black text-sm tracking-wide text-white uppercase transition-colors hover:bg-[#0307fd]"
            >
                <span ref={label} className="flex flex-col">
                    <span className="flex h-14 items-center justify-center">Add to cart</span>
                    <span className="flex h-14 items-center justify-center" aria-hidden="true">
                        Added ✓
                    </span>
                </span>
            </button>
            <p className="mt-3 min-h-5 text-sm text-black/60" role="status">
                {status}
            </p>

            <ul data-info className="mt-6 flex flex-col gap-1 text-sm text-black/60">
                {PERKS.map((perk) => (
                    <li key={perk}>— {perk}</li>
                ))}
            </ul>

            <div data-info className="mt-10 border-b border-black/15">
                {DETAILS.map((d) => (
                    <Accordion key={d.title} title={d.title} body={d.body} />
                ))}
            </div>
        </div>
    )
}

export default function Buy() {
    return (
        <section id="buy" className="px-8 pt-32 pb-40 text-[#1a1a1a] md:px-16 lg:px-24">
            <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-6">
                    <Gallery />
                </div>
                <div className="md:sticky md:top-32 md:col-span-4 md:col-start-9 md:self-start">
                    <ProductInfo />
                </div>
            </div>
        </section>
    )
}
