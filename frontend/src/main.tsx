import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import WorkList from './pages/WorkList'
import WorkDetail from './pages/WorkDetail'
import Memories from './pages/Memories'
import Blog from './pages/Blog'
import PostPage from './pages/PostPage'
import PostEditor from './pages/PostEditor'
import Admin from './pages/Admin'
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
      { path: '/blog/new', element: <PostEditor /> },
      { path: '/blog/:slug', element: <PostPage /> },
      { path: '/blog/:slug/edit', element: <PostEditor /> },
      { path: '/admin', element: <Admin /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
