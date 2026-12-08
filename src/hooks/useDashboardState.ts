import { useEffect, useState } from 'react';
import type { MockAttempt, NavSection, TrackId } from '../types/certification';

export interface DashboardPersistedState {
  activeTrack: TrackId;
  theme: 'light' | 'dark';
  completedLessons: string[];
  completedExercises: string[];
  bookmarkedItems: string[];
  bookmarkedQuestions: string[];
  missedQuestions: string[];
  masteredFlashcards: string[];
  flashcardBoxes: Record<string, { box: number; nextReviewAt: number }>;
  studyActivityDates: string[];
  mockAttempts: MockAttempt[];
  scenarioAnswers: Record<string, string>;
  studyNotes: string;
  targetExamDate: string;
  dailyMinutes: number;
}

const STORAGE_KEY = 'claude-cert-dashboard-v2';

const DEFAULT_STATE: DashboardPersistedState = {
  activeTrack: 'CCAR-F',
  theme: 'light',
  completedLessons: [],
  completedExercises: [],
  bookmarkedItems: [
    'res-claude-docs',
    'res-aicertguides',
    'blog-enforce-outside-model',
    'res-jfs-spring-docs',
    'res-jfs-react-docs',
    'blog-jfs-deloitte-loop',
  ],
  bookmarkedQuestions: [],
  missedQuestions: [],
  masteredFlashcards: [],
  flashcardBoxes: {},
  studyActivityDates: [],
  mockAttempts: [],
  scenarioAnswers: {},
  studyNotes:
    'Prep Reminders:\n1. Always read the last 2 sentences of each scenario for hard SLAs, budget caps, concurrency limits, or compliance boundaries.\n2. Enforce security, ACLs, idempotency, and transactions in deterministic backend/framework layers.\n3. For 5-YOE Java + React interviews (Deloitte/Big-4), pair every technical mechanism with production impact + STAR metrics.',
  targetExamDate: '',
  dailyMinutes: 45,
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const appendActivityDate = (dates: string[]): string[] => {
  const today = todayIso();
  return dates.includes(today) ? dates : [...dates, today];
};

export function useDashboardState() {
  const [state, setState] = useState<DashboardPersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('claude-cert-dashboard-v1');
      if (!raw) return DEFAULT_STATE;
      return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const setTrack = (activeTrack: TrackId) => {
    setSelectedDomainId(null);
    setState((prev) => ({ ...prev, activeTrack }));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const toggleLessonComplete = (lessonId: string) => {
    setState((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        studyActivityDates: appendActivityDate(prev.studyActivityDates),
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  };

  const toggleExerciseComplete = (exerciseId: string, done: boolean) => {
    setState((prev) => {
      const exists = prev.completedExercises.includes(exerciseId);
      if (done && !exists) {
        return {
          ...prev,
          studyActivityDates: appendActivityDate(prev.studyActivityDates),
          completedExercises: [...prev.completedExercises, exerciseId],
        };
      }
      if (!done && exists) {
        return {
          ...prev,
          completedExercises: prev.completedExercises.filter((id) => id !== exerciseId),
        };
      }
      return prev;
    });
  };

  const toggleBookmark = (itemId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedItems.includes(itemId);
      return {
        ...prev,
        bookmarkedItems: exists
          ? prev.bookmarkedItems.filter((id) => id !== itemId)
          : [...prev.bookmarkedItems, itemId],
      };
    });
  };

  const toggleQuestionBookmark = (questionId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedQuestions.includes(questionId);
      return {
        ...prev,
        bookmarkedQuestions: exists
          ? prev.bookmarkedQuestions.filter((id) => id !== questionId)
          : [...prev.bookmarkedQuestions, questionId],
      };
    });
  };

  const updateMissedQuestions = (newlyMissed: string[], newlyMastered: string[]) => {
    setState((prev) => {
      const remaining = prev.missedQuestions.filter((id) => !newlyMastered.includes(id));
      const merged = Array.from(new Set([...remaining, ...newlyMissed]));
      return { ...prev, missedQuestions: merged };
    });
  };

  const toggleFlashcardMastered = (cardId: string, mastered: boolean) => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    const INTERVAL_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7 };
    setState((prev) => {
      const currentBox = prev.flashcardBoxes[cardId]?.box ?? 1;
      const nextBox = mastered ? Math.min(4, currentBox + 1) : 1;
      const nextReviewAt = Date.now() + (INTERVAL_DAYS[nextBox] ?? 0) * DAY_MS;
      const exists = prev.masteredFlashcards.includes(cardId);

      let nextMastered = prev.masteredFlashcards;
      if (mastered && !exists) nextMastered = [...prev.masteredFlashcards, cardId];
      if (!mastered && exists) nextMastered = prev.masteredFlashcards.filter((id) => id !== cardId);

      return {
        ...prev,
        studyActivityDates: appendActivityDate(prev.studyActivityDates),
        masteredFlashcards: nextMastered,
        flashcardBoxes: {
          ...prev.flashcardBoxes,
          [cardId]: { box: nextBox, nextReviewAt },
        },
      };
    });
  };

  const recordMockAttempt = (attempt: MockAttempt) => {
    setState((prev) => ({
      ...prev,
      studyActivityDates: appendActivityDate(prev.studyActivityDates),
      mockAttempts: [attempt, ...prev.mockAttempts],
    }));
  };

  const recordScenarioAnswer = (checkpointId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      scenarioAnswers: { ...prev.scenarioAnswers, [checkpointId]: optionId },
    }));
  };

  const setStudyNotes = (studyNotes: string) => {
    setState((prev) => ({ ...prev, studyNotes }));
  };

  const setPlannerConfig = (targetExamDate: string, dailyMinutes: number) => {
    setState((prev) => ({ ...prev, targetExamDate, dailyMinutes }));
  };

  const importStateJson = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object') return false;
      setState((prev) => ({ ...prev, ...parsed }));
      return true;
    } catch {
      return false;
    }
  };

  const resetProgress = () => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      theme: prev.theme,
      activeTrack: prev.activeTrack,
    }));
  };

  return {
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
  };
}
