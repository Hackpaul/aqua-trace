import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  return <main>
    <svg viewBox="0 0 80 80" width="76" aria-hidden="true">
      <path fill="#057976" d="M40 2 Q70 36 70 49 A30 30 0 1 1 10 49 Q10 36 40 2"/>
      <path fill="none" stroke="#bcfff3" strokeWidth="4" d="M14 45 Q26 36 40 45 T66 45 M17 56 Q26 47 40 56 T63 56"/>
    </svg>
    <h1>AquaTrace</h1>
    <p>Groundwater intelligence</p>
  </main>
}

createRoot(document.getElementById('root')!).render(<App />)
