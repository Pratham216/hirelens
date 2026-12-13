import { motion } from "motion/react";
import { lazy, Suspense, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTimeout } from "usehooks-ts";
import { Sidebar } from "@/components/navigation/sidebar";
import { RouteLoadingFallback } from "@/components/primitives/ui-kit";
import { preloadRoutePage } from "@/routes/load-route-page.util";
import {
  loadChatPage,
  loadDashboard,
  loadJobs,
  loadTalentPool,
} from "@/routes/route-page-loaders";
import {
  useChatStore,
  useTypingStore,
  useUnreadCountsStore,
} from "@/store/stores/chat-store";

const FloatingMessagingDock = lazy(() =>
  import("@/components/overlays/floating-dock").then((m) => ({
    default: m.FloatingMessagingDock,
  }))
);

const DOCK_IDLE_TIMEOUT_MS = 3000;
const ROUTE_PREFETCH_DELAY_MS = 1500;

function prefetchRoutePages(): void {
  for (const loader of [
    loadDashboard,
    loadJobs,
    loadTalentPool,
    loadChatPage,
  ]) {
    preloadRoutePage(loader);
  }
}

export const MainLayout = () => {
  const [showDock, setShowDock] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isMessagingPanelOpen = useChatStore((s) => s.isMessagingPanelOpen);
  const floatingWindowIds = useChatStore((s) => s.floatingWindowIds);
  const minimizedFloatingIds = useChatStore((s) => s.minimizedFloatingIds);
  const toggleMessagingPanel = useChatStore((s) => s.toggleMessagingPanel);
  const openMessagingPanel = useChatStore((s) => s.openMessagingPanel);
  const closeMessagingPanel = useChatStore((s) => s.closeMessagingPanel);
  const openFloatingWindow = useChatStore((s) => s.openFloatingWindow);
  const closeFloatingWindow = useChatStore((s) => s.closeFloatingWindow);
  const expandFloatingWindow = useChatStore((s) => s.expandFloatingWindow);
  const minimizeFloatingWindow = useChatStore((s) => s.minimizeFloatingWindow);
  const closeAllFloatingWindows = useChatStore(
    (s) => s.closeAllFloatingWindows
  );
  const unreadCounts = useUnreadCountsStore((s) => s.unreadCounts);
  const setUnreadCount = useUnreadCountsStore((s) => s.setUnreadCount);
  const typingByConversation = useTypingStore((s) => s.typingByConversation);
  useTimeout(() => {
    setShowDock(true);
  }, DOCK_IDLE_TIMEOUT_MS);
  useTimeout(prefetchRoutePages, ROUTE_PREFETCH_DELAY_MS);

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-info-700 focus:underline"
        href="#main-content"
      >
        Skip to main content
      </a>
      <Sidebar
        currentPath={location.pathname}
        onNavigate={(to) => navigate(to)}
      />
      <main className="flex min-h-0 flex-1 flex-col" id="main-content">
        <Suspense fallback={<RouteLoadingFallback />}>
          {/* Opacity only: a transform here would break fixed-position
              drawers and dialogs rendered inside pages. */}
          <motion.div
            animate={{ opacity: 1 }}
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0 }}
            key={location.pathname}
          >
            <Outlet />
          </motion.div>
        </Suspense>
      </main>
      {showDock && (
        <Suspense fallback={null}>
          <FloatingMessagingDock
            closeAllFloatingWindows={closeAllFloatingWindows}
            closeFloatingWindow={closeFloatingWindow}
            closeMessagingPanel={closeMessagingPanel}
            currentPath={location.pathname}
            expandFloatingWindow={expandFloatingWindow}
            floatingWindowIds={floatingWindowIds}
            isMessagingPanelOpen={isMessagingPanelOpen}
            minimizedFloatingIds={minimizedFloatingIds}
            minimizeFloatingWindow={minimizeFloatingWindow}
            openFloatingWindow={openFloatingWindow}
            openMessagingPanel={openMessagingPanel}
            setUnreadCount={setUnreadCount}
            toggleMessagingPanel={toggleMessagingPanel}
            typingByConversation={typingByConversation}
            unreadCounts={unreadCounts}
          />
        </Suspense>
      )}
    </>
  );
};
