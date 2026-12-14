import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { readFile } from "node:fs/promises";

const historyKey = "laborant.history.v1";
const settingsKey = "laborant.settings.v1";
const { users, reasons } = JSON.parse(
  await readFile(new URL("../src/data.json", import.meta.url), "utf8"),
);
let browser, server, ctx, errors;
before(async () => {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
});
after(async () => {
  await browser?.close();
  await server?.close();
});
beforeEach(async () => {
  errors = [];
  ctx = await browser.newContext();
  ctx.setDefaultTimeout(6500);
  ctx.on("weberror", (err) => errors.push(err.error().message));
});
afterEach(async () => {
  await ctx.close();
  assert.deepEqual(errors, []);
});
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
const menu = (p, text) =>
  p.locator("nav button").filter({ hasText: text }).click();
const rows = (p) =>
  p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "[]"), historyKey);
const random = (p, n) =>
  p.evaluate((value) => {
    Math.random = () => value;
  }, n);
const reader = (p) => p.locator(".reader button").first();
async function page(init) {
  const p = await ctx.newPage();
  if (init) await p.addInitScript(init);
  await p.goto(server.resolvedUrls.local[0]);
  return p;
}
async function login(p, u) {
  await p.getByPlaceholder("Логин").fill(u.login);
  await p.getByPlaceholder("Пароль").fill(u.password);
  await click(p, "Войти");
  await p.locator("nav").waitFor();
}
async function desk(u) {
  const p = await page();
  await login(p, u);
  await menu(p, u.role);
  await random(p, 0.69);
  return p;
}
async function scan(p) {
  await reader(p).click();
  await p.locator(".sample").waitFor();
}
test("Запуск при запрете sessionStorage", async () => {
  const p = await page(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Denied", "SecurityError");
      },
    }),
  );
  await login(p, users[0]);
  await menu(p, "Выйти");
  await p.locator(".login").waitFor();
});
test("Повреждённые настройки можно заменить", async () => {
  const p = await page();
  await p.evaluate((k) => localStorage.setItem(k, "{"), settingsKey);
  await click(p, "Настройки");
  await p.locator(".fields input").first().fill("45");
  await click(p, "Сохранить");
  await p.reload();
  await click(p, "Настройки");
  assert.equal(await p.locator(".fields input").first().inputValue(), "45");
});
test("Повреждённый журнал не приводит к потере данных или пустому экрану", async () => {
  const p = await page();
  await p.evaluate((k) => localStorage.setItem(k, "{}"), historyKey);
  await login(p, users[0]);
  await menu(p, "Журнал действий");
  await p.locator(".journalPage").waitFor();
  await p.getByRole("alert").waitFor();
  assert.equal(
    await p.evaluate((k) => localStorage.getItem(k), historyKey),
    "{}",
  );
  await click(p, "Сохранить копию и начать заново");
  await p.getByText("Записей пока нет").waitFor();
  assert.equal(
    await p.evaluate(
      (k) =>
        localStorage.getItem(
          Object.keys(localStorage).find((key) =>
            key.startsWith(k + ".backup."),
          ),
        ),
      historyKey,
    ),
    "{}",
  );
});
test("Права доступа, ошибка чтения, отключение датчика, отбраковка", async () => {
  const p = await page();
  await login(p, users[0]);
  await menu(p, "Лаборатория");
  await p.getByRole("alert").waitFor();
  await menu(p, "Входной контроль");
  await random(p, 0.95);
  await reader(p).click();
  await p.locator(".disconnected").waitFor();
  await reader(p).click();
  await random(p, 0.7);
  await reader(p).click();
  await button(p, "Повторить").waitFor();
  await random(p, 0);
  await click(p, "Повторить");
  await click(p, "Отбраковать");
  await p.locator(".danger").click();
  await p.getByText("Выберите причину отбраковки").waitFor();
  await p.getByText(reasons[0]).click();
  await p.locator(".danger").click();
  await p.getByText("Отбракована").waitFor();
  const lab = await desk(users[1]);
  await reader(lab).click();
  await lab.getByText("Нет проб для анализа").waitFor();
  const events = await rows(p);
  assert.equal(events[0].result, reasons[0]);
  assert.deepEqual(
    events.map((r) => r.kind),
    ["reject", "scan", "error", "error"],
  );
});
test("Проба появляется во второй вкладке, обработка доступна только один раз", async () => {
  const p = await desk(users[0]),
    lab = await desk(users[1]);
  await reader(lab).click();
  await lab.getByText("Нет проб для анализа").waitFor();
  await p.bringToFront();
  await scan(p);
  await click(p, "Контроль пройден");
  await lab.bringToFront();
  await lab.getByText("Датчик готов к сканированию").waitFor();
  const other = await desk(users[1]);
  await lab.bringToFront();
  await scan(lab);
  await other.bringToFront();
  await scan(other);
  await click(other, "Ручной");
  await lab.bringToFront();
  await click(lab, "Автоматический");
  await click(lab, "Получить результаты");
  await click(lab, "Сохранить");
  await lab.getByText("Анализ завершён").waitFor();
  await other.bringToFront();
  await other.locator(".reader").waitFor();
  const events = await rows(p);
  assert.deepEqual(
    events.map((r) => r.kind),
    ["analysis", "scan", "scan", "accept", "scan"],
  );
  assert.equal(new Set(events.map((r) => r.id)).size, 1);
  assert.equal(events[0].details["Обводненность (% расчет.)"], "18.6");
});
test("Две приёмки одновременно сохраняют разные пробы", async () => {
  const a = await desk(users[0]),
    b = await desk(users[0]);
  await Promise.all([scan(a), scan(b)]);
  await Promise.all([a, b].map((p) => click(p, "Контроль пройден")));
  await Promise.all(
    [a, b].map((p) =>
      button(p, "Контроль пройден").waitFor({ state: "hidden" }),
    ),
  );
  const events = await rows(a);
  assert.equal(events.length, 4);
  assert.equal(
    new Set(events.filter((e) => e.kind === "accept").map((e) => e.id)).size,
    2,
  );
});

