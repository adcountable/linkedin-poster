import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Writer from './pages/Writer'
import Calendar from './pages/Calendar'
import Scheduled from './pages/Scheduled'
import Analytics from './pages/Analytics'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/writer" replace />} />
        <Route element={<Layout />}>
          <Route path="/writer" element={<Writer />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/scheduled" element={<Scheduled />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
