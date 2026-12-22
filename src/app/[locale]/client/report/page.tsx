import { ReportPage } from "@/components/client/report-page";
import { clientText } from "@/i18n/messages/client";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(clientText, (m) => m.r.title);

export default function Page() {
  return <ReportPage />;
}
