import { TextPage } from "@/components/text-page";
import { financingPage } from "@/content/pages/financing";
import { routes } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(financingPage.meta, routes.financing);

/** /finansiering — financing through Sundhed+ (no design; text page in the site's style). */
export default function FinancingPage() {
  return <TextPage content={financingPage} id="financing" />;
}
