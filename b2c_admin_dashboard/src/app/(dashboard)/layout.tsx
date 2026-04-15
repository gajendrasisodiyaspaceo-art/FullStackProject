"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useInactivityTimeout } from "@/hooks/use-inactivity-timeout";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { SessionTimeoutDialog } from "@/components/shared/session-timeout-dialog";
import { Loader2 } from "lucide-react";

const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const WARNING_MS = 60 * 1000; // 60 seconds warning

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);

  const handleWarning = useCallback(() => {
    setShowTimeoutWarning(true);
  }, []);

  const handleTimeout = useCallback(async () => {
    setShowTimeoutWarning(false);
    await logout();
    router.push("/login");
  }, [logout, router]);

  const { resetTimers } = useInactivityTimeout({
    timeoutMs: TIMEOUT_MS,
    warningMs: WARNING_MS,
    onWarning: handleWarning,
    onTimeout: handleTimeout,
    enabled: isAuthenticated,
  });

  const handleStayLoggedIn = useCallback(() => {
    setShowTimeoutWarning(false);
    resetTimers();
  }, [resetTimers]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar onMobileMenuToggle={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-muted/30">
          {children}
        </main>
      </div>

      <SessionTimeoutDialog
        open={showTimeoutWarning}
        countdownSeconds={60}
        onStayLoggedIn={handleStayLoggedIn}
        onTimeout={handleTimeout}
      />
    </div>
  );
}
