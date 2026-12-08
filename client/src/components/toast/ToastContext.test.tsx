import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { ToastProvider, useToast } from "./ToastContext";

function Trigger() {
  const { showToast } = useToast();
  return <button onClick={() => showToast("Привіт")}>show</button>;
}

describe("Toast", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("показує повідомлення і прибирає його через 3 секунди", () => {
    render(<ToastProvider><Trigger /></ToastProvider>);
    act(() => screen.getByText("show").click());
    expect(screen.getByRole("status")).toHaveTextContent("Привіт");
    act(() => { vi.advanceTimersByTime(2900); });
    expect(screen.getByRole("status")).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("кілька повідомлень живуть незалежно", () => {
    render(<ToastProvider><Trigger /></ToastProvider>);
    act(() => screen.getByText("show").click());
    act(() => { vi.advanceTimersByTime(2000); });
    act(() => screen.getByText("show").click());
    expect(screen.getAllByRole("status")).toHaveLength(2);
    act(() => { vi.advanceTimersByTime(1100); });
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("useToast без провайдера кидає зрозумілу помилку", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Trigger />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });
});
