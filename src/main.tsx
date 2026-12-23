import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Coding from './pages/Coding'
import Memories from './pages/Memories'
import Blog from './pages/Blog'
import PostPage from './pages/PostPage'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: <About /> },
      { path: '/coding', element: <Coding /> },
      { path: '/projects', element: <Navigate to="/coding" replace /> },
      { path: '/memories', element: <Memories /> },
      { path: '/blog', element: <Blog /> },
      { path: '/blog/:slug', element: <PostPage /> },
      { path: '/contact', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Analytics />
  </StrictMode>,
)
