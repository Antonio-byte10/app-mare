import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FilosofiaSection } from './components/FilosofiaSection';
import { FissuraDemoSection } from './components/FissuraDemoSection';
import { RecursosSection } from './components/RecursosSection';
import { PrivacidadeSection } from './components/PrivacidadeSection';
import { EvidenciaFooterSection } from './components/EvidenciaFooterSection';

export function App() {
  return (
    // Só o pacote de animações que a página usa (sem layout nem arrastar): JS bem menor.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-[100dvh] bg-[#071526] text-[#EAF2FB]">
          <div aria-hidden="true" className="mare-grain" />
          <Navbar />
          <main>
            <Hero />
            <FilosofiaSection />
            <FissuraDemoSection />
            <RecursosSection />
            <PrivacidadeSection />
            <EvidenciaFooterSection />
          </main>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
