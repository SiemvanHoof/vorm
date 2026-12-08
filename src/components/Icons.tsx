import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Base({ size = 24, children, ...rest }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {children}
    </svg>
  )
}

export const IconHome = (p: P) => <Base {...p}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Base>
export const IconPlan = (p: P) => <Base {...p}><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></Base>
export const IconTrain = (p: P) => <Base {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" /></Base>
export const IconStats = (p: P) => <Base {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Base>
export const IconUser = (p: P) => <Base {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></Base>
export const IconCheck = (p: P) => <Base {...p} strokeWidth={3}><path d="m5 12.5 4.5 4.5L19 7.5" /></Base>
export const IconArrowUp = (p: P) => <Base {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Base>
export const IconArrowDown = (p: P) => <Base {...p}><path d="M12 5v14M6 13l6 6 6-6" /></Base>
export const IconFlag = (p: P) => <Base {...p}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></Base>
export const IconDownload = (p: P) => <Base {...p}><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></Base>
export const IconUpload = (p: P) => <Base {...p}><path d="M12 21V9M7 14l5-5 5 5M4 3h16" /></Base>
export const IconBeer = (p: P) => <Base {...p}><path d="M6 8h10v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM16 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M6 8a3 3 0 0 1 3-4c1 0 1.5.5 2 1 .5-.5 1.5-1 2.5-1A2.5 2.5 0 0 1 16 8" /></Base>
export const IconFood = (p: P) => <Base {...p}><path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 0-3.5 2.5-3.5 6v4H17" /></Base>
export const IconPencil = (p: P) => <Base {...p}><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" /></Base>
export const IconTrophy = (p: P) => <Base {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z" /></Base>
export const IconTrend = (p: P) => <Base {...p}><path d="M3 17l6-6 4 4 8-8M15 7h6v6" /></Base>
export const IconClock = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Base>
export const IconBolt = (p: P) => <Base {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></Base>
export const IconWeight = (p: P) => <Base {...p}><path d="M6 7h12l2 13H4zM9 7a3 3 0 0 1 6 0" /></Base>
export const IconMoon = (p: P) => <Base {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></Base>
export const IconBall = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10zM12 7V3M16 10l4-1M14.5 14.5l2 4M9.5 14.5l-2 4M8 10 4 9" /></Base>
export const IconX = (p: P) => <Base {...p} strokeWidth={3}><path d="M6 6l12 12M18 6 6 18" /></Base>
export const IconArrowUpRight = (p: P) => <Base {...p}><path d="M7 17 17 7M8 7h9v9" /></Base>
