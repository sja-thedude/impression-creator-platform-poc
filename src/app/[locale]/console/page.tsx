import { BriefBuilder } from "@/components/brief/brief-builder";
import { briefText } from "@/i18n/messages/console";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(briefText, (m) => m.title);

export default function Page() {
  return <BriefBuilder />;
}
