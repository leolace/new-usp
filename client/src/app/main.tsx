import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { providers } from '@/app/providers'
import { routes } from '@/app/routes'
import '@/app/styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {providers(<RouterProvider router={routes} />)}
  </StrictMode>,
)
