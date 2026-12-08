import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAccessToken, getRefreshToken, getUser } from "../auth/tokenStorage";
import { useToast } from "./toast/ToastContext";

interface ProtectedRouteProps {
  requiredRole?: string;
}

/**
 * Закриває приватні сторінки:
 * - немає сесії -> на /login (з пам'яттю, куди користувач хотів потрапити);
 * - сесія є, але роль не та -> на головну з повідомленням;
 * - інакше показуємо вкладений маршрут (Outlet).
 */
const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
  const location = useLocation();
  const { showToast } = useToast();

  const user = getUser();
  // Сесія валідна, лише якщо є і користувач, і хоча б один токен (без токенів API все одно відмовить)
  const hasSession = Boolean(user && (getAccessToken() || getRefreshToken()));
  const forbidden = hasSession && Boolean(requiredRole) && user?.role !== requiredRole;

  // StrictMode у режимі розробки запускає ефекти двічі — ref гарантує один toast на відмову
  const notified = useRef(false);
  useEffect(() => {
    if (forbidden && !notified.current) {
      notified.current = true;
      showToast("У вас немає прав доступу до цієї сторінки", "info");
    }
  }, [forbidden, showToast]);

  if (!hasSession) {
    // state.from дозволяє після входу повернути користувача на потрібну сторінку
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (forbidden) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
