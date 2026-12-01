import { useEffect, useState } from 'react'

// true, gdy element jest (prawie) na ekranie.
// Używamy tego, żeby zatrzymać pętlę renderu Three.js poza ekranem.
export default function useInView(ref, rootMargin = '200px') {
    const [inView, setInView] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el) return

        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
        observer.observe(el)
        return () => observer.disconnect()
    }, [ref, rootMargin])

    return inView
}
