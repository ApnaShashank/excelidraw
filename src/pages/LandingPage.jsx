import { useNavigate } from 'react-router-dom'
import '../App.css'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <>
      <div className="particles" aria-hidden="true">
        <span className="particle" />
        <span className="particle" />
        <span className="particle" />
        <span className="particle" />
        <span className="particle" />
        <span className="particle" />
      </div>

      <main className="landing">
        <h1 className="brand">MuteDraw</h1>
        <p className="tagline">Upgrade your ideas in silence.</p>
        <div className="divider" aria-hidden="true" />
        <button
          className="cta"
          id="start-drawing-btn"
          onClick={() => navigate('/canvas')}
        >
          Start Drawing
        </button>
      </main>

      <span className="credit">crafted in stillness</span>
    </>
  )
}
