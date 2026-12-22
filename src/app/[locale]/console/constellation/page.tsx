import { Constellation } from "@/components/constellation/constellation";
import { constellationText } from "@/i18n/messages/constellation";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(constellationText, (m) => m.title);

export default function Page() {
  return <Constellation />;
}