test("Ручной и комбинированный анализ, повторный вход, поиск и CSV", async () => {
  const p = await desk(users[0]);
  for (let i = 0; i < 2; i++) {
    await scan(p);
    await click(p, "Контроль пройден");
    await p.getByText("Данные успешно отправлены в АРМИТС").waitFor();
    await click(p, "Считать другую метку");
  }
  await click(p, "Выйти");
  await login(p, users[1]);
  await menu(p, users[1].role);
  await scan(p);
  await click(p, "Ручной");
  await p.locator('[name="pH"]').fill("15");
  await click(p, "Сохранить");
  assert.equal(
    await p.locator('[name="pH"]').evaluate((el) => el.validity.rangeOverflow),
    true,
  );
  await p.locator('[name="pH"]').fill("7.1");
  await click(p, "Сохранить");
  await p.getByText("Анализ завершён").waitFor();
  await click(p, "Считать другую метку");
  await scan(p);
  await click(p, "Комбинированный");
  await click(p, "Сохранить");
  await p.getByText(/Код 400/).waitFor();
  await p.locator('[name="S1"]').fill("0");
  await click(p, "Сохранить");
  await p.getByText("Анализ завершён").waitFor();
  await p.reload();
  await menu(p, "Журнал действий");
  await p.getByPlaceholder("Поиск").fill("ED 17713D");
  assert.equal(await p.locator("tbody tr").count(), 8);
  await click(p, "Дата и время");
  assert.equal(
    await p.locator("thead th").last().getAttribute("aria-sort"),
    "ascending",
  );
  await p.getByPlaceholder("Поиск").fill("Комбинированный");
  assert.equal(await p.locator("tbody tr").count(), 1);
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    click(p, "Скачать журнал"),
  ]);
  const csv = await readFile(await download.path(), "utf8");
  assert.match(csv, /S1 = 0/);
  assert.doesNotMatch(csv, /pH = 7/);
  const analyses = (await rows(p)).filter((e) => e.kind === "analysis");
  assert.deepEqual(
    analyses.map((e) => e.id),
    [2, 1],
  );
  assert.equal(analyses[1].details.pH, "7.1");
  await p.setViewportSize({ width: 390, height: 844 });
  assert(
    await p
      .locator(".scroll")
      .evaluate((el) => el.scrollWidth === el.clientWidth),
  );
});
test("Запрет локального хранилища не блокирует выход", async () => {
  const p = await page(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Denied", "SecurityError");
      },
    }),
  );
  await login(p, users[1]);
  await menu(p, users[1].role);
  await reader(p).click();
  await p.getByText(/Хранилище браузера недоступно/).waitFor();
  await click(p, "Выйти");
  await p.locator(".login").waitFor();
});
test("Неверный пароль, вход по почте и восстановление сеанса", async () => {
  const p = await page();
  await p.getByPlaceholder("Логин").fill(users[0].email);
  await p.getByPlaceholder("Пароль").fill("wrong");
  await click(p, "Войти");
  await p.locator(".invalid").waitFor();
  assert.equal(await p.locator("nav").count(), 0);
  await click(p, "Очистить Пароль");
  await p.getByPlaceholder("Пароль").fill(users[0].password);
  await click(p, "Войти");
  await p.locator("nav").waitFor();
  await p.reload();
  await menu(p, "Выйти");
  await p.reload();
  await p.locator(".login").waitFor();
});
