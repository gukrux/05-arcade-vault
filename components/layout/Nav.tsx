"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/auth/session-context";

export function Nav() {
  const pathname = usePathname();
  const { player, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // The library tab stays lit while browsing a game or playing it, because
  // those screens are reached from the library.
  const homeActive = pathname === "/";
  const libraryActive = pathname.startsWith("/biblioteca") || pathname.startsWith("/juegos");
  const hallActive = pathname === "/salon";
  const aboutActive = pathname === "/acerca-de";
  const authActive = pathname === "/acceso";

  const cls = (active: boolean) => (active ? "active" : "");

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo">
          <div className="logo-mark" aria-hidden="true" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link href="/" className={cls(homeActive)}>
            Inicio
          </Link>
          <Link href="/biblioteca" className={cls(libraryActive)}>
            Biblioteca
          </Link>
          <Link href="/salon" className={cls(hallActive)}>
            Salón de la Fama
          </Link>
          <Link href="/acerca-de" className={cls(aboutActive)}>
            Acerca de
          </Link>
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" aria-hidden="true" />
          <span>CRÉDITOS · 03</span>
        </div>
        {player ? (
          <button className="btn ghost auth-btn" onClick={signOut}>
            {player.name} ▾
          </button>
        ) : (
          <Link href="/acceso" className="btn auth-btn">
            Iniciar Sesión
          </Link>
        )}
        <button
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          ≡
        </button>
      </nav>

      <div
        className={"av-mobile-backdrop" + (open ? " open" : "")}
        onClick={() => setOpen(false)}
      />
      <aside
        className={"av-mobile-panel" + (open ? " open" : "")}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <Link href="/" className={cls(homeActive)} onClick={close}>
          Inicio
        </Link>
        <Link href="/biblioteca" className={cls(libraryActive)} onClick={close}>
          Biblioteca
        </Link>
        <Link href="/salon" className={cls(hallActive)} onClick={close}>
          Salón de la Fama
        </Link>
        <Link href="/acerca-de" className={cls(aboutActive)} onClick={close}>
          Acerca de
        </Link>
        <Link href="/acceso" className={cls(authActive)} onClick={close}>
          {player ? "Cuenta" : "Iniciar Sesión"}
        </Link>
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{ fontSize: 9, color: "var(--ink-faint)", letterSpacing: "0.16em" }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
