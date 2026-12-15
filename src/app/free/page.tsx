import { StarterKit } from "@/components/academy/StarterKit";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

/**
 * The Instagram bio link (vynl.com.au/free): one sign-up for all three
 * freebies. Kept to a single screen so people make one decision, in the
 * Vynl Academy house style and without the site's menu and footer.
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
      <section className="bg-[#f2f0eb] text-[#111]">
        <StarterKit />
      </section>
    </>
  );
}
