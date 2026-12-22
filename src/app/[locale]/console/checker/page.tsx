import { ContentChecker } from "@/components/checker/content-checker";
import { checkerText } from "@/i18n/messages/checker";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(checkerText, (m) => m.title);

export default function Page() {
  return <ContentChecker />;
}
