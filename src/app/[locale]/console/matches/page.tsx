import { MatchList } from "@/components/matching/match-list";
import { matchText } from "@/i18n/messages/matching";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(matchText, (m) => m.title);

export default function Page() {
  return <MatchList />;
}
