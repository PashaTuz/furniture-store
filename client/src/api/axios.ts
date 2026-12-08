import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { clearSession, getAccessToken, getRefreshToken, setTokens } from '../auth/tokenStorage';

const BASE_URL = 'http://localhost:5000/api';

/**
 * Спільний axios-інстанс для всього застосунку.
 * Автоматично додає базову адресу сервера та Bearer-токен до кожного запиту,
 * а при 401 (токен протермінувався) тихо оновлює його через refresh-токен.
 */
const api = axios.create({ baseURL: BASE_URL });

// Окремий клієнт для /auth/refresh: без наших interceptor-ів, щоб не було нескінченного циклу
export const refreshClient = axios.create({ baseURL: BASE_URL });

// Interceptor: перед КОЖНИМ запитом додаємо access-токен в заголовок Authorization
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Що робити, коли сесію не вдалося відновити (за замовчуванням — на сторінку входу)
let onSessionExpired: () => void = () => {
  if (window.location.pathname !== '/login') window.location.assign('/login');
};
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

// Якщо кілька запитів одночасно отримали 401 — оновлюємо токен один раз, а решта чекають
let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return Promise.reject(new Error('Refresh токен відсутній'));

    refreshPromise = refreshClient
      .post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        setTokens(data.accessToken, data.refreshToken); // сервер видає нову пару (rotation)
        return data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthRequest = original?.url?.startsWith('/auth/') ?? false; // login/register/refresh самі обробляють 401

    // Оновлюємо токен лише для 401, один раз на запит, і лише якщо в нас є refresh-токен
    if (error.response?.status !== 401 || !original || original._retry || isAuthRequest || !getRefreshToken()) {
      return Promise.reject(error);
    }

    original._retry = true;

    // Запит міг піти зі старим токеном, а інший запит уже встиг його оновити —
    // тоді просто повторюємо з поточним токеном, без зайвого оновлення
    const usedHeader = original.headers.Authorization as string | undefined;
    const currentToken = getAccessToken();
    if (currentToken && usedHeader !== `Bearer ${currentToken}`) {
      original.headers.Authorization = `Bearer ${currentToken}`;
      return api(original);
    }

    try {
      const newToken = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original); // повторюємо оригінальний запит з новим токеном
    } catch {
      clearSession();
      onSessionExpired();
      return Promise.reject(error);
    }
  },
);

export default api;
