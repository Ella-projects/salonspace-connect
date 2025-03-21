
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    // Set initial value
    checkIsMobile()
    
    // Add event listeners for changes
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener("change", checkIsMobile)
    } else {
      // Fallback for older browsers
      window.addEventListener('resize', checkIsMobile)
    }
    
    return () => {
      if (typeof mql.removeEventListener === 'function') {
        mql.removeEventListener("change", checkIsMobile)
      } else {
        window.removeEventListener('resize', checkIsMobile)
      }
    }
  }, [])

  return isMobile === undefined ? false : isMobile
}
