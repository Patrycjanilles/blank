export default function Footer() {
    return (
        <footer className="border-t border-black/15 px-6 pt-8 pb-10 text-xs leading-relaxed text-black/60">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <p className="text-black md:col-span-3">©2026 BLANK</p>

                <p className="md:col-span-4">
                    Design &amp; development: Patrycja Moeller
                    <br />
                    Built with React, Three.js and GSAP
                </p>

                <p className="md:col-span-5">
                    3D model based on “GLAC_Female_T_Shirt” (
                    <a
                        className="underline"
                        href="https://sketchfab.com/3d-models/glac-female-t-shirt-c54f2737bc1644088703d988e3883247"
                    >
                        Sketchfab
                    </a>
                    ) by{' '}
                    <a className="underline" href="https://sketchfab.com/newlucky0415">
                        newlucky0415
                    </a>
                    , licensed under{' '}
                    <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">
                        CC-BY-4.0
                    </a>
                    . Product and model photos are AI-generated.
                </p>
            </div>
        </footer>
    )
}
