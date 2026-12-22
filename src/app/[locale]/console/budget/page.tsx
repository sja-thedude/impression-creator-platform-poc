import { BudgetSimulator } from "@/components/budget/budget-simulator";
import { budgetText } from "@/i18n/messages/budget";
import { titled } from "@/lib/page-title";

export const generateMetadata = titled(budgetText, (m) => m.title);

export default function Page() {
  return <BudgetSimulator />;
}
