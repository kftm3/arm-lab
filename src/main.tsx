import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { Icon, Tatneft } from "./Icons";
import { sample, users } from "./data.json";
import {
  currentEmployee,
  remember,
  historyKey,
  queue,
  read,
  record,
  type Employee,
  type Entry,
  type Notify,
  type Panel,
} from "./model";
import { SidePanel } from "./Panel";
import { Journal } from "./Journal";

function Login({
  enter,
  settings,
  notify,
}: {
  enter: (u: Employee) => void;
  settings: () => void;
  notify: Notify;
}) {
  const [fields, set] = useState(["", ""]);
  const [error, invalid] = useState(false);
  return (
    <main className="center">
      <form
        className="login"
        onSubmit={(e) => {
          e.preventDefault();
          const user = users.find(
            (u) =>
              [u.login, u.email.toLowerCase()].includes(
                fields[0].trim().toLowerCase(),
              ) && u.password === fields[1],
          );
          if (user) enter(user);
          else {
            invalid(true);
            notify("Неверный логин или пароль", true);
          }
        }}
      >
        <h1>Авторизация</h1>
        {["Логин", "Пароль"].map((name, i) => {
          function change(text: string) {
            invalid(false);
            set(fields.map((f, j) => (i === j ? text : f)));
          }
          return (
            <div
              className={"input " + (i && error ? "invalid" : "")}
              key={name}
            >
              <input
                required
                aria-label={name}
                placeholder={name}
                value={fields[i]}
                autoComplete={i ? "current-password" : "username"}
                type={i ? "password" : "text"}
                onChange={(e) => change(e.target.value)}
              />
              {fields[i] && (
                <button
                  type="button"
                  aria-label={"Очистить " + name}
                  onClick={() => change("")}
                >
                  <Icon name="close" />
                </button>
              )}
            </div>
          );
        })}
        <button className="primary">Войти</button>
        <button type="button" onClick={settings}>
          Настройки
        </button>
      </form>
    </main>
  );
}
const menu = [
  ["control", "Входной контроль", "Проверка пробы"],
  ["lab", "Лаборатория", "Подробный анализ пробы"],
  ["journal", "Журнал действий", "Все действия с пробами"],
  ["exit", "Выйти", "Выход из учетной записи"],
] as const;
function Avatar({ user }: { user: Employee }) {
  return (
    <span className="avatar" title={user.name}>
      {user.name[0]}
    </span>
  );
}
function Home({ user, go }: { user: Employee; go: (key: string) => void }) {
  return (
    <main className="center">
      <section className="home">
        <Avatar user={user} />
        <strong>{user.name}</strong>
        <span className="green">{user.email}</span>
        <h1>Добро пожаловать!</h1>
        <p>Выберите нужный раздел</p>
        <nav>
          {menu.map(([key, title, description]) => (
            <button key={key} onClick={() => go(key)}>
              <Icon name={key} />
              <b>{title}</b>
              <span>{description}</span>
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}
type State = "ready" | "disconnected" | "reading" | "unknown" | "empty";
const scanner = {
  ready: ["Датчик готов к сканированию", "Поднесите метку"],
  disconnected: [
    "Устройство считывания метки недоступно",
    "Подключите устройство",
  ],
  reading: ["Метка считывается", "Дождитесь чтения метки"],
  unknown: ["Метка не определена", "Возможные причины:"],
  empty: ["Нет проб для анализа", "Примите пробу на входном контроле"],
};
function Reader({ state, scan }: { state: State; scan: () => void }) {
  const [title, subtitle] = scanner[state];
  return (
    <main className="center">
      <section className="reader" aria-live="polite">
        <button
          disabled={state === "reading"}
          onClick={scan}
          title={state === "disconnected" ? "Подключить датчик" : title}
        >
          <Icon name={state === "empty" ? "ready" : state} />
          <b>{title}</b>
          <span>{subtitle}</span>
        </button>
        {state === "unknown" && (
          <p>
            КИС АРМИТС недоступен
            <br />
            Метка не найдена в КИС АРМИТС
            <br />
            Метка испортилась в процессе эксплуатации
          </p>
        )}
        {["unknown", "empty"].includes(state) && (
          <button className="light" onClick={scan}>
            <Icon name="reset" />
            Повторить
          </button>
        )}
      </section>
    </main>
  );
}

const methods = [
  ["manual", "Ручной"],
  ["combined", "Комбинированный"],
  ["auto", "Автоматический"],
] as const;
function Sample({
  entry,
  lab,
  reset,
  accept,
  open,
}: {
  entry: Entry;
  lab: boolean;
  reset: () => void;
  accept: () => void;
  open: (mode: Panel) => void;
}) {
  const completed = entry.kind !== "scan";
  const passed = lab || entry.kind === "accept";
  const info =
    entry.kind === "reject"
      ? "Отбракована"
      : entry.kind === "analysis"
        ? "Анализ завершён"
        : passed
          ? "Контроль пройден"
          : "";
  return (
    <main className="sample">
      <div className="scroll">
        <h1>Данные метки:</h1>
        <dl>
          <div>
            <dt>Метка</dt>
            <dd>
              <span className={"tag " + (passed ? "passed" : "")}>
                {entry.tag}
              </span>
              {info && (
                <small className={entry.kind === "reject" ? "red" : "green"}>
                  <Icon name={entry.kind === "reject" ? "error" : "ok"} />
                  {info}
                </small>
              )}
            </dd>
          </div>
          <div>
            <dt>Анализ на</dt>
            <dd>
              <span className="yellow">SO4 Карбон</span>
            </dd>
          </div>
          {Object.entries(sample).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="floatArea">
        <button className="floating" onClick={reset}>
          <Icon name="reset" />
          Считать другую метку
        </button>
      </div>
      {!completed && (
        <section className="actions">
          <p>{lab ? "Выберите вид анализа" : "Выберите действие"}</p>
          <div>
            {lab ? (
              methods.map(([key, label]) => (
                <button key={key} onClick={() => open(key)}>
                  <Icon name={key} />
                  {label}
                </button>
              ))
            ) : (
              <>
                <button onClick={accept}>
                  <Icon name="accept" />
                  Контроль пройден
                </button>
                <button className="red" onClick={() => open("reject")}>
                  <Icon name="reject" />
                  Отбраковать
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

function App() {
  const [user, setUser] = useState(currentEmployee);
  const [saving, setSaving] = useState(false);
  const [work, desk] = useState(false),
    [journal, showJournal] = useState(false);
  const [state, setState] = useState<State>("ready");
  const [entry, setEntry] = useState<Entry>();
  const [panel, open] = useState<Panel>();
  const [message, setMessage] = useState<{ text: string; bad: boolean }>();
  const lab = user?.login === "lab";
  const notify: Notify = (text, bad = false) => setMessage({ text, bad });
  useEffect(() => {
    if (message) {
      const id = setTimeout(
        () => setMessage(undefined),
        message.bad ? 4800 : 2400,
      );
      return () => clearTimeout(id);
    }
  }, [message]);
  function reset() {
    setEntry(undefined);
    setState("ready");
    open(undefined);
  }
  function exit() {
    remember();
    setUser(undefined);
    reset();
    desk(false);
    showJournal(false);
    setMessage(undefined);
  }
  function go(key: string) {
    if (key === "exit") return exit();
    if (key === "journal") return showJournal(true);
    if (key !== user?.login)
      return notify(
        "Для этого раздела войдите под учётной записью «" +
          users.find((u) => u.login === key)?.role +
          "»",
        true,
      );
    reset();
    desk(true);
  }
  function scan() {
    if (state === "disconnected") {
      setState("ready");
      return;
    }
    try {
      if (lab && !queue(read()).length) {
        setState("empty");
        return;
      }
      setState("reading");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Ошибка чтения", true);
    }
  }
  useEffect(() => {
    if (!user || state !== "reading") return;
    let active = true;
    const id = setTimeout(async () => {
      try {
        const rows = read(),
          next = queue(rows)[0];
        if (lab && !next) {
          setState("empty");
          return;
        }
        const roll = Math.random();
        if (roll >= 0.7) {
          const failure = roll >= 0.95 ? "disconnected" : "unknown";
          await record(user, "error", scanner[failure][0]);
          if (!active) return;
          setState(failure);
          return;
        }
        const row = await record(
          user,
          "scan",
          lab ? "Метка считана повторно" : "Метка считана",
          lab ? next.id : undefined,
        );
        if (!active) return;
        setEntry(row);
        setState("ready");
      } catch (e) {
        if (!active) return;
        setState("ready");
        notify(e instanceof Error ? e.message : "Ошибка чтения", true);
      }
    }, 900);
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [state, user, lab]);

  useEffect(() => {
    if (!lab || !work) return;
    function refresh(event: StorageEvent) {
      if (event.key !== historyKey && event.key !== null) return;
      try {
        const next = queue(read())[0];
        if (state === "empty" && next) setState("ready");
        if (entry?.kind === "scan" && entry.id !== next?.id) {
          reset();
          notify(
            "Проба уже обработана в другой вкладке. Считайте метку заново.",
            true,
          );
        }
      } catch (e) {
        notify(e instanceof Error ? e.message : "Ошибка чтения", true);
      }
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [lab, work, entry, state]);

  async function finish(result: string, data?: Record<string, string>) {
    if (saving || !entry || !user || entry.kind !== "scan") return;
    setSaving(true);
    try {
      const row = await record(
        user,
        lab ? "analysis" : panel === "reject" ? "reject" : "accept",
        result,
        entry.id,
        data,
      );
      setEntry(row);
      open(undefined);
      notify("Данные успешно отправлены в АРМИТС");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Ошибка сохранения", true);
    } finally {
      setSaving(false);
    }
  }
  const title = journal ? "Журнал действий" : work ? user?.role : undefined;
  return (
    <div className={"layout " + (panel ? "split" : "")}>
      <div className="shell" inert={!!panel || saving}>
        <header>
          {user && title ? (
            <>
              <button
                aria-label="Назад"
                onClick={() => {
                  if (journal) showJournal(false);
                  else {
                    reset();
                    desk(false);
                  }
                }}
              >
                <Icon name="back" />
              </button>
              <h2>{title}</h2>
              <Avatar user={user} />
              {!journal && (
                <button
                  aria-label="Журнал действий"
                  onClick={() => showJournal(true)}
                >
                  <Icon name="clock" />
                </button>
              )}
              <button aria-label="Выйти" onClick={exit}>
                <Icon name="logout" />
              </button>
            </>
          ) : (
            <div className="brand">
              <Icon name="logo" />
              АРМ лаборант
            </div>
          )}
        </header>
        {!user ? (
          <Login
            enter={(u) => {
              setUser(u);
              if (remember(u)) setMessage(undefined);
              else notify("Сеанс доступен до обновления страницы.", true);
            }}
            settings={() => open("settings")}
            notify={notify}
          />
        ) : journal ? (
          <Journal notify={notify} />
        ) : !work ? (
          <Home user={user} go={go} />
        ) : entry ? (
          <Sample
            entry={entry}
            lab={lab}
            reset={reset}
            open={open}
            accept={() => finish("Контроль пройден")}
          />
        ) : (
          <Reader state={state} scan={scan} />
        )}
        <footer>
          <Tatneft />
        </footer>
      </div>
      {panel && (
        <SidePanel
          mode={panel}
          saving={saving}
          close={() => open(undefined)}
          notify={notify}
          submit={finish}
        />
      )}
      {message && (
        <div className="toast" role={message.bad ? "alert" : "status"}>
          <Icon name={message.bad ? "error" : "ok"} />
          {message.text}
          {message.bad && (
            <button
              aria-label="Закрыть уведомление"
              onClick={() => setMessage(undefined)}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
