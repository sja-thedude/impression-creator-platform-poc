import { common } from "@/i18n/messages/common";
import { isLocale } from "@/i18n/define";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = common[isLocale(locale) ? locale : "en"];
  return (
    <div className="mx-auto max-w-3xl px-4 py-28">
      <h1 className="text-5xl">{t.appName}</h1>
      <p className="mt-5 text-lg text-muted">{t.footer.about}</p>
    </div>
  );
}
