import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Acceso · ARCADE VAULT",
  description: "Entra al vault o juega como invitado.",
};

export default function AuthPage() {
  return <AuthForm />;
}
