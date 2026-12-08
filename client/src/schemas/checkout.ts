import { z } from "zod";

// Лишаємо в номері тільки цифри та початковий «+»: "+48 (600) 123-456" -> "+48600123456"
export const normalizePhone = (value: string): string => {
  const trimmed = value.trim();
  return (trimmed.startsWith("+") ? "+" : "") + trimmed.replace(/\D/g, "");
};

// Схема форми оформлення замовлення
export const checkoutSchema = z.object({
  city: z.string().trim().min(2, "Вкажіть місто"),
  address: z.string().trim().min(5, "Вкажіть вулицю та номер будинку (щонайменше 5 символів)"),
  phone: z
    .string()
    .trim()
    .min(1, "Вкажіть номер телефону")
    // Дозволяємо лише цифри, пробіли, дужки, дефіси та «+»; кількість цифр перевіряємо окремо
    .regex(/^\+?[\d\s()-]+$/, "Номер може містити лише цифри, пробіли, дужки, «-» та «+» на початку")
    .refine((v) => {
      const digits = normalizePhone(v).replace(/\D/g, "").length;
      return digits >= 9 && digits <= 15;
    }, "Номер має містити від 9 до 15 цифр")
    .transform(normalizePhone),
  comment: z.string().trim().max(300, "Коментар надто довгий (до 300 символів)").optional(),
});

// Тип ДО обробки (те, що вводить користувач) і ПІСЛЯ (те, що отримує код після валідації)
export type CheckoutFormValues = z.input<typeof checkoutSchema>;
export type CheckoutDetails = z.output<typeof checkoutSchema>;
