import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogoMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Ingresar al panel — Urquiza Tech" },
      { name: "description", content: "Acceso al panel administrativo de Urquiza Tech." },
      { property: "og:title", content: "Ingresar al panel — Urquiza Tech" },
      { property: "og:description", content: "Acceso al panel administrativo de Urquiza Tech." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message.includes("confirm") ? "Primero confirmá tu email." : "Email o contraseña incorrectos.");
      return;
    }
    navigate({ to: "/admin", replace: true });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.session) navigate({ to: "/admin", replace: true });
    else setSent(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-circuit px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-8 shadow-card">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-14" />
          <h1 className="mt-4 text-2xl font-bold">Panel Urquiza Tech</h1>
          <p className="mt-1 text-sm text-muted-foreground">Acceso exclusivo del dueño</p>
        </div>
        {sent ? (
          <div className="mt-6 rounded-lg border border-primary/50 bg-surface p-4 text-sm">
            <p className="font-semibold">Revisá tu email</p>
            <p className="mt-1 text-muted-foreground">
              Te mandamos un enlace a <b>{email}</b> para confirmar la cuenta. Después volvé acá e ingresá.
            </p>
          </div>
        ) : (
          <Tabs defaultValue="ingresar" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="ingresar">Ingresar</TabsTrigger>
              <TabsTrigger value="crear">Crear cuenta</TabsTrigger>
            </TabsList>
            {(["ingresar", "crear"] as const).map((mode) => (
              <TabsContent key={mode} value={mode}>
                <form onSubmit={mode === "ingresar" ? signIn : signUp} className="mt-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor={`email-${mode}`}>Email</Label>
                    <Input id={`email-${mode}`} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`pass-${mode}`}>Contraseña</Label>
                    <Input id={`pass-${mode}`} type="password" required autoComplete={mode === "ingresar" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  <Button type="submit" variant="hero" className="w-full" disabled={loading}>
                    {loading ? "Un momento…" : mode === "ingresar" ? "Ingresar" : "Crear cuenta"}
                  </Button>
                  {mode === "crear" && (
                    <p className="text-xs text-muted-foreground">La primera cuenta que se crea queda como administrador del panel.</p>
                  )}
                </form>
              </TabsContent>
            ))}
          </Tabs>
        )}
        <Link to="/" className="mt-6 block text-center text-sm text-muted-foreground hover:text-foreground">← Volver al sitio</Link>
      </div>
    </div>
  );
}
