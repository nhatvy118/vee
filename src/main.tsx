import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import WorkList from './pages/WorkList'
import WorkDetail from './pages/WorkDetail'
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
      { path: '/work', element: <WorkList /> },
      { path: '/work/:slug', element: <WorkDetail /> },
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
