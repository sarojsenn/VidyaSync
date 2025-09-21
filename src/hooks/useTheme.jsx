import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext({
  isDark: false,
  toggleTheme: () => {},
  themeReady: false
})

export const useTheme = () => {
  return useContext(ThemeContext)
}

// Force client-side only initialization for theme
function useThemeInitialization() {
  // Start with a default state before hydration
  const [themeState, setThemeState] = useState({
    isDark: false,
    themeReady: false
  })

  // Once mounted, determine the real theme
  useEffect(() => {
    // Get from localStorage if available
    const savedTheme = localStorage.getItem('darkTheme')
    
    // Initialize theme from:
    // 1. localStorage if present
    // 2. System preference otherwise
    const initialIsDark = savedTheme !== null 
      ? JSON.parse(savedTheme) 
      : window.matchMedia('(prefers-color-scheme: dark)').matches

    // Apply the theme to the HTML element immediately
    if (initialIsDark) {
      document.documentElement.classList.add('dark')
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.classList.add('light') // Explicitly add light class
    }
    
    // Update state
    setThemeState({
      isDark: initialIsDark,
      themeReady: true
    })

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      // Only update if user hasn't explicitly chosen a theme
      if (localStorage.getItem('darkTheme') === null) {
        setThemeState(prev => ({
          ...prev,
          isDark: e.matches
        }))
        
        if (e.matches) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.remove('dark')
          document.documentElement.classList.add('light')
        }
      }
    }
    
    // Add listener
    mediaQuery.addEventListener('change', handleChange)
    
    // Clean up
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])
  
  // Toggle function that saves the choice
  const toggleTheme = () => {
    setThemeState(prev => {
      const newIsDark = !prev.isDark
      localStorage.setItem('darkTheme', JSON.stringify(newIsDark))
      
      if (newIsDark) {
        document.documentElement.classList.add('dark')
        document.documentElement.classList.remove('light')
      } else {
        document.documentElement.classList.remove('dark')
        document.documentElement.classList.add('light')
      }
      
      return {
        ...prev,
        isDark: newIsDark
      }
    })
  }
  
  return { ...themeState, toggleTheme }
}

export const ThemeProvider = ({ children }) => {
  const theme = useThemeInitialization()
  
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  )
}