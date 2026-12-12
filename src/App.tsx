import {useState} from 'react';
import {motion, MotionConfig} from 'motion/react';
import {Navbar} from './components/navigation/Navbar';
import {HeroSection} from './components/hero/HeroSection';
import {AboutSection} from './components/about/AboutSection';
import {SkillsSection} from './components/skills/SkillsSection';
import {ProjectsSection} from './components/projects/ProjectsSection';
import {ExperienceSection} from './components/experience/ExperienceSection';
import {GitHubSection} from './components/github/GitHubSection';
import {ContactSection} from './components/contact/ContactSection';
import {ResumeModal} from './components/ui/ResumeModal';
import {ErrorBoundary} from './components/ui/ErrorBoundary';
import {AmbientBackground} from './components/ui/AmbientBackground';
import {CustomCursor} from './components/ui/CustomCursor';
import {useGitHubData} from './hooks/useGitHubData';
import {PERSONAL_INFO} from './data/portfolioData';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const {data: githubData, loading: githubLoading, refreshing, error: githubError, refresh} =
    useGitHubData();

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-[#08090D] text-[#F5F3FF]">
          <AmbientBackground />
          <CustomCursor />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-[#7857FF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F5F3FF]"
          >
            Skip to main content
          </a>

          <Navbar />

          <main id="main-content" className="relative z-10">
            <HeroSection onOpenResume={() => setResumeOpen(true)} />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection repos={githubData?.repos || []} />
            <ExperienceSection />
            <GitHubSection
              data={githubData}
              loading={githubLoading}
              refreshing={refreshing}
              error={githubError}
              onRefresh={refresh}
            />
            <ContactSection />
          </main>

          <motion.footer
            initial={{opacity: 0, y: 12}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, amount: 0.2}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="relative z-10 border-t border-white/10 bg-[#08090D]/90 py-10"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F3FF]">
                  Pratik Ghosh
                </p>
                <p className="mt-1 text-xs text-[#8E89B0]">
                  Kolkata, West Bengal, India · B.Tech CSE (AI &amp; ML), JIS University
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#A6A2C4]">
                <a
                  href={PERSONAL_INFO.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#00D9FF] transition-colors"
                >
                  GitHub
                </a>
                <a
                  href={PERSONAL_INFO.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#00D9FF] transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href={`mailto:${PERSONAL_INFO.links.email}`}
                  className="hover:text-[#00D9FF] transition-colors"
                >
                  Email
                </a>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="hover:text-[#00D9FF] transition-colors cursor-pointer"
                >
                  Resume
                </button>
              </div>
            </div>
          </motion.footer>

          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
