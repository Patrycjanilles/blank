import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger, useGSAP)

const LINKS = [
    { href: '#about', label: 'About' },
    { href: '#buy', label: 'Buy' },
]

// Płynne przewijanie do sekcji (bez animacji przy "reduce motion")
function scrollToHash(e) {
    e.preventDefault()
    const hash = e.currentTarget.getAttribute('href')
    const target = hash === '#' ? 0 : hash
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    gsap.to(window, {
        scrollTo: { y: target, autoKill: true },
        duration: reduce ? 0 : 1.4,
        ease: 'power3.inOut',
    })
    history.replaceState(null, '', hash === '#' ? location.pathname : hash)
}

export default function Header() {
    const header = useRef(null)

    // Chowa się przy przewijaniu w dół, wraca przy przewijaniu w górę
    useGSAP(() => {
        const hide = gsap.quickTo(header.current, 'yPercent', { duration: 0.5, ease: 'power3.out' })
        ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => hide(self.direction === 1 && self.scroll() > 120 ? -100 : 0),
        })

        // Nad filmem nagłówek jest przezroczysty, tło dostaje dopiero za nim
        ScrollTrigger.create({
            trigger: '#scene3d',
            start: 'top 100px',
            end: 'max',
            toggleClass: { targets: header.current, className: 'header-solid' },
        })
    })

    return (
        <header
            ref={header}
            className="fixed top-0 left-0 z-50 flex w-full items-center justify-between px-6 py-6 transition-colors duration-500"
        >
            <a href="#" onClick={scrollToHash} aria-label="BLANK — back to top">
                <img className="h-10 w-auto md:h-12" src={`${import.meta.env.BASE_URL}media/logo-blank.png`} alt="BLANK" />
            </a>

            <nav className="mr-[50px] flex items-center gap-6 text-black/90 md:gap-8">
                {LINKS.map((link) => (
                    <a key={link.href} href={link.href} onClick={scrollToHash} className="nav-link">
                        {link.label}
                    </a>
                ))}
            </nav>
        </header>
    )
}
