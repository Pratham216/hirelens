import { createRoot } from "react-dom/client";
import "./index.css";
import { setupConsole } from "@hirelens/client-utils/console";
import { configureChatSocket } from "@hirelens/realtime/chat-socket-client";
import { configureRealtimeSocket } from "@hirelens/realtime/socket-client";
import App from "@/app.tsx";
import { ENV } from "@/config/env";
import { initAnalytics, initErrorHandlers } from "@/services/analytics";
import "@/utils/storage/keys";

setupConsole();

configureRealtimeSocket({ apiUrl: ENV.SOCKET_URL });
configureChatSocket({ apiUrl: ENV.SOCKET_URL });

window.setTimeout(() => initAnalytics(), 3000);

initErrorHandlers();

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
