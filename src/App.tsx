import {useCallback, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {Navbar} from './components/navigation/Navbar';
import {HeroSection} from './components/hero/HeroSection';
import {AboutSection} from './components/about/AboutSection';
import {BeyondCodeSection} from './components/hobbies/BeyondCodeSection';
import {StickmanRunSection} from './components/game/StickmanRunSection';
import {gameSounds} from './components/game/soundEffects';
import {SkillsSection} from './components/skills/SkillsSection';
import {ProjectsSection} from './components/projects/ProjectsSection';
import {ExperienceSection} from './components/experience/ExperienceSection';
import {ContactSection} from './components/contact/ContactSection';
import {CommandCenter} from './components/ui/CommandCenter';
import {downloadResumePdf, ResumeModal} from './components/ui/ResumeModal';
import {ErrorBoundary} from './components/ui/ErrorBoundary';
import {AmbientBackground} from './components/ui/AmbientBackground';
import {CustomCursor} from './components/ui/CustomCursor';
import {PortfolioIntro, willPlayIntro} from './components/ui/PortfolioIntro';
import {RubberBandScroll} from './components/ui/RubberBandScroll';
import {SectionContextManager} from './components/avatar/SectionContextManager';
import {AvatarController} from './components/avatar/AvatarController';
import {useGitHubData} from './hooks/useGitHubData';
import {PERSONAL_INFO} from './data/portfolioData';
import type {GitHubRepoSummary} from './types/portfolio';

const EMPTY_REPOS: GitHubRepoSummary[] = [];

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [gameSoundEnabled, setGameSoundEnabled] = useState(false);
  const [playRequestNonce, setPlayRequestNonce] = useState(0);
  const [heroReady, setHeroReady] = useState<boolean>(() => !willPlayIntro());
  const {data: githubData} = useGitHubData();

  const handleToggleGameSound = useCallback(() => {
    setGameSoundEnabled((prev) => {
      const next = !prev;
      gameSounds.setEnabled(next);
      if (next) {
        gameSounds.unlock();
        gameSounds.playClick();
      }
      return next;
    });
  }, []);

  const handlePlayStickmanGame = useCallback(() => {
    setPlayRequestNonce((prev) => prev + 1);
  }, []);

  const handleHeroReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleOpenCommand = useCallback(() => {
    setCommandOpen(true);
  }, []);

  const handleOpenResume = useCallback(() => {
    setResumeOpen(true);
  }, []);

  const handleCloseResume = useCallback(() => {
    setResumeOpen(false);
  }, []);

  const handleDownloadResume = useCallback(() => {
    void downloadResumePdf();
  }, []);

  const repos = githubData?.repos ?? EMPTY_REPOS;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <SectionContextManager>
          <div className="relative min-h-screen bg-[#F8F7FA] text-[#171626] overflow-x-clip">
          <PortfolioIntro
            onExitStart={handleHeroReady}
            onComplete={handleHeroReady}
          />
          <CustomCursor />
          <AmbientBackground />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-[#6455E8] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white shadow-lg"
          >
            Skip to main content
          </a>

          <Navbar
            ready={heroReady}
            onOpenCommandCenter={handleOpenCommand}
          />

          <RubberBandScroll enabled={heroReady}>
            <main id="main-content">
              <HeroSection ready={heroReady} onOpenResume={handleOpenResume} />
              <AboutSection />
              <SkillsSection />
              <ProjectsSection repos={repos} />
              <ExperienceSection />
              <BeyondCodeSection />
              <StickmanRunSection
                soundEnabled={gameSoundEnabled}
                onToggleSound={handleToggleGameSound}
                overlayOpen={commandOpen || resumeOpen}
                playRequestNonce={playRequestNonce}
              />
              <ContactSection />
            </main>

            <footer className="relative border-t border-[#E8E5EE] bg-white py-10 shadow-[0_-12px_36px_-18px_rgba(23,22,38,0.08)]">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-semibold text-[#171626]">
                    Pratik Ghosh
                  </p>
                  <p className="mt-1 text-xs text-[#5F5D73]">
                    Kolkata, West Bengal, India · B.Tech CSE (CORE), JIS University
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#5F5D73]">
                  <a href="#about" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#171626] transition-colors">
                    About
                  </a>
                  <a href="#projects" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#171626] transition-colors">
                    Projects
                  </a>
                  <a href="#beyond-the-code" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#171626] transition-colors">
                    Interests
                  </a>
                  <a href="#stickman-run" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#6455E8] transition-colors">
                    Play
                  </a>
                  <a
                    href={PERSONAL_INFO.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#6455E8] transition-colors"
                  >
                    GitHub
                  </a>
                  <a
                    href={PERSONAL_INFO.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#D6336C] transition-colors"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={PERSONAL_INFO.links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#E1306C] transition-colors"
                  >
                    Instagram
                  </a>
                  <a
                    href={`mailto:${PERSONAL_INFO.links.email}`}
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#D97706] transition-colors"
                  >
                    Email
                  </a>
                  <button
                    type="button"
                    onClick={handleOpenResume}
                    className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#059669] transition-colors cursor-pointer"
                  >
                    Resume
                  </button>
                </div>
              </div>
            </footer>
          </RubberBandScroll>

            <ResumeModal open={resumeOpen} onClose={handleCloseResume} />
            <CommandCenter
              open={commandOpen}
              onOpenChange={setCommandOpen}
              ready={heroReady}
              soundEnabled={gameSoundEnabled}
              onToggleSound={handleToggleGameSound}
              onOpenResume={handleOpenResume}
              onDownloadResume={handleDownloadResume}
              onPlayGame={handlePlayStickmanGame}
            />
            <AvatarController ready={heroReady} />
          </div>
        </SectionContextManager>
      </MotionConfig>
    </ErrorBoundary>
  );
}
