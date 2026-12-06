import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react"

type Theme = "light" | "dark"
type Language = "hu" | "en"

type PortfolioContextType = {
  theme: Theme
  language: Language
  setTheme: (theme: Theme) => void
  setLanguage: (lang: Language) => void
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(
  undefined
)

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark")
  const [language, setLanguage] = useState<Language>("en")

  useIsomorphicLayoutEffect(() => {
    const root = window.document.documentElement
    const style = document.createElement("style")
    style.textContent =
      "*, *::before, *::after { transition: none !important; }"
    document.head.appendChild(style)

    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme

    void window.getComputedStyle(root).opacity
    if (document.body) {
      root.style.backgroundColor =
        window.getComputedStyle(document.body).backgroundColor
    }

    let innerFrame = 0
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => {
        style.remove()
      })
    })

    return () => {
      cancelAnimationFrame(outerFrame)
      cancelAnimationFrame(innerFrame)
      style.remove()
    }
  }, [theme])

  return (
    <PortfolioContext.Provider
      value={{ theme, language, setTheme, setLanguage }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider")
  }
  return context
}
