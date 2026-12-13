import { describe, expect, it } from "vitest";
import { loadState, placementLevel, progressPercent, saveState } from "./store";
import { vocabulary, vocabularyCategories } from "./vocabulary";
import { initialState, lessonPrograms, modules } from "./data";
describe('progress rules',()=>{
  it('calculates bounded progress',()=>{ expect(progressPercent(5,10)).toBe(50); expect(progressPercent(12,10)).toBe(100); expect(progressPercent(1,0)).toBe(0); });
  it('maps placement score to A0-B1',()=>{ expect(placementLevel(0)).toBe('A0'); expect(placementLevel(3)).toBe('A1'); expect(placementLevel(5)).toBe('A2'); expect(placementLevel(7)).toBe('B1'); });
  it("ships only the curated vocabulary with unique ids", () => {
    expect(vocabulary.length).toBeGreaterThan(100);
    expect(vocabularyCategories.reduce((total, category) => total + category.count, 0)).toBe(vocabulary.length);
    expect(new Set(vocabulary.map((word) => word.id)).size).toBe(vocabulary.length);
    expect(vocabulary.some((word) => word.id.startsWith("frequency-"))).toBe(false);
  });
  it("includes an extended learning route with varied lessons", () => {
    expect(modules.length).toBeGreaterThanOrEqual(12);
    expect(modules.reduce((sum, module) => sum + module.lessonCount, 0)).toBeGreaterThanOrEqual(100);
    expect(lessonPrograms.length).toBeGreaterThanOrEqual(18);
    expect(lessonPrograms.every((lesson) => lesson.length >= 6)).toBe(true);
  });
  it("stores profile and sparse word progress locally", () => {
    const storage = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    });
    const changed = {
      ...initialState,
      user: { ...initialState.user, name: "Локальный пользователь" },
      words: initialState.words.map((word, index) =>
        index === 20 ? { ...word, status: "known" as const, correct: 3 } : word,
      ),
    };
    saveState(changed);
    const payload = [...storage.values()][0];
    expect(payload).not.toContain('"words"');
    expect(JSON.parse(payload).wordProgress).toHaveLength(1);
    const restored = loadState();
    expect(restored.user.name).toBe("Локальный пользователь");
    expect(restored.words[20].status).toBe("known");
    expect(restored.words).toHaveLength(vocabulary.length);
    const personal = { ...vocabulary[0], id: "personal-test", translation: "Личный перевод", favorite: true };
    saveState({ ...restored, words: [...restored.words, personal] });
    expect(loadState().words.at(-1)).toEqual(personal);
  });
});
