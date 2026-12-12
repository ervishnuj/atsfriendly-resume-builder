import { createFileRoute, Link } from "@tanstack/react-router";
import { track } from "@/lib/analytics-events";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { HomeHero } from "@/components/home/HomeSections";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";
import { listPlans } from "@/lib/billing.functions";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { PricingCards } from "@/components/PricingCards";

const TITLE = "TheResumeRocket – Free ATS Resume Checker & AI Resume Builder";
const DESCRIPTION =
  "Check your resume with our free ATS resume checker. Compare it with job descriptions, find relevant missing keywords and create job-specific resumes with TheResumeRocket.";
const URL = "https://theresumerocket.com/";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { property: "og:image", content: "https://theresumerocket.com/og-image.jpg" },
      { name: "twitter:image", content: "https://theresumerocket.com/og-image.jpg" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "TheResumeRocket",
              url: URL,
              description: DESCRIPTION,
            },
            {
              "@type": "Organization",
              name: "TheResumeRocket",
              url: URL,
              logo: "https://theresumerocket.com/favicon.png",
              description: "AI-powered ATS resume optimization: tailored resumes, ATS scoring and skill-gap analysis.",
            },
          ],
        }),
      },
    ],
  }),
  component: Landing,
});

function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn;
}

function Landing() {
  const signedIn = useSignedIn();
  useEffect(() => { track("HOMEPAGE_VIEWED"); }, []);
  const buildTo = signedIn ? "/builder" : "/login";
  const pricingTo = signedIn ? "/payment" : "/login";
  const fetchPlans = useServerFn(listPlans);
  const { data: plans } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => fetchPlans(),
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    throwOnError: false,
  });

  return (
    <div id="top" className="min-h-screen bg-background">
      <LandingHeader signedIn={signedIn} />

      <HomeHero buildTo={buildTo} />

      {/* PRICING */}
      <Section id="pricing" title="Simple, transparent pricing" subtitle="One-time UPI payments. Nothing renews automatically.">
        <div className="mb-8 grid gap-3 text-sm sm:grid-cols-2">
          <Card className="p-5 shadow-soft">
            <p className="font-semibold">Free — no account</p>
            <p className="mt-1 text-muted-foreground">Public ATS checker with PDF/DOCX upload or pasted text.</p>
          </Card>
          <Card className="p-5 shadow-soft">
            <p className="font-semibold">Free — with an account</p>
            <p className="mt-1 text-muted-foreground">One free resume PDF and one account-based ATS analysis. Paid plans add more.</p>
          </Card>
        </div>
        <PricingCards
          plans={plans}
          renderCta={(plan) => (
            <Button
              asChild
              className={`w-full ${plan.highlight ? "bg-gradient-brand text-brand-foreground" : ""}`}
              variant={plan.highlight ? "default" : "outline"}
            >
              <Link to={pricingTo}>Pay ₹{plan.price} with UPI</Link>
            </Button>
          )}
        />
        <p className="mt-4 text-sm text-muted-foreground">
          Payments are made by UPI and activated after verification.{" "}
          <Link to="/pricing" className="text-brand hover:underline">See full plan details</Link>
        </p>
      </Section>

      <section aria-labelledby="related-guides-title" className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-5 py-10 lg:py-12">
          <h2 id="related-guides-title" className="text-2xl font-bold tracking-tight">Useful resume guides</h2>
          <p className="mt-2 text-sm text-muted-foreground">Practical advice for matching a resume to a real job.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <Card className="p-4 shadow-soft">
              <Link to="/guides/$slug" params={{ slug: "ats-resume-format" }} className="block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <span className="mb-2 inline-flex rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Draft</span>
                <h3 className="font-semibold">ATS resume format</h3>
                <p className="mt-1 text-sm text-muted-foreground">Layout, dates and a practical checklist.</p>
              </Link>
            </Card>
            <Card className="p-4 shadow-soft">
              <Link to="/guides/$slug" params={{ slug: "ats-keywords" }} className="block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <h3 className="font-semibold">ATS keywords</h3>
                <p className="mt-1 text-sm text-muted-foreground">Find relevant terms in a job description—without stuffing.</p>
              </Link>
            </Card>
            <Card className="p-4 shadow-soft">
              <Link to="/blog/$slug" params={{ slug: "resume-bullet-points-that-score" }} className="block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <h3 className="font-semibold">Stronger resume bullets</h3>
                <p className="mt-1 text-sm text-muted-foreground">Use clear actions and evidence you can verify.</p>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-3xl px-5 py-10 lg:py-12">
          <h2 className="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
          <Accordion type="single" collapsible className="mt-5">
            {[
              [
                "Can I check my resume for free?",
                "Yes. The public ATS checker is free and needs no sign-up. Upload a PDF or DOCX, or paste text, then add a job description. Files are read in your browser; scores are estimates, not hiring decisions.",
              ],
              [
                "Do paid plans renew automatically?",
                "No. Plans are one-time UPI payments and do not renew automatically. Check the pricing page for current prices and access details.",
              ],
              [
                "Will AI add skills or experience I do not have?",
                "Resume assistance uses the profile evidence you provide. Review every suggestion and keep only details that are true for you.",
              ],
              [
                "How is my resume information handled?",
                "The public checker reads uploaded files in your browser. Saved profiles are private to your account; see the Privacy Policy for details and controls.",
              ],
            ].map(([q, a], i) => (
              <AccordionItem key={q} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base font-medium">{q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <LandingFooter signedIn={signedIn} />
    </div>
  );
}

function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-10 lg:py-12">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl text-muted-foreground">{subtitle}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}
