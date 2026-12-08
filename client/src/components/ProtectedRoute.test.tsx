import { StrictMode } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "./toast/ToastContext";
import { store } from "../store/store";
import { Route, Routes, useLocation } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { renderWithProviders } from "../test/utils";
import { saveSession } from "../auth/tokenStorage";

function LoginProbe() {
  const loc = useLocation();
  const from = (loc.state as { from?: { pathname: string } } | null)?.from?.pathname;
  return <p>login page from={from ?? "none"}</p>;
}

const tree = (
  <Routes>
    <Route path="/" element={<p>home page</p>} />
    <Route path="/login" element={<LoginProbe />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/profile" element={<p>profile page</p>} />
    </Route>
    <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
      <Route path="/admin" element={<p>admin page</p>} />
    </Route>
  </Routes>
);

const user = (role: string) => ({ id: "1", name: "Pavlo", role });

describe("ProtectedRoute", () => {
  it("гість на /profile -> редирект на /login з пам'яттю про сторінку", () => {
    renderWithProviders(tree, [], "/profile");
    expect(screen.getByText("login page from=/profile")).toBeInTheDocument();
  });

  it("залогінений користувач бачить /profile", () => {
    saveSession("acc", "ref", user("USER"));
    renderWithProviders(tree, [], "/profile");
    expect(screen.getByText("profile page")).toBeInTheDocument();
  });

  it("звичайний користувач на /admin -> головна і повідомлення про відмову", async () => {
    saveSession("acc", "ref", user("USER"));
    renderWithProviders(tree, [], "/admin");
    expect(screen.getByText("home page")).toBeInTheDocument();
    expect(await screen.findByRole("status")).toHaveTextContent("немає прав доступу");
  });

  it("адмін бачить /admin", () => {
    saveSession("acc", "ref", user("ADMIN"));
    renderWithProviders(tree, [], "/admin");
    expect(screen.getByText("admin page")).toBeInTheDocument();
  });

  it("гість на /admin -> /login (а не головна)", () => {
    renderWithProviders(tree, [], "/admin");
    expect(screen.getByText("login page from=/admin")).toBeInTheDocument();
  });

  it("користувач у localStorage без токенів не вважається залогіненим", () => {
    localStorage.setItem("user", JSON.stringify(user("ADMIN")));
    renderWithProviders(tree, [], "/admin");
    expect(screen.getByText("login page from=/admin")).toBeInTheDocument();
  });

  it("пошкоджений user у localStorage -> /login без помилки", () => {
    localStorage.setItem("token", "acc");
    localStorage.setItem("user", "{не json");
    renderWithProviders(tree, [], "/profile");
    expect(screen.getByText("login page from=/profile")).toBeInTheDocument();
  });

  it("без вимоги ролі toast про відмову не з'являється", () => {
    saveSession("acc", "ref", user("USER"));
    renderWithProviders(tree, [], "/profile");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("у StrictMode (подвійні ефекти) toast про відмову показується лише один раз", async () => {
    saveSession("acc", "ref", user("USER"));
    render(
      <StrictMode>
        <Provider store={store}>
          <ToastProvider>
            <MemoryRouter initialEntries={["/admin"]}>{tree}</MemoryRouter>
          </ToastProvider>
        </Provider>
      </StrictMode>,
    );
    await screen.findByRole("status");
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });
});
