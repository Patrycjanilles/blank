import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import PortraitGL from './PortraitGL.jsx'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const NOTES = [
    { n: 1, body: 'Heavyweight organic cotton, GOTS-certified. Softens with every wash.' },
    { n: 2, body: 'Dyed and sewn in Gdańsk with a family-run knitwear studio nearby.' },
    { n: 3, body: 'Stock rotates with whatever we feel like cutting next.', link: { href: '#buy', label: "See what's in ↗" } },
]

function Note({ n }) {
    return (
        <sup data-note className="ml-0.5 align-super text-[0.35em] font-normal">
            {n}
        </sup>
    )
}

// text-indent dziedziczy każda linia po podziale SplitText, więc wcięcie robimy pustym blokiem
function Indent({ width }) {
    return <span aria-hidden="true" className="inline-block" style={{ width }} />
}

// Odległość elementu od górnej krawędzi kontenera (przez kolejne offsetParent)
function offsetWithin(el, container) {
    let top = 0
    let node = el
    while (node && node !== container) {
        top += node.offsetTop
        node = node.offsetParent
    }
    return top
}

export default function About() {
    const root = useRef(null)
    const bio = useRef(null)
    const [noteTops, setNoteTops] = useState([])
    const [minHeight, setMinHeight] = useState(0)

    // Przypisy po lewej ustawiamy na wysokości odpowiadających im cyfr w tekście
    const measureNotes = useCallback(() => {
        const container = bio.current
        if (!container) return
        // SplitText przy podziale zostawia puste kopie <sup>, więc bierzemy tylko te z cyfrą
        const sups = [...container.querySelectorAll('sup[data-note]')].filter((s) => s.textContent)
        const items = [...container.querySelectorAll('li[data-note-item]')]

        // dwa przypisy w jednej linii tekstu nie mogą na siebie nachodzić
        let minTop = 0
        const tops = sups.map((s, i) => {
            const top = Math.max(offsetWithin(s, container), minTop)
            minTop = top + (items[i]?.offsetHeight ?? 0) + 16
            return top
        })
        setNoteTops(tops)
        // przypisy są absolutne, więc sekcja musi urosnąć, jeśli sięgają niżej niż tekst
        setMinHeight(window.matchMedia('(min-width: 48rem)').matches ? minTop : 0)
    }, [])

    useEffect(() => {
        measureNotes()
        document.fonts?.ready.then(measureNotes)
        window.addEventListener('resize', measureNotes)
        return () => window.removeEventListener('resize', measureNotes)
    }, [measureNotes])

    useGSAP(
        () => {
            const mm = gsap.matchMedia()

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                // Akapity: każda linia w masce, wjeżdża z dołu
                gsap.utils.toArray('[data-lines]').forEach((el) => {
                    SplitText.create(el, {
                        type: 'lines',
                        mask: 'lines',
                        autoSplit: true,
                        onSplit(self) {
                            requestAnimationFrame(measureNotes)
                            return gsap.from(self.lines, {
                                yPercent: 110,
                                duration: 1.1,
                                ease: 'power4.out',
                                stagger: 0.07,
                                scrollTrigger: { trigger: el, start: 'top 85%', once: true },
                            })
                        },
                    })
                })

                gsap.utils.toArray('[data-fade]').forEach((el) => {
                    gsap.from(el, {
                        autoAlpha: 0,
                        y: 16,
                        duration: 0.9,
                        ease: 'power2.out',
                        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                    })
                })

                gsap.from('[data-portrait]', {
                    scale: 0.6,
                    autoAlpha: 0,
                    duration: 1.4,
                    ease: 'expo.out',
                    scrollTrigger: { trigger: '[data-portrait]', start: 'top 85%', once: true },
                })
            })
        },
        { scope: root },
    )

    return (
        <section ref={root} id="about" className="px-6 pt-[22rem] pb-40 text-[#1a1a1a] md:pt-[26rem]">
            <div ref={bio} className="relative" style={{ minHeight }}>
                <div className="relative">
                    <div data-portrait className="absolute bottom-full left-[33%] mb-8 w-[8.5rem] md:w-[11rem]">
                        <PortraitGL
                            src={`${import.meta.env.BASE_URL}media/about-portrait.jpg`}
                            alt="Model wearing the BLANK 001 white tee"
                            className="aspect-[2269/2157]"
                        />
                    </div>

                    <p data-fade className="absolute top-[0.6em] left-0 text-xs tracking-wide uppercase">
                        ● ABOUT
                    </p>

                    <p
                        data-lines
                        className="text-[clamp(1.6rem,3.6vw,3.4rem)] leading-[1.05] font-medium tracking-[-0.02em]"
                    >
                        <Indent width="33%" />
                        BLANK is white T-shirts in different cuts, whatever we feel like sewing, made properly. No
                        logo, no print, no season - just clean blanks in the shapes we like to wear.
                    </p>
                </div>

                <p
                    data-lines
                    className="mt-10 text-[clamp(1.6rem,3.6vw,3.4rem)] leading-[1.05] font-medium tracking-[-0.02em] md:ml-[16%]"
                >
                    <Indent width="25%" />
                    Knitted from heavyweight organic cotton
                    <Note n={1} />, dyed and sewn in Gdańsk
                    <Note n={2} />, and sold from whatever is currently in stock
                    <Note n={3} />. Order what's here now. A blank is where everything starts.
                    <br />
                    <br />
                    What you put on it is yours.
                </p>

                {/* przypisy: na desktopie obok tekstu, na telefonie pod nim */}
                <ol className="mt-16 flex flex-col gap-8 md:mt-0">
                    {NOTES.map((note, i) => (
                        <li
                            key={note.n}
                            data-note-item
                            data-fade
                            className="flex max-w-[15rem] gap-3 text-xs leading-snug text-black/60 md:absolute md:top-(--top) md:left-0 md:max-w-[14%]"
                            style={noteTops[i] != null ? { '--top': `${noteTops[i]}px` } : undefined}
                        >
                            <span className="text-black">{note.n}</span>
                            <span>
                                {note.body}
                                {note.link && (
                                    <a href={note.link.href} className="nav-link mt-2 block text-black">
                                        {note.link.label}
                                    </a>
                                )}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
