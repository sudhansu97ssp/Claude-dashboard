import { Suspense, lazy, useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { OverviewPage } from './components/OverviewPage';
import { TRACKS } from './data/tracks';
import { useDashboardState } from './hooks/useDashboardState';
import type { NavSection } from './types/certification';

const SyllabusPage = lazy(() =>
  import('./components/SyllabusPage').then((m) => ({ default: m.SyllabusPage }))
);
const MockTestsPage = lazy(() =>
  import('./components/MockTestsPage').then((m) => ({ default: m.MockTestsPage }))
);
const ExercisesPage = lazy(() =>
  import('./components/ExercisesPage').then((m) => ({ default: m.ExercisesPage }))
);
const ScenariosPage = lazy(() =>
  import('./components/ScenariosPage').then((m) => ({ default: m.ScenariosPage }))
);
const FlashcardsPage = lazy(() =>
  import('./components/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage }))
);
const PlannerPage = lazy(() =>
  import('./components/PlannerPage').then((m) => ({ default: m.PlannerPage }))
);
const GuidelinesPage = lazy(() =>
  import('./components/GuidelinesPage').then((m) => ({ default: m.GuidelinesPage }))
);
const BlogsPage = lazy(() =>
  import('./components/BlogsPage').then((m) => ({ default: m.BlogsPage }))
);
const ResourcesPage = lazy(() =>
  import('./components/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);

export function App() {
  const {
    state,
    activeNav,
    setActiveNav,
    selectedDomainId,
    setSelectedDomainId,
    setTrack,
    toggleTheme,
    toggleLessonComplete,
    toggleExerciseComplete,
    toggleBookmark,
    toggleQuestionBookmark,
    updateMissedQuestions,
    toggleFlashcardMastered,
    recordMockAttempt,
    recordScenarioAnswer,
    setStudyNotes,
    setPlannerConfig,
    importStateJson,
    resetProgress,
  } = useDashboardState();

  const [drillDomainFilter, setDrillDomainFilter] = useState<string | null>(null);
  const [autoStartDiagnostic, setAutoStartDiagnostic] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const track = TRACKS[state.activeTrack];
  const trackLessonIds = track.domains.flatMap((d) => d.lessons.map((l) => l.id));
  const completedLessonsInTrack = trackLessonIds.filter((id) =>
    state.completedLessons.includes(id)
  ).length;

  const handleNavigate = (nav: NavSection, domainId?: string) => {
    setActiveNav(nav);
    if (nav !== 'mock-tests') {
      setDrillDomainFilter(null);
      setAutoStartDiagnostic(false);
    }
    if (nav === 'syllabus') {
      setSelectedDomainId(domainId ?? null);
    }
  };

  const handleStartDiagnostic = () => {
    setDrillDomainFilter(null);
    setAutoStartDiagnostic(true);
    setActiveNav('mock-tests');
  };

  const handleDrillDomain = (domainId: string) => {
    setAutoStartDiagnostic(false);
    setDrillDomainFilter(domainId);
    setActiveNav('mock-tests');
  };

  return (
    <>
      <Layout
        activeTrack={state.activeTrack}
        onSelectTrack={setTrack}
        activeNav={activeNav}
        onSelectNav={(nav) => handleNavigate(nav)}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        completedLessonsCount={completedLessonsInTrack}
        totalLessonsCount={trackLessonIds.length}
      >
        <Suspense
          fallback={
            <div className="card" style={{ padding: '32px', color: 'var(--text-secondary)' }}>
              Loading module...
            </div>
          }
        >
          {activeNav === 'overview' && (
            <OverviewPage
              activeTrack={state.activeTrack}
              completedLessons={state.completedLessons}
              completedExercises={state.completedExercises}
              masteredFlashcards={state.masteredFlashcards}
              missedQuestions={state.missedQuestions}
              studyActivityDates={state.studyActivityDates}
              mockAttempts={state.mockAttempts}
              targetExamDate={state.targetExamDate}
              onNavigate={handleNavigate}
              onStartDiagnostic={handleStartDiagnostic}
              onDrillDomain={handleDrillDomain}
            />
          )}

          {activeNav === 'syllabus' && (
            <SyllabusPage
              activeTrack={state.activeTrack}
              selectedDomainId={selectedDomainId}
              onSelectDomain={setSelectedDomainId}
              completedLessons={state.completedLessons}
              onToggleLesson={toggleLessonComplete}
              onDrillDomain={handleDrillDomain}
            />
          )}

          {activeNav === 'mock-tests' && (
            <MockTestsPage
              key={`${state.activeTrack}-${drillDomainFilter ?? 'none'}-${autoStartDiagnostic ? 'diag' : 'std'}`}
              activeTrack={state.activeTrack}
              initialDomainFilter={drillDomainFilter}
              initialAutoStartDiagnostic={autoStartDiagnostic}
              attempts={state.mockAttempts}
              bookmarkedQuestionIds={state.bookmarkedQuestions}
              missedQuestionIds={state.missedQuestions}
              onToggleBookmarkQuestion={toggleQuestionBookmark}
              onUpdateMissedQuestions={updateMissedQuestions}
              onRecordAttempt={recordMockAttempt}
            />
          )}

          {activeNav === 'exercises' && (
            <ExercisesPage
              activeTrack={state.activeTrack}
              completedExercises={state.completedExercises}
              onToggleExerciseComplete={toggleExerciseComplete}
            />
          )}

          {activeNav === 'scenarios' && (
            <ScenariosPage
              activeTrack={state.activeTrack}
              scenarioAnswers={state.scenarioAnswers}
              onAnswerCheckpoint={recordScenarioAnswer}
            />
          )}

          {activeNav === 'flashcards' && (
            <FlashcardsPage
              activeTrack={state.activeTrack}
              masteredIds={state.masteredFlashcards}
              flashcardBoxes={state.flashcardBoxes}
              onSetMastered={toggleFlashcardMastered}
            />
          )}

          {activeNav === 'planner' && (
            <PlannerPage
              activeTrack={state.activeTrack}
              state={state}
              onUpdatePlanner={setPlannerConfig}
              onImportJson={importStateJson}
            />
          )}

          {activeNav === 'guidelines' && <GuidelinesPage activeTrack={state.activeTrack} />}

          {activeNav === 'blogs' && (
            <BlogsPage
              activeTrack={state.activeTrack}
              bookmarkedIds={state.bookmarkedItems}
              onToggleBookmark={toggleBookmark}
            />
          )}

          {activeNav === 'resources' && (
            <ResourcesPage
              activeTrack={state.activeTrack}
              bookmarkedIds={state.bookmarkedItems}
              onToggleBookmark={toggleBookmark}
              studyNotes={state.studyNotes}
              onChangeNotes={setStudyNotes}
              onResetProgress={resetProgress}
            />
          )}
        </Suspense>
      </Layout>

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            activeTrack={state.activeTrack}
            onJump={handleNavigate}
          />
        </Suspense>
      )}
    </>
  );
}

export default App;
