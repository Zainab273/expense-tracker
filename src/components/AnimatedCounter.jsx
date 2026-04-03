import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function AnimatedCounter({ value }) {
  const ref = useRef()
  const prev = useRef(0)

  useEffect(() => {
    const obj = { val: prev.current }
    gsap.to(obj, {
      val: value,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        if (ref.current) ref.current.textContent = '$' + obj.val.toFixed(2)
      },
    })
    prev.current = value
  }, [value])

  return <span ref={ref}>${value.toFixed(2)}</span>
}
