import { users, tag } from "./data.json";

export type Employee = (typeof users)[number];
const kinds = ["scan", "error", "accept", "reject", "analysis"] as const;
export type Entry = {
  time: string;
  user: string;
  role: string;
  result: string;
  kind: (typeof kinds)[number];
  id: number;
  tag: string;
  details?: Record<string, string>;
};
export const historyKey = "laborant.history.v1";
export const settingsKey = "laborant.settings.v1";
export const storageWarning =
  "Хранилище браузера недоступно. Разрешите сохранение данных и повторите попытку.";

export function currentEmployee() {
  try {
    const login = sessionStorage.getItem("employee");
    return users.find((u) => u.login === login);
  } catch {
    return undefined;
  }
}
export function remember(user?: Employee) {
  try {
    if (user) sessionStorage.setItem("employee", user.login);
    else sessionStorage.removeItem("employee");
    return true;
  } catch {
    return false;
  }
}

function stringMap(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((v) => typeof v === "string")
  );
}

export function readSettings() {
  try {
    const values: unknown = JSON.parse(
      localStorage.getItem(settingsKey) ?? "{}",
    );
    if (stringMap(values)) return values;
  } catch {
    /* Форма остаётся доступной для исправления настроек. */
  }
  return null;
}

function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<Entry>;
  return (
    typeof row.time === "string" &&
    Number.isFinite(Date.parse(row.time)) &&
    typeof row.role === "string" &&
    typeof row.user === "string" &&
    typeof row.result === "string" &&
    row.kind !== undefined &&
    kinds.includes(row.kind) &&
    typeof row.id === "number" &&
    Number.isSafeInteger(row.id) &&
    row.id >= 0 &&
    (row.tag === undefined || typeof row.tag === "string") &&
    (row.details === undefined || stringMap(row.details))
  );
}

export class BrokenHistory extends Error {
  readonly name = "BrokenHistory";
  constructor() {
    super("Журнал повреждён. Откройте журнал действий для восстановления.");
  }
}
export function read(): Entry[] {
  let raw;
  try {
    raw = localStorage.getItem(historyKey);
  } catch {
    throw new Error(storageWarning);
  }
  if (raw === null) return [];
  let entries: unknown;
  try {
    entries = JSON.parse(raw);
  } catch {
    throw new BrokenHistory();
  }
  if (!Array.isArray(entries) || !entries.every(isEntry))
    throw new BrokenHistory();
  // В ранних записях идентификатор метки не хранился.
  return entries.map((r) => ({
    ...r,
    tag: r.tag ?? (r.kind === "error" ? "—" : "НФ-02481"),
  }));
}

export function queue(rows: Entry[]) {
  const done = new Set(
    rows.filter((r) => r.kind === "analysis").map((r) => r.id),
  );
  return rows.filter((r) => r.kind === "accept" && !done.has(r.id)).reverse();
}

// Чтение последней версии, назначение номера и запись идут под одной блокировкой.
async function update<T>(action: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(historyKey, action);
  return action();
}

export function restoreHistory() {
  return update(() => {
    try {
      read();
      return;
    } catch (e) {
      if (!(e instanceof BrokenHistory)) throw e;
    }
    const raw = localStorage.getItem(historyKey);
    if (raw === null) return;
    // Меняем журнал только после успешного создания резервной копии.
    localStorage.setItem(historyKey + ".backup." + Date.now(), raw);
    localStorage.setItem(historyKey, "[]");
  });
}

export function record(
  user: Employee,
  kind: Entry["kind"],
  result: string,
  sampleId?: number,
  details?: Entry["details"],
) {
  return update(() => {
    const rows = read();
    const lab = user.login === "lab";
    const newSample = kind === "scan" && !lab;
    const id = newSample
      ? rows.reduce((max, row) => Math.max(max, row.id), 0) + 1
      : (sampleId ?? 0);
    const previous = rows.find((row) => row.id === id);
    if (kind !== "error" && !newSample) {
      const accepted = lab && queue(rows)[0]?.id === id;
      const scanned = previous?.kind === "scan" && previous.role === user.role;
      const allowed = lab
        ? accepted && (kind === "scan" || (kind === "analysis" && scanned))
        : scanned && (kind === "accept" || kind === "reject");
      if (!allowed)
        throw new Error("Проба уже обработана. Считайте метку заново.");
    }
    const entry: Entry = {
      kind,
      result,
      id,
      user: user.name,
      role: user.role,
      time: new Date().toISOString(),
      tag: kind === "error" ? "—" : (previous?.tag ?? tag),
      details,
    };
    try {
      localStorage.setItem(historyKey, JSON.stringify([entry, ...rows]));
    } catch {
      throw new Error(
        "Не удалось записать операцию. Проверьте свободное место и доступ к хранилищу.",
      );
    }
    return entry;
  });
}

export type Notify = (text: string, bad?: boolean) => void;
export type Panel = "settings" | "reject" | "manual" | "combined" | "auto";
export const panelTitles = {
  settings: "Настройки",
  reject: "Выберите причину",
  manual: "Ручной анализ",
  combined: "Комбинированный анализ",
  auto: "Автоматический анализ",
};
