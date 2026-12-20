import React from "react";
import Icon from "./Icon.jsx";

export const pages = [
  { id: "dashboard", label: "今日／本週", icon: "home" },
  { id: "study", label: "智慧學習", icon: "book" },
  { id: "courses", label: "修課規劃", icon: "list" },
  { id: "graduation", label: "畢業進度", icon: "graduation" },
];

export function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <button
        className="brand"
        type="button"
        onClick={() => onNavigate("dashboard")}
        aria-label="回到今日／本週"
      >
        <span className="brand-icon">
          <Icon name="calendar" size={25} />
        </span>
        <span>
          <strong>南大拾光</strong>
          <small>NUTN · 學生規劃</small>
        </span>
      </button>
      <nav aria-label="主要功能" className="side-nav">
        {pages.map((page) => (
          <button
            key={page.id}
            className={`nav-item ${activePage === page.id ? "active" : ""}`}
            type="button"
            onClick={() => onNavigate(page.id)}
            aria-current={activePage === page.id ? "page" : undefined}
          >
            <Icon name={page.icon} size={21} />
            <span>{page.label}</span>
          </button>
        ))}
      </nav>
      <p className="sidebar-note">
        115 學年度 · {window.studyAccount?.name ? "個人帳號" : "示範模式"}
      </p>
    </aside>
  );
}

export function MobileNav({ activePage, onNavigate }) {
  return (
    <nav className="mobile-nav" aria-label="主要功能">
      {pages.map((page) => (
        <button
          key={page.id}
          type="button"
          className={activePage === page.id ? "active" : ""}
          onClick={() => onNavigate(page.id)}
          aria-current={activePage === page.id ? "page" : undefined}
        >
          <Icon name={page.icon} size={23} />
          <span>{page.label}</span>
        </button>
      ))}
    </nav>
  );
}
