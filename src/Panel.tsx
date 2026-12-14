import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { reasons, settings, users } from "./data.json";
import {
  panelTitles,
  readSettings,
  settingsKey,
  type Notify,
  type Panel,
} from "./model";

const totalLevel = "Высота общего уровня (мм)";
const waterLevel = "Высота водного уровня (мм)";
const manual = [
  totalLevel,
  "Удельный вес воды (г/см³)",
  waterLevel,
  "Обводненность (%)",
  "pH",
  "Плотность нефти (г/см³)",
  "Значимость",
  "Исполнитель",
  "Способ",
  "Примечания",
  "Тип пробоотборника",
];
const combined = [
  "S1",
  "S2",
  "Va",
  "Vb",
  "Объемная доля воды",
  "Процент связанной воды",
];
const limits: Record<string, number> = {
  pH: 14,
  "Обводненность (%)": 100,
  "Объемная доля воды": 100,
  "Процент связанной воды": 100,
};
const choices: Record<string, string[]> = {
  Исполнитель: [users[1].name],
  Способ: ["Отстаивание", "Центрифугирование", "Дистилляция"],
  Примечания: ["Без замечаний", "Повторный анализ", "Контрольная проба"],
  "Тип пробоотборника": ["Ручной", "Автоматический"],
};
const automatic = "Обводненность (% расчет.)";
const fields = { settings, manual, combined, auto: [automatic], reject: [] };
export function SidePanel({
  mode,
  saving,
  close,
  notify,
  submit,
}: {
  mode: Panel;
  saving: boolean;
  close: () => void;
  notify: Notify;
  submit: (result: string, data: Record<string, string>) => void;
}) {
  const [initial] = useState(() => (mode === "settings" ? readSettings() : {}));
  const [values, set] = useState<Record<string, string>>(initial ?? {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const old = document.activeElement;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !ref.current?.inert) close();
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      if (old instanceof HTMLElement) old.focus();
    };
  }, []);
  const title = panelTitles[mode];
  function save(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "settings") {
      try {
        localStorage.setItem(settingsKey, JSON.stringify(values));
        close();
        notify("Настройки сохранены");
      } catch {
        notify("Не удалось сохранить настройки", true);
      }
      return;
    }
    if (mode === "reject") {
      if (!values.reason) return notify("Выберите причину отбраковки", true);
      return submit(values.reason, {});
    }
    if (mode === "auto" && !values[automatic])
      return notify("Необходимо считать результаты с прибора", true);
    const data = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v),
    );
    if (
      !fields[mode].some((k) => data[k] && !choices[k]) ||
      (mode === "manual" && Number(data[waterLevel]) > Number(data[totalLevel]))
    ) {
      return notify(
        "Данные лабораторного исследования не приняты системой Армитс. Код 400",
        true,
      );
    }
    submit(title, data);
  }
  return (
    <form
      ref={ref}
      inert={saving}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={"panel " + mode}
      onSubmit={save}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="Закрыть" onClick={close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="fields">
        {!initial && (
          <p role="alert" className="red">
            Не удалось загрузить настройки. Укажите значения заново.
          </p>
        )}
        {mode === "reject"
          ? reasons.map((r) => (
              <label className="reason" key={r}>
                <input
                  type="radio"
                  name="reason"
                  value={r}
                  checked={values.reason === r}
                  onChange={() => set({ reason: r })}
                />
                {r}
              </label>
            ))
          : fields[mode].map((k) => {
              const props = {
                name: k,
                value: values[k] ?? "",
                onChange: (
                  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
                ) => set({ ...values, [k]: e.target.value }),
              };
              const max = limits[k];
              return (
                <label key={k}>
                  {k}
                  {choices[k] ? (
                    <select {...props}>
                      <option value="">Введите данные</option>
                      {choices[k].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : mode === "settings" ? (
                    <input {...props} placeholder="Введите данные" />
                  ) : (
                    <input
                      {...props}
                      type="number"
                      step="any"
                      min="0"
                      max={max}
                      readOnly={mode === "auto"}
                      placeholder={
                        mode === "auto" ? "Введите значение" : "Введите данные"
                      }
                    />
                  )}
                </label>
              );
            })}
        {mode === "auto" && (
          <>
            <small>
              {values[automatic]
                ? "Результаты получены"
                : "Необходимо считать результаты с прибора"}
            </small>
            <button
              type="button"
              className="light"
              onClick={() => set({ [automatic]: "18.6" })}
            >
              Получить результаты
            </button>
          </>
        )}
      </div>
      <div className="tools">
        {mode !== "reject" && (
          <button
            type="button"
            className="red"
            aria-label="Сбросить"
            onClick={() => set({})}
          >
            <Icon name="reset" />
          </button>
        )}
        <button type="button" onClick={close}>
          Отмена
        </button>
        <button className={mode === "reject" ? "danger" : "primary"}>
          {mode === "reject" ? "Отбраковать" : "Сохранить"}
        </button>
      </div>
    </form>
  );
}
