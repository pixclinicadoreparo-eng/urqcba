import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, ExternalLink, FileText, Gamepad2, LayoutDashboard, LogOut, MessageSquare, Package, Settings, Users, Wallet } from "lucide-react";
import { LogoMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Panel — Urquiza Tech" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: data === true };
  },
  component: AdminLayout,
});

const GROUPS = [
  {
    label: "Taller",
    items: [
      { to: "/admin", label: "Inicio", icon: LayoutDashboard, exact: true },
      { to: "/admin/ordenes", label: "Órdenes de servicio", icon: ClipboardList },
      { to: "/admin/presupuestos", label: "Presupuestos", icon: FileText },
      { to: "/admin/clientes", label: "Clientes", icon: Users },
      { to: "/admin/financiero", label: "Financiero", icon: Wallet },
    ],
  },
  {
    label: "Sitio web",
    items: [
      { to: "/admin/productos", label: "Productos (tienda)", icon: Package },
      { to: "/admin/juegos", label: "Juegos Xbox 360", icon: Gamepad2 },
      { to: "/admin/mensajes", label: "Mensajes", icon: MessageSquare },
      { to: "/admin/ajustes", label: "Ajustes de la web", icon: Settings },
    ],
  },
] as const;

function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

function AdminLayout() {
  const { isAdmin, user } = Route.useRouteContext();
  const signOut = useSignOut();

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-circuit p-4">
        <div className="max-w-sm rounded-2xl border bg-card p-8 text-center">
          <LogoMark className="mx-auto h-12" />
          <h1 className="mt-4 text-xl font-bold">Sin acceso al panel</h1>
          <p className="mt-2 text-sm text-muted-foreground">La cuenta {user.email} no es administradora. Solo el dueño puede entrar.</p>
          <Button variant="surface" className="mt-6" onClick={signOut}><LogOut /> Cerrar sesión</Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <div className="no-print">
          <AdminSidebar email={user.email ?? ""} onSignOut={signOut} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/90 px-3 backdrop-blur no-print">
            <SidebarTrigger />
            <span className="font-display font-semibold">Panel Urquiza Tech</span>
          </header>
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AdminSidebar({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { setOpenMobile } = useSidebar();
  const isActive = (to: string, exact?: boolean) => (exact ? path === to || path === `${to}/` : path.startsWith(to));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/admin" className="flex items-center gap-2 px-1 py-2">
          <LogoMark className="h-8 shrink-0" />
          <span className="truncate font-display font-bold group-data-[collapsible=icon]:hidden">Urquiza Tech</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {GROUPS.map((g) => (
          <SidebarGroup key={g.label}>
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={isActive(item.to, "exact" in item ? item.exact : false)} tooltip={item.label}>
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Ver sitio">
              <Link to="/"><ExternalLink /><span>Ver sitio</span></Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onSignOut} tooltip="Cerrar sesión">
              <LogOut />
              <span className="truncate">Salir · {email}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
