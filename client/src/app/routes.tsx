import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from '@/app/app'

export const routes = createBrowserRouter([
  {
    path: '/',
    Component: App,
    children: [
      {
        index: true,
        element: <Navigate to="/app" replace />,
      },
      {
        path: 'login',
        lazy: async () => {
          const module = await import('@/features/auth/pages/login')
          return { Component: module.default }
        },
      },
      {
        path: 'app',
        lazy: async () => {
          const module = await import('@/features/auth/components/auth-guard')
          return { Component: module.default }
        },
        children: [
          {
            lazy: async () => {
              const module = await import('@/app/layout')
              return { Component: module.default }
            },
            children: [
              {
                index: true,
                lazy: async () => {
                  const module = await import('@/features/auth/pages/home')
                  return { Component: module.default }
                },
              },
              {
                path: 'grade-horaria',
                lazy: async () => {
                  const module = await import('@/features/grade/pages/grade-horaria')
                  return { Component: module.default }
                },
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <Navigate to="/app" replace />,
      },
    ],
  },
])
