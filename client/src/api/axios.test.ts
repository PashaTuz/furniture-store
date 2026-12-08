import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AxiosAdapter, InternalAxiosRequestConfig } from "axios";
import api, { refreshClient, setSessionExpiredHandler } from "./axios";
import { getAccessToken, getRefreshToken, saveSession } from "../auth/tokenStorage";

const user = { id: "1", name: "Pavlo" };

// Імітуємо сервер: приймає лише access-токен "new", інакше відповідає 401
function fakeServer() {
  const calls: { url: string; auth?: string }[] = [];
  const respond = (config: InternalAxiosRequestConfig, status: number, data: unknown) => {
    const response = { data, status, statusText: String(status), headers: {}, config };
    return status >= 400
      ? Promise.reject(Object.assign(new Error(`status ${status}`), { config, response, isAxiosError: true }))
      : Promise.resolve(response);
  };
  const apiAdapter: AxiosAdapter = (config) => {
    const auth = config.headers.Authorization as string | undefined;
    calls.push({ url: config.url!, auth });
    if (config.url === "/auth/login") return respond(config, 401, { error: "Невірний email або пароль" });
    return auth === "Bearer new" ? respond(config, 200, { ok: true }) : respond(config, 401, { error: "expired" });
  };
  return { calls, apiAdapter };
}

describe("axios: автоматичне оновлення токена", () => {
  let server: ReturnType<typeof fakeServer>;
  let refreshCalls: number;
  let expired: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    server = fakeServer();
    api.defaults.adapter = server.apiAdapter;
    refreshCalls = 0;
    refreshClient.defaults.adapter = (config) => {
      refreshCalls++;
      const body = JSON.parse(config.data);
      const ok = body.refreshToken === "ref-good";
      const response = { data: ok ? { accessToken: "new", refreshToken: "ref-new" } : { error: "bad" }, status: ok ? 200 : 403, statusText: "", headers: {}, config };
      return ok ? Promise.resolve(response) : Promise.reject(Object.assign(new Error("403"), { config, response }));
    };
    expired = vi.fn<() => void>();
    setSessionExpiredHandler(expired);
  });
  afterEach(() => vi.restoreAllMocks());

  it("додає Bearer-токен до запиту", async () => {
    saveSession("new", "ref-good", user);
    await api.get("/orders");
    expect(server.calls[0].auth).toBe("Bearer new");
    expect(refreshCalls).toBe(0);
  });

  it("при 401 оновлює токен і повторює запит", async () => {
    saveSession("old", "ref-good", user);
    const res = await api.get("/orders");
    expect(res.data).toEqual({ ok: true });
    expect(refreshCalls).toBe(1);
    expect(server.calls.map((c) => c.auth)).toEqual(["Bearer old", "Bearer new"]);
    expect(getAccessToken()).toBe("new");
    expect(getRefreshToken()).toBe("ref-new"); // refresh-токен теж обертається
    expect(expired).not.toHaveBeenCalled();
  });

  it("кілька одночасних 401 дають лише ОДНЕ оновлення", async () => {
    saveSession("old", "ref-good", user);
    const results = await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);
    expect(results.every((r) => r.data.ok)).toBe(true);
    expect(refreshCalls).toBe(1);
  });

  it("якщо refresh-токен поганий — сесія очищується і викликається обробник", async () => {
    saveSession("old", "ref-bad", user);
    await expect(api.get("/orders")).rejects.toBeTruthy();
    expect(expired).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("без refresh-токена просто повертає помилку 401", async () => {
    localStorage.setItem("token", "old");
    await expect(api.get("/orders")).rejects.toMatchObject({ response: { status: 401 } });
    expect(refreshCalls).toBe(0);
    expect(expired).not.toHaveBeenCalled();
  });

  it("401 від /auth/login (невірний пароль) не запускає оновлення", async () => {
    saveSession("old", "ref-good", user);
    await expect(api.post("/auth/login", {})).rejects.toBeTruthy();
    expect(refreshCalls).toBe(0);
    expect(expired).not.toHaveBeenCalled();
  });

  it("не зациклюється: після повторного 401 здається", async () => {
    saveSession("old", "ref-good", user);
    api.defaults.adapter = (config) => {
      server.calls.push({ url: config.url!, auth: config.headers.Authorization as string });
      const response = { data: {}, status: 401, statusText: "", headers: {}, config };
      return Promise.reject(Object.assign(new Error("401"), { config, response }));
    };
    await expect(api.get("/orders")).rejects.toBeTruthy();
    expect(server.calls).toHaveLength(2); // перший запит + одна повторна спроба
    expect(refreshCalls).toBe(1);
  });

  it("запит зі старим токеном, що отримав 401 ПІСЛЯ оновлення, не оновлює токен вдруге", async () => {
    saveSession("old", "ref-good", user);
    // Перший запит оновлює токен; другий отримує свій 401 із затримкою, коли токен уже новий
    const slowAdapter: AxiosAdapter = (config) => {
      const auth = config.headers.Authorization as string | undefined;
      server.calls.push({ url: config.url!, auth });
      const delay = config.url === "/slow" && auth === "Bearer old" ? 50 : 0;
      return new Promise((resolve, reject) =>
        setTimeout(() => {
          const status = auth === "Bearer new" ? 200 : 401;
          const response = { data: { ok: status === 200 }, status, statusText: "", headers: {}, config };
          if (status === 200) resolve(response);
          else reject(Object.assign(new Error("401"), { config, response }));
        }, delay),
      );
    };
    api.defaults.adapter = slowAdapter;
    const results = await Promise.all([api.get("/fast"), api.get("/slow")]);
    expect(results.every((r) => r.status === 200)).toBe(true);
    expect(refreshCalls).toBe(1);
  });
});
