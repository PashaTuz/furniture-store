// Єдине місце, де застосунок працює з токенами та даними користувача.
// Вибір: localStorage (а не cookies) — токен додається в заголовок Authorization вручну,
// а сервер приймає саме Bearer-токен. Ключі лишились ті самі, що й раніше.
const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";
const USER_KEY = "user";

export interface StoredUser {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

export const getAccessToken = (): string | null => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = (): string | null => localStorage.getItem(REFRESH_KEY);

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

/** Зберігає повну сесію після входу: обидва токени + дані користувача. */
export function saveSession(accessToken: string, refreshToken: string, user: StoredUser): void {
  setTokens(accessToken, refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Читає користувача; пошкоджені дані трактуємо як «не залогінений». */
export function getUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && typeof (parsed as StoredUser).name === "string") {
      return parsed as StoredUser;
    }
    return null;
  } catch {
    return null;
  }
}

/** Повний вихід: прибираємо ВСІ сліди сесії (раніше refreshToken лишався в браузері). */
export function clearSession(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Читає час закінчення JWT (поле exp, секунди) без перевірки підпису.
 * Підпис перевіряє сервер — тут це лише підказка, коли токен протермінується.
 */
export function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = (JSON.parse(json) as { exp?: unknown }).exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, now: number = Date.now()): boolean {
  const expiry = getTokenExpiry(token);
  return expiry !== null && expiry <= now;
}
