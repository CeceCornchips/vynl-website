import { StarterKit } from "@/components/academy/StarterKit";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

/**
 * The Instagram bio link (vynl.com.au/free): one sign-up for all three
 * freebies. Kept to one short page so people make one decision. It uses the
 * pricing calculator's theme (blush page, serif headings with a rose italic,
 * white cards, the petal button) with no black blocks, and stands alone
 * without the site's menu and footer.
 */

const PATH = "/free";
const TITLE = "Free Starter Kit for Nail Techs | Pricing, Gel-X Retention, AI Prompts";
const DESCRIPTION =
  "Free for nail techs: a pricing calculator, a Gel-X retention mini-course and 10 AI prompts for your captions and DMs. One sign-up, all three. From Vynl, a Gel-X studio in Western Sydney.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function FreeStarterKitPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: "Free starter kit", path: PATH },
          ]),
        ]}
      />
      <section className="relative overflow-hidden bg-vynl-smoke text-vynl-black">
        {/* The same soft pink glow as the calculator's top section, on blush instead of black. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_40%_at_90%_8%,rgba(232,162,180,0.22),transparent)]"
        />
        <div className="relative">
          <StarterKit />
        </div>
      </section>
    </>
  );
}
