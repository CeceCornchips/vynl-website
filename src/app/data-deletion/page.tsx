import { HeroSection } from "@/components/sections/HeroSection";
import { Container } from "@/components/layout/Container";
import { LabelText, BodyText } from "@/components/ui/Typography";
import { SUPPORT_EMAIL } from "@/lib/email-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/data-deletion",
  title: "Data Deletion",
  description:
    "How to ask Vynl Nail Studio to delete the Instagram messages and other personal information we hold about you.",
});

const LAST_UPDATED = "26 November 2026";

/**
 * Data deletion instructions. Meta requires this page for apps that use the
 * Instagram API, which the DM booking assistant does.
 */
export default function DataDeletionPage() {
  return (
    <>
      <HeroSection
        data={{
          eyebrow: "Legal",
          title: "Data",
          titleAccent: "Deletion.",
          subtitle: `Last updated: ${LAST_UPDATED}`,
          colorScheme: "dark",
        }}
        variant="compact"
      />

      <section className="py-20 md:py-28 bg-vynl-white">
        <Container>
          <div className="flex max-w-2xl flex-col gap-10">
            <div className="flex flex-col gap-5">
              <LabelText>What we keep</LabelText>
              <BodyText className="text-vynl-gray-600 leading-relaxed">
                When you message @au.vynl on Instagram, we keep a copy of the conversation (your
                messages, any photos you send, and our replies) so we can answer your questions and
                help you book. Our booking assistant drafts replies from these messages, and every
                reply is checked by Vynl before it&apos;s sent.
              </BodyText>
            </div>

            <div className="flex flex-col gap-5">
              <LabelText>How to ask us to delete it</LabelText>
              <BodyText className="text-vynl-gray-600 leading-relaxed">
                Email{" "}
                <a href={`mailto:${SUPPORT_EMAIL}?subject=Data%20deletion%20request`} className="underline">
                  {SUPPORT_EMAIL}
                </a>{" "}
                with the subject &ldquo;Data deletion request&rdquo; and your Instagram username, or
                send us a DM on Instagram asking us to delete your data.
              </BodyText>
              <BodyText className="text-vynl-gray-600 leading-relaxed">
                We&apos;ll delete the messages and photos we hold from your Instagram conversations
                within 30 days and confirm by email or DM once it&apos;s done. Messages also stay in
                your own Instagram inbox, which you control in the Instagram app.
              </BodyText>
            </div>

            <div className="flex flex-col gap-5">
              <LabelText>More information</LabelText>
              <BodyText className="text-vynl-gray-600 leading-relaxed">
                Our{" "}
                <a href="/privacy-policy" className="underline">
                  Privacy Policy
                </a>{" "}
                explains how we handle personal information more generally.
              </BodyText>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
