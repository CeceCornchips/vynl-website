import { StarterKit } from "@/components/academy/StarterKit";
import { Container } from "@/components/layout/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

/**
 * The Instagram bio link (vynl.com.au/free): one sign-up for all three
 * freebies. Kept to a single screen so people make one decision.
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
      <section className="bg-vynl-black text-vynl-white pt-32 md:pt-40 pb-20 md:pb-28">
        <Container>
          <StarterKit />
        </Container>
      </section>
    </>
  );
}
