import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

const root = createRoot(document.getElementById("root"));
async function start(event) {
  event?.preventDefault();
  try {
    const res = await fetch(
      "/api/v1/account",
      event
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              Object.fromEntries(new FormData(event.currentTarget)),
            ),
          }
        : {},
    );
    const account = await res.json();
    if (!res.ok) throw Error(account.error || "登入失敗");
    if (account.mode === "private" && !account.name) {
      root.render(
        <form className="panel form-stack login" onSubmit={start}>
          <h1>南大拾光</h1>
          <label className="field">
            帳號
            <input required name="name" autoComplete="username" />
          </label>
          <label className="field">
            密碼
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
            />
          </label>
          <button className="primary-button">登入</button>
        </form>,
      );
      return;
    }
    window.studyAccount = account;
    if (account.tab) {
      const original = window.fetch.bind(window);
      window.fetch = (url, opts = {}) => {
        const target = new URL(
          url instanceof Request ? url.url : url,
          location.href,
        );
        if (
          target.origin !== location.origin ||
          !target.pathname.startsWith("/api/v1/")
        )
          return original(url, opts);
        const headers = new Headers(opts.headers ?? url.headers);
        headers.set("X-Study-Tab", account.tab);
        return original(url, { ...opts, headers });
      };
    }
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  } catch (e) {
    if (event) alert(e.message);
    else
      root.render(
        <p role="alert">
          無法連線到南大拾光，請確認後端已啟動。
          <button onClick={() => start()}>重試</button>
        </p>,
      );
  }
}
start();
