import { useId, type ReactNode } from "react"

/** Hills at dusk, painted with gradients. Something for glass to be in front of. */
export function Dusk({ children, className = "" }: { children: ReactNode; className?: string }) {
  const uid = useId()
  return (
    <div className={`relative isolate overflow-hidden rounded-[calc(var(--radius)*2.200)] shadow-[inset_0_0_0_1px_#ffffff2e,0_26px_36px_-24px_#000c] ${className}`}>
      <svg aria-hidden viewBox="0 0 340 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 size-full">
        <defs>
          <linearGradient id={`${uid}dusk-sky`} x2="0" y2="1"><stop stopColor="#16306b" /><stop offset=".34" stopColor="#4a6fb0" /><stop offset=".56" stopColor="#f0a07a" /><stop offset=".72" stopColor="#ffcf8a" /></linearGradient>
          <linearGradient id={`${uid}dusk-a`} x2="0" y2="1"><stop stopColor="#d9805f" /><stop offset="1" stopColor="#8a4a5a" /></linearGradient>
          <linearGradient id={`${uid}dusk-b`} x2="0" y2="1"><stop stopColor="#8d4b57" /><stop offset="1" stopColor="#3c2748" /></linearGradient>
          <linearGradient id={`${uid}dusk-c`} x2="0" y2="1"><stop stopColor="#3d2a4e" /><stop offset="1" stopColor="#140f26" /></linearGradient>
          <filter id={`${uid}dusk-f`} x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="12" /></filter>
        </defs>
        <path fill={`url(#${uid}dusk-sky)`} d="M0 0h340v300H0z" /><circle cx="236" cy="176" r="46" fill="#fff1c4" opacity=".75" filter={`url(#${uid}dusk-f)`} /><circle cx="236" cy="178" r="17" fill="#fffbe8" />
        <g fill="#fff"><circle cx="40" cy="30" r="1" /><circle cx="96" cy="54" r=".8" /><circle cx="152" cy="22" r="1.100" /><circle cx="298" cy="38" r="1" /><circle cx="214" cy="50" r=".7" /></g>
        <path fill={`url(#${uid}dusk-a)`} d="M0 196q46-34 92-18t88-6 78 12 82-22v138H0z" /><path fill={`url(#${uid}dusk-b)`} d="M0 228q60-40 122-14t106 4 112-22v104H0z" /><path fill={`url(#${uid}dusk-c)`} d="M0 262q70-34 150-12t190-20v70H0z" />
      </svg>
      {children}
    </div>
  )
}
