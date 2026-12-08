import { z } from "zod";

// Схема форми входу: правила перевірки + тексти помилок, які побачить користувач
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Введіть email").pipe(z.email("Некоректний email")),
  password: z.string().min(1, "Введіть пароль"),
});

// Тип даних форми виводиться зі схеми — окремо описувати його не треба
export type LoginFormValues = z.infer<typeof loginSchema>;

// Схема форми реєстрації: ім'я, email, пароль із вимогами та підтвердження пароля
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Ім'я має містити щонайменше 2 символи").max(50, "Ім'я надто довге"),
    email: z.string().trim().min(1, "Введіть email").pipe(z.email("Некоректний email")),
    password: z
      .string()
      .min(8, "Пароль має містити щонайменше 8 символів")
      .regex(/[A-Za-zА-Яа-яІіЇїЄєҐґ]/, "Додайте хоча б одну літеру")
      .regex(/\d/, "Додайте хоча б одну цифру"),
    confirmPassword: z.string().min(1, "Повторіть пароль"),
  })
  // Правило для двох полів одразу: паролі мають збігатися (помилка показується біля другого поля)
  .refine((data) => data.password === data.confirmPassword, {
    message: "Паролі не збігаються",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
