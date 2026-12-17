import { About } from './components/About'
import { DeepFeature } from './components/DeepFeature'
import { DesignPhilosophy } from './components/DesignPhilosophy'
import { Download } from './components/Download'
import { Faq } from './components/Faq'
import { Features } from './components/Features'
import { FinalCta } from './components/FinalCta'
import { Footer } from './components/Footer'
import { Gallery } from './components/Gallery'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Roadmap } from './components/Roadmap'
import { Ticker } from './components/Ticker'
import { useLang } from './i18n/LanguageContext'

export default function App() {
  const { t, lang } = useLang()

  return (
    <div className="site" lang={lang}>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <div className="page-ambient" aria-hidden="true">
        <div className="page-grain" />
      </div>

      <Header />

      <main id="main">
        <Hero />
        <Ticker />
        <About />
        <Features />
        <Gallery />
        <DeepFeature />
        <DesignPhilosophy />
        <Roadmap />
        <Faq />
        <Download />
        <FinalCta />
      </main>

      <Footer />
    </div>
  )
}
