import { WarRoom } from "@/components/board/war-room";
import { boardText } from "@/i18n/messages/board";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(boardText, (m) => m.title);

export default function Page() {
  return <WarRoom />;
}
