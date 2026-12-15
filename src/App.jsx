import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout'
import Home from './Pages/Home'
import List from './Pages/List'
import Saved from './Pages/Saved'
import About from './Pages/About'
import Details from './Pages/Details'
import NotFound from './Pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="list" element={<List />} />
        <Route path="saved" element={<Saved />} />
        <Route path="about" element={<About />} />
        <Route path="details/:id" element={<Details />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App