import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function ParticlesBg() {
  const containerRef = useRef()

  useEffect(() => {
    const container = containerRef.current
    const particles = []
    const count = 18

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div')
      const size = Math.random() * 6 + 2
      el.style.cssText = `
        position:absolute; border-radius:50%;
        width:${size}px; height:${size}px;
        background: ${Math.random() > 0.5 ? 'rgba(124,58,237,0.6)' : 'rgba(37,99,235,0.5)'};
        left:${Math.random() * 100}%; top:${Math.random() * 100}%;
        filter: blur(${Math.random() > 0.7 ? 1 : 0}px);
      `
      container.appendChild(el)
      particles.push(el)

      gsap.to(el, {
        x: `${(Math.random() - 0.5) * 120}`,
        y: `${(Math.random() - 0.5) * 120}`,
        opacity: Math.random() * 0.6 + 0.2,
        duration: Math.random() * 6 + 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: Math.random() * 3,
      })
    }

    return () => particles.forEach(p => p.remove())
  }, [])

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }} />
  )
}
