import Link from "next/link";

export default function NotFound() {
  return (
    <div className="av-auth-wrap fade-in">
      <div style={{ textAlign: "center" }}>
        <div className="pixel neon-magenta" style={{ fontSize: 28 }}>
          CARTUCHO NO ENCONTRADO
        </div>
        <p
          className="mono"
          style={{
            color: "var(--ink-dim)",
            margin: "18px 0 28px",
            fontSize: 13,
            letterSpacing: "0.1em",
          }}
        >
          Esta ranura está vacía. Vuelve al vault y elige otro juego.
        </p>
        <Link href="/biblioteca" className="btn lg">
          VOLVER AL VAULT
        </Link>
      </div>
    </div>
  );
}
