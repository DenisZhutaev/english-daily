import { useState } from "react";
import type { Word } from "./types";

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closed = false;
  const value = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i <= value.length; i++) {
    const char = value[i] ?? "\n";
    if (quoted) {
      if (char !== '"') field += char;
      else if (value[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (char === "," || char === "\n") {
      row.push(field.trim());
      field = "";
      closed = false;
      if (char === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (char === '"' && !field && !closed) {
      quoted = true;
    } else if (closed || char === '"') {
      throw new Error("Проверьте кавычки в CSV");
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error("В CSV есть незакрытая кавычка");
  const header = rows.shift();
  if (header?.length !== 2 || header[0] !== "word" || header[1] !== "translation") {
    throw new Error("Первая строка CSV должна быть word,translation");
  }
  return rows;
}

export function PersonalDictionary({ words, onAdd }: {
  words: Word[];
  onAdd: (cards: Word[]) => void;
}) {
  const [word, setWord] = useState("");
  const [translation, setTranslation] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  function add(rows: string[][]) {
    if (!rows.length) throw new Error("Добавьте хотя бы одну карточку");
    const known = new Set(words.map(({ text, translation }) =>
      JSON.stringify([text.toLowerCase(), translation.toLowerCase()])));
    const cards: Word[] = [];
    for (const [index, row] of rows.entries()) {
      const [text, translation] = row;
      if (row.length !== 2 || !text || !translation || text.length > 120 || translation.length > 300) {
        throw new Error(`Проверьте запись №${index + 1}. Слово должно содержать до 120 символов, перевод до 300`);
      }
      const key = JSON.stringify([text.toLowerCase(), translation.toLowerCase()]);
      if (known.has(key)) continue;
      known.add(key);
      cards.push({
        id: `personal-${crypto.randomUUID()}`, text, translation,
        transcription: "", level: "", category: "Мой словарь", part: "",
        example: "", exampleTranslation: "", status: "new", correct: 0, incorrect: 0,
      });
    }
    if (words.filter(({ id }) => id.startsWith("personal-")).length + cards.length > 2000) {
      throw new Error("В личном словаре может быть до 2000 карточек");
    }
    if (cards.length) onAdd(cards);
    setNotice(cards.length ? `Добавлено карточек: ${cards.length}` : "Такие карточки уже есть");
  }

  return <details className="catalog">
    <summary><b>Добавить свой словарь</b></summary>
    <form className="dictionary-tools" style={{ padding: 16 }} onSubmit={(event) => {
      event.preventDefault();
      try {
        add([[word.trim(), translation.trim()]]);
        setWord("");
        setTranslation("");
      } catch (error) {
        setNotice((error as Error).message);
      }
    }}>
      <p>Добавьте перевод вручную или загрузите CSV. Карточки хранятся на устройстве</p>
      <label className="field">Английское слово или фраза<input required maxLength={120} value={word} onChange={(event) => setWord(event.target.value)} /></label>
      <label className="field">Перевод<input required maxLength={300} value={translation} onChange={(event) => setTranslation(event.target.value)} /></label>
      <button className="primary" disabled={busy}>Добавить карточку</button>
      <label className="field">Импорт CSV
        <input type="file" accept=".csv,text/csv" disabled={busy} onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            if (file.size > 1_000_000) throw new Error("Размер CSV должен быть до 1 МБ");
            add(parseCsv(await file.text()));
          } catch (error) {
            setNotice((error as Error).message);
          } finally {
            input.value = "";
            setBusy(false);
          }
        }} />
      </label>
      <small>Формат UTF-8. Первая строка: <code>word,translation</code></small>
      {notice && <p role="status">{notice}</p>}
    </form>
  </details>;
}
