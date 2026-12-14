import React, { useEffect, useState } from "react";
import { Icon } from "./Icons";
import {
  read,
  BrokenHistory,
  restoreHistory,
  historyKey,
  storageWarning,
  type Entry,
  type Notify,
} from "./model";
const columns = ["Метка", "Действие", "Результат", "Дата и время"];
function cells(row: Entry) {
  return [
    row.tag.replaceAll(" ", ""),
    row.role,
    row.result,
    new Date(row.time).toLocaleString("ru-RU"),
  ];
}
const normalize = (text: string) => text.toLowerCase().replace(/\s/g, "");
function snapshot() {
  try {
    return { rows: read(), error: null };
  } catch (e) {
    return {
      rows: [] as Entry[],
      error: e instanceof BrokenHistory ? e : new Error(storageWarning),
    };
  }
}
export function Journal({ notify }: { notify: Notify }) {
  const [{ rows, error }, set] = useState(snapshot);
  const [query, search] = useState("");
  const [sort, order] = useState({ column: 3, dir: -1 });
  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === historyKey || event.key === null) set(snapshot());
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  if (error)
    return (
      <main className="journalPage center">
        <section className="recovery">
          <p role="alert">
            {error instanceof BrokenHistory
              ? "Не удалось прочитать журнал. Можно сохранить повреждённые данные в резервной копии и начать новый журнал."
              : error.message}
          </p>
          <button className="light" onClick={() => set(snapshot())}>
            Повторить
          </button>
          {error instanceof BrokenHistory && (
            <button
              className="primary"
              onClick={async () => {
                try {
                  await restoreHistory();
                  set(snapshot());
                } catch {
                  notify(
                    "Не удалось создать резервную копию. Журнал оставлен без изменений.",
                    true,
                  );
                }
              }}
            >
              Сохранить копию и начать заново
            </button>
          )}
        </section>
      </main>
    );
  const list = rows.filter((r) =>
    normalize(cells(r).join(" ")).includes(normalize(query)),
  );
  const value = (r: Entry) =>
    sort.column === 3 ? r.time : cells(r)[sort.column];
  list.sort((a, b) => sort.dir * value(a).localeCompare(value(b), "ru"));
  function download() {
    const data = [
      [...columns, "Сотрудник", "Данные анализа"],
      ...list.map((row) => [
        ...cells(row),
        row.user,
        Object.entries(row.details ?? {})
          .map(([k, v]) => k + " = " + v)
          .join(", "),
      ]),
    ];
    const csv = data
      .map((line) =>
        line.map((v) => '"' + v.replaceAll('"', '""') + '"').join(";"),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "Журнал.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    notify("Файл скачан");
  }
  return (
    <main className="journalPage">
      <div className="bar">
        <div className="input">
          <input
            aria-label="Поиск"
            placeholder="Поиск"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Очистить" onClick={() => search("")}>
              <Icon name="close" />
            </button>
          )}
        </div>
        <button aria-label="Скачать журнал" onClick={download}>
          <Icon name="download" />
        </button>
        <button
          aria-label="Печать"
          onClick={() => {
            notify("Выполняется печать");
            window.print();
          }}
        >
          <Icon name="print" />
        </button>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th
                  key={c}
                  aria-sort={
                    sort.column !== i
                      ? "none"
                      : sort.dir === 1
                        ? "ascending"
                        : "descending"
                  }
                >
                  <button
                    onClick={() =>
                      order({
                        column: i,
                        dir: sort.column === i ? -sort.dir : 1,
                      })
                    }
                  >
                    {c}
                    <Icon name="down" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const [tag, action, result] = cells(r);
              const details = Object.entries(r.details ?? {});
              return (
                <tr key={r.time + r.id + r.kind}>
                  <td>{tag}</td>
                  <td>{action}</td>
                  <td
                    className={
                      ["reject", "error"].includes(r.kind)
                        ? "red"
                        : r.kind === "scan"
                          ? "muted"
                          : "green"
                    }
                  >
                    {details.length ? (
                      <details>
                        <summary>{result}</summary>
                        {details.map(([k, v]) => (
                          <small key={k}>
                            {k} — {v}
                          </small>
                        ))}
                      </details>
                    ) : (
                      result
                    )}
                  </td>
                  <td>
                    {new Date(r.time).toLocaleDateString("ru-RU")}
                    <small>
                      {new Date(r.time).toLocaleTimeString("ru-RU")}
                    </small>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && (
          <p>{query ? "Ничего не найдено" : "Записей пока нет"}</p>
        )}
      </div>
    </main>
  );
}
