import { useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

// Module-level mutable state — no re-renders needed
const scrollState = { progress: 0 }
const viewState = { maxX: 6 }

// ─── Responsive Camera ──────────────────────────────────────────────────────────
function ResponsiveCamera() {
  const { camera, size } = useThree()

  useEffect(() => {
    const isPortrait = size.height > size.width
    camera.fov = isPortrait ? 80 : 55
    camera.updateProjectionMatrix()
    viewState.maxX = isPortrait ? 2.8 : 6
  }, [camera, size.width, size.height])

  return null
}

// ─── 3D Cube ──────────────────────────────────────────────────────────────────
function RotatingCube() {
  const groupRef = useRef()

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.rotation.y = scrollState.progress * Math.PI * 8 + t * 0.25
    groupRef.current.rotation.x = scrollState.progress * Math.PI * 3 + t * 0.1
  })

  return (
    <group ref={groupRef}>
      {/* Solid cube */}
      <mesh>
        <boxGeometry args={[2.2, 2.2, 2.2]} />
        <meshStandardMaterial color="#FF6B00" metalness={0.6} roughness={0.15} />
      </mesh>
      {/* Wireframe halo */}
      <mesh>
        <boxGeometry args={[2.42, 2.42, 2.42]} />
        <meshBasicMaterial color="#FF6B00" wireframe transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

// ─── Drakkar 3D ───────────────────────────────────────────────────────────────
function Drakkar() {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/drakkar_web.glb`)
  const groupRef = useRef()
  const currentRotY = useRef(Math.PI)
  const prevX = useRef(0)

  useFrame((state) => {
    if (!groupRef.current) return

    const t = scrollState.progress

    if (t < 0.02) {
      groupRef.current.position.set(0, 3, -2)
      groupRef.current.rotation.y = Math.PI * 0.5
      return
    }
    if (t > 0.98) {
      groupRef.current.position.set(0, -3, -2)
      groupRef.current.rotation.y = Math.PI * 0.5
      return
    }

    const elapsed = state.clock.elapsedTime

    // Zigzag trajectory (2 allers-retours pendant le scroll 0→1)
    const posX = Math.sin(t * Math.PI * 2) * viewState.maxX
    const posY = 3 - t * 6 + Math.sin(elapsed * 1.5) * 0.1
    groupRef.current.position.set(posX, posY, -2)

    // Orientation : deltaX réel pour détecter le sens de déplacement
    const deltaX = posX - prevX.current
    prevX.current = posX

    if (Math.abs(deltaX) > 0.001) {
      const targetRotY = deltaX > 0 ? Math.PI : 0
      let diff = targetRotY - currentRotY.current
      if (diff > Math.PI) diff -= Math.PI * 2
      if (diff < -Math.PI) diff += Math.PI * 2
      currentRotY.current += diff * 0.1
    }
    groupRef.current.rotation.y = currentRotY.current

    // Flottaison : tangage et roulis
    groupRef.current.rotation.x = Math.sin(elapsed * 1.5) * 0.04
    groupRef.current.rotation.z = Math.cos(elapsed * 1.2) * 0.03
  })

  return (
    <group ref={groupRef} scale={0.8}>
      <primitive object={scene} />
    </group>
  )
}

// ─── Section data ─────────────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: 'hero',
    isHero: true,
    title: 'Viking Sauvage',
    subtitle: 'Services Web & Digital',
  },
  {
    id: 'creation',
    num: '01',
    title: 'Création de Sites Web',
    text: 'Des sites modernes, rapides et sur mesure qui captivent et convertissent vos visiteurs en clients.',
  },
  {
    id: 'admin',
    num: '02',
    title: 'Administration',
    text: 'Maintenance, mises à jour et gestion technique de votre présence en ligne sans friction.',
  },
  {
    id: 'partenariats',
    num: '03',
    title: 'Partenariats',
    text: 'Des collaborations stratégiques et durables pour amplifier votre impact dans le digital.',
  },
  {
    id: 'community',
    num: '04',
    title: 'Community Management',
    text: 'Animez, engagez et faites croître vos communautés avec authenticité et régularité.',
  },
  {
    id: 'conseil',
    num: '05',
    title: 'Conseil & Stratégie',
    text: 'Des recommandations expertes pour orienter, structurer et accélérer votre croissance digitale.',
  },
  {
    id: 'contact',
    num: '06',
    title: 'Contactez-nous',
    text: 'Prêt à conquérir le digital ? Parlons de votre projet et construisons ensemble votre présence en ligne.',
  },
  {
    id: 'footer',
    num: '',
    title: 'Viking Sauvage',
    text: 'Services Web & Digital — Perpignan, France',
  },
]

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  useEffect(() => {
    // Smooth scroll with Lenis
    const lenis = new Lenis()

    // Keep GSAP ScrollTrigger in sync with Lenis
    lenis.on('scroll', ({ progress }) => {
      scrollState.progress = progress
      ScrollTrigger.update()
    })

    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    // Hero: animate on load
    gsap.fromTo(
      '.section-hero .section-content',
      { opacity: 0, y: 60 },
      { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out', delay: 0.3 }
    )

    // Other sections: fade in on scroll
    gsap.utils.toArray('.section-fade .section-content').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 55 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      )
    })

    return () => {
      lenis.destroy()
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [])

  return (
    <div className="app">
      {/* Fixed 3D canvas background */}
      <div className="canvas-bg">
        <Canvas camera={{ position: [0, 0, 6], fov: 55 }}>
          <ResponsiveCamera />
          <ambientLight intensity={0.4} />
          <directionalLight position={[6, 6, 6]} intensity={1.8} />
          <directionalLight position={[-4, -2, -4]} color="#FF6B00" intensity={0.8} />
          <pointLight position={[0, 0, 4]} intensity={1.5} />
          <RotatingCube />
          <Drakkar />
        </Canvas>
      </div>

      {/* Scrollable overlay */}
      <main className="overlay">
        {SECTIONS.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className={`section ${s.isHero ? 'section-hero' : 'section-fade'}`}
          >
            <div className="section-content">
              {s.isHero && (
                <>
                  <span className="hero-tag">Services Web & Digital</span>
                  <h1>Viking Sauvage</h1>
                  <p className="hero-sub">Audacieux. Précis. Digital.</p>
                </>
              )}

              {!s.isHero && !s.isContact && (
                <>
                  <span className="section-num">{s.num}</span>
                  <h2>{s.title}</h2>
                  <p>{s.text}</p>
                </>
              )}

              {s.isContact && (
                <>
                  <h2>{s.title}</h2>
                  <p className="contact-sub">
                    Discutons de votre projet et construisons quelque chose d'extraordinaire ensemble.
                  </p>
                  <a href="mailto:contact@vikingsauvage.fr" className="cta-btn">
                    Contactez-nous
                  </a>
                </>
              )}
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/drakkar_web.glb`)
