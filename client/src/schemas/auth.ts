import { z } from "zod";

// Схема форми входу: правила перевірки + тексти помилок, які побачить користувач
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Введіть email").pipe(z.email("Некоректний email")),
  password: z.string().min(1, "Введіть пароль"),
});

// Тип даних форми виводиться зі схеми — окремо описувати його не треба
export type LoginFormValues = z.infer<typeof loginSchema>;
