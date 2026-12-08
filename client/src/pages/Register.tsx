import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import api from "../api/axios";
import { useToast } from "../components/toast/ToastContext";
import { registerSchema, type RegisterFormValues } from "../schemas/auth";

const inputClass =
  "w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-peach-500";

export default function Register() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  // Помилка від сервера (наприклад, «Користувач з таким email вже існує»)
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async ({ name, email, password }: RegisterFormValues) => {
    setServerError("");
    try {
      // confirmPassword на сервер не відправляємо — воно потрібне лише для перевірки у формі
      await api.post("/auth/register", { name, email, password });
      showToast("Реєстрація успішна! Тепер увійдіть у свій акаунт.");
      navigate("/login");
    } catch (err) {
      const axiosError = err as AxiosError<{ error: string }>;
      setServerError(axiosError.response?.data?.error || "Помилка при реєстрації");
    }
  };

  const fields = [
    { name: "name", type: "text", placeholder: "Ваше ім'я", autoComplete: "name" },
    { name: "email", type: "email", placeholder: "Email", autoComplete: "email" },
    { name: "password", type: "password", placeholder: "Пароль", autoComplete: "new-password" },
    { name: "confirmPassword", type: "password", placeholder: "Повторіть пароль", autoComplete: "new-password" },
  ] as const;

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-[2rem] border border-peach-100 shadow-sm">
      <h1 className="text-2xl font-bold text-peach-900 text-center mb-6">Створити акаунт</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
        {fields.map((field) => (
          <div key={field.name}>
            <input
              type={field.type}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              aria-invalid={errors[field.name] ? "true" : "false"}
              className={`${inputClass} ${errors[field.name] ? "border-red-500" : "border-peach-100"}`}
              {...register(field.name)}
            />
            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">{errors[field.name]?.message}</p>
            )}
          </div>
        ))}

        {serverError && <p className="text-red-600 text-sm">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-peach-500 hover:bg-peach-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
        >
          {isSubmitting ? "Створюємо..." : "Зареєструватися"}
        </button>

        <p className="text-center text-peach-900/70">
          Вже маєте акаунт?{" "}
          <Link to="/login" className="text-peach-500 font-bold hover:text-peach-900">
            Увійти
          </Link>
        </p>
      </form>
    </div>
  );
}
