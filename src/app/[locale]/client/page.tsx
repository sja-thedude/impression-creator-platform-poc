import { ClientDashboard } from "@/components/client/client-dashboard";
import { clientText } from "@/i18n/messages/client";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(clientText, (m) => m.title);

export default function Page() {
  return <ClientDashboard />;
}
