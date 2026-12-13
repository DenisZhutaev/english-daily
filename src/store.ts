import { initialState } from "./data";
import type { AppState, Word } from "./types";

// A new release namespace prevents development and preview profiles from being
// carried into the distributable application.
const KEY = "english-daily-state-v1";

type WordProgress = Pick<Word, "id" | "status" | "correct" | "incorrect" | "favorite" | "reviewInterval" | "nextReviewAt">;

function mergeVocabulary(
  savedWords: Word[] | undefined,
  savedProgress: WordProgress[] | undefined,
): Word[] {
  const progressByText = new Map(
    (savedWords ?? []).map((word) => [word.text.toLowerCase(), word]),
  );
  const progressById = new Map(
    (savedProgress ?? []).map((word) => [word.id, word]),
  );

  return initialState.words.map((word) => {
    const saved =
      progressById.get(word.id) ?? progressByText.get(word.text.toLowerCase());
    return saved
      ? {
          ...word,
          status: saved.status,
          correct: saved.correct,
          incorrect: saved.incorrect,
          favorite: saved.favorite ?? false,
          reviewInterval: saved.reviewInterval ?? 0,
          nextReviewAt: saved.nextReviewAt ?? 0,
        }
      : word;
  });
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<AppState> & {
      wordProgress?: WordProgress[];
      schemaVersion?: number;
    };
    if (saved.schemaVersion !== 1) {
      return {
        ...initialState,
        onboarded: saved.onboarded ?? false,
        testComplete: saved.testComplete ?? false,
        theme: saved.theme ?? "system",
        user: { ...initialState.user, ...saved.user },
      };
    }
    return {
      ...initialState,
      ...saved,
      user: { ...initialState.user, ...saved.user },
      words: [
        ...mergeVocabulary(saved.words, saved.wordProgress),
        ...(saved.words ?? []).filter((word) => word.id.startsWith("personal-")),
      ],
    };
  } catch {
    return initialState;
  }
}

export function saveState(state: AppState) {
  const defaults = new Map(initialState.words.map((word) => [word.id, word]));
  const wordProgress = state.words
    .filter((word) => {
      const initial = defaults.get(word.id);
      return (
        !initial ||
        word.status !== initial.status ||
        word.correct !== initial.correct ||
        word.incorrect !== initial.incorrect
        || Boolean(word.favorite) !== Boolean(initial.favorite)
        || (word.reviewInterval ?? 0) !== (initial.reviewInterval ?? 0)
        || (word.nextReviewAt ?? 0) !== (initial.nextReviewAt ?? 0)
      );
    })
    .map(({ id, status, correct, incorrect, favorite, reviewInterval, nextReviewAt }) => ({
      id,
      status,
      correct,
      incorrect,
      favorite,
      reviewInterval,
      nextReviewAt,
    }));
  const { words, ...rest } = state;
  const personalWords = words.filter((word) => word.id.startsWith("personal-"));
  localStorage.setItem(KEY, JSON.stringify({
    ...rest, ...(personalWords.length ? { words: personalWords } : {}), wordProgress, schemaVersion: 1,
  }));
}

export function progressPercent(completed: number, total: number) {
  return total <= 0
    ? 0
    : Math.min(100, Math.round((completed / total) * 100));
}

export function placementLevel(score: number): "A0" | "A1" | "A2" | "B1" {
  if (score < 2) return "A0";
  if (score < 4) return "A1";
  if (score < 6) return "A2";
  return "B1";
}
