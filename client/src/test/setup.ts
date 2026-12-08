import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Після кожного тесту прибираємо відрендерені компоненти й очищаємо localStorage
afterEach(() => {
  cleanup();
  localStorage.clear();
});
