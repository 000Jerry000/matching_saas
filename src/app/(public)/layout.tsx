import { AgeGate } from "@/components/site/age-gate";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4">{children}</main>
      <SiteFooter />
      <AgeGate />
    </>
  );
}
