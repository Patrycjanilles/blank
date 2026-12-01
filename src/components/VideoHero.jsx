import { useEffect, useRef } from 'react'
import { asset } from '../asset.js'
import useInView from '../hooks/useInView.js'

export default function VideoHero() {
    const root = useRef(null)
    const video = useRef(null)
    const inView = useInView(root, '0px')

    // Film gra tylko wtedy, gdy jest widoczny
    useEffect(() => {
        const el = video.current
        if (!el) return

        el.muted = true
        if (inView) {
            const play = () => el.play().catch(() => {})
            if (el.readyState >= 2) play()
            else el.addEventListener('canplay', play, { once: true })
            return () => el.removeEventListener('canplay', play)
        }
        el.pause()
    }, [inView])

    return (
        <section ref={root} id="film" className="relative h-svh w-full overflow-hidden bg-black">
            <video
                ref={video}
                className="h-full w-full object-cover"
                src={asset('/media/film1.mp4')}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-hidden="true"
            />
        </section>
    )
}
