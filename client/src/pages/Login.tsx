import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import api from "../api/axios";
import { saveSession } from "../auth/tokenStorage";
import { loginSchema, type LoginFormValues } from "../schemas/auth";

const inputClass =
  "w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-peach-500";

export default function Login() {
  const navigate = useNavigate();
  // Якщо користувача перекинуло сюди з приватної сторінки — після входу повертаємо його туди
  const from = (useLocation().state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/";
  // Помилка від сервера (наприклад, «Невірний email або пароль»)
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  // handleSubmit викликає цю функцію лише тоді, коли дані пройшли перевірку Zod
  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");
    try {
      const response = await api.post("/auth/login", values);
      const { accessToken, refreshToken, user } = response.data;

      saveSession(accessToken, refreshToken, user);

      navigate(from, { replace: true });
      // Перезавантажуємо, щоб Header заново прочитав користувача з localStorage
      window.location.reload();
    } catch (err) {
      const axiosError = err as AxiosError<{ error: string }>;
      setServerError(axiosError.response?.data?.error || "Помилка при вході");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-[2rem] border border-peach-100 shadow-sm">
      <h1 className="text-2xl font-bold text-peach-900 text-center mb-6">Вхід у магазин</h1>

      {/* noValidate вимикає стандартні підказки браузера — працює лише Zod */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
        <div>
          <input
            type="email"
            placeholder="Email"
            autoComplete="email"
            aria-invalid={errors.email ? "true" : "false"}
            className={`${inputClass} ${errors.email ? "border-red-500" : "border-peach-100"}`}
            {...register("email")}
          />
          {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <input
            type="password"
            placeholder="Пароль"
            autoComplete="current-password"
            aria-invalid={errors.password ? "true" : "false"}
            className={`${inputClass} ${errors.password ? "border-red-500" : "border-peach-100"}`}
            {...register("password")}
          />
          {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-red-600 text-sm">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-peach-500 hover:bg-peach-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
        >
          {isSubmitting ? "Входимо..." : "Увійти"}
        </button>

        <p className="text-center text-peach-900/70">
          Немає акаунту?{" "}
          <Link to="/register" className="text-peach-500 font-bold hover:text-peach-900">
            Створити зараз
          </Link>
        </p>
      </form>
    </div>
  );
}
