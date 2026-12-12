import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import AppRoutes from './routes/AppRoutes'
import './styles/app.css'

function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme-mode') === 'dark',
  )

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(localStorage.getItem('theme-mode') === 'dark')
    }

    window.addEventListener('storage', syncTheme)
    window.addEventListener('student-theme-changed', syncTheme)

    return () => {
      window.removeEventListener('storage', syncTheme)
      window.removeEventListener('student-theme-changed', syncTheme)
    }
  }, [])

  const theme = useMemo(
    () => createTheme({
      palette: {
        mode: darkMode ? 'dark' : 'light',
        primary: { main: '#667eea' },
      },
    }),
    [darkMode],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
