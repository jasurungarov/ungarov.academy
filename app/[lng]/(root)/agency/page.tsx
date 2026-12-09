import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, CheckCircle2, ShieldCheck, Layers3, Code2, Monitor, ShoppingCart, Smartphone, Workflow, MessageSquare, CalendarDays, Flag, Handshake, FileText, Gift, Rocket } from "lucide-react";
import JsonLd from "@/components/shared/json-ld";
import { createSeoMetadata, breadcrumbSchema, ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import { translation } from "@/i18n/server";
import { partnershipCopy } from "./partnership-copy";
import styles from "./partnership.module.css";

type Props = { params: Promise<{ lng: string }> };
const serviceIcons = [Monitor, ShoppingCart, Layers3, Smartphone, Workflow, Code2];
const valueIcons = [Rocket, Code2, Layers3];
const stepIcons = [MessageSquare, CalendarDays, Code2, Flag];
const partnerOrigin = "https://bytwise.asia";

function partnerHref(lng: string, path = "") {
  const locale = ["uz", "ky", "ru", "en"].includes(lng) ? lng : "en";
  const url = new URL("/" + locale + path, partnerOrigin);
  url.searchParams.set("utm_source", "ungarovacademy");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "academy_partnership");
  if (path === "/contact") url.searchParams.set("ref", "ungarovacademy");
  return url.href;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lng } = await params;
  return createSeoMetadata(lng, "agencySeoTitle", "agencySeoDescription", "/agency");
}

function BrandPair({ academyRole, agencyRole }: { academyRole: string; agencyRole: string }) {
  return (
    <div className={styles.brandVisual}>
      <div className={styles.brandStand} aria-hidden="true" />
      <div className={styles.brandTile + " " + styles.academyTile}>
        <Image src="/ungarov_logo.svg" alt="" width={88} height={88} className="h-16 w-16 object-contain md:h-20 md:w-20" />
        <span>Ungarov<br />Academy</span>
        <small>{academyRole}</small>
      </div>
      <div className={styles.brandJoin} aria-hidden="true">×</div>
      <div className={styles.brandTile + " " + styles.agencyTile}>
        <Image src="/brand/bytwise-mark.svg" alt="" width={88} height={78} className="h-16 w-16 object-contain md:h-20 md:w-20" />
        <span>Bytwise<br />Agency</span>
        <small>{agencyRole}</small>
      </div>
    </div>
  );
}

export default async function AgencyPage({ params }: Props) {
  const { lng } = await params;
  const copy = partnershipCopy(lng);
  const { t } = await translation(lng);
  const home = partnerHref(lng);
  const services = partnerHref(lng, "/services");
  const contact = partnerHref(lng, "/contact");
  const about = partnerHref(lng, "/about");
  const pageUrl = SITE_URL + "/" + lng + "/agency";

  return (
    <div className={styles.page + " pt-24 sm:pt-[6.25rem]"}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", "@id": pageUrl + "#webpage", url: pageUrl, name: copy.title, description: copy.description, inLanguage: lng, publisher: { "@id": ORGANIZATION_ID }, about: [{ "@id": ORGANIZATION_ID }, { "@type": "Organization", name: "Bytwise Agency", url: partnerOrigin }] }} />
      <JsonLd data={breadcrumbSchema([{ name: t("home"), url: SITE_URL + "/" + lng }, { name: t("navLink5"), url: pageUrl }])} />

      <section className={styles.hero} aria-labelledby="agency-heading">
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
          <div>
            <p className={styles.heroEyebrow}>UNGAROV ACADEMY <span aria-hidden="true">×</span> BYTWISE AGENCY</p>
            <h1 id="agency-heading" className="mt-5 max-w-2xl font-space-grotesk text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              {copy.hero} <span className={styles.gold}>{copy.accent}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">{copy.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={home} className={styles.primaryLight}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a>
              <a href="#agency-services" className={styles.outlineLight}>{copy.explore}<ArrowRight size={16} aria-hidden="true" /></a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-emerald-50">
              {copy.trust.map((label, i) => {
                const Icon = [ShieldCheck, Layers3, Gift][i];
                return <li key={label} className="flex items-center gap-2"><Icon size={18} className="shrink-0 text-[#f3ce71]" aria-hidden="true" />{label}</li>;
              })}
            </ul>
            {copy.fallback && <p className="mt-3 text-sm text-emerald-50/80">{copy.fallback}</p>}
          </div>
          <BrandPair academyRole={copy.academyRole} agencyRole={copy.agencyRole} />
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-9 sm:space-y-14 sm:px-8 sm:py-14">
        <section className="grid items-center gap-7 md:grid-cols-[0.8fr_1.2fr] lg:gap-12" aria-labelledby="partnership-heading">
          <div className={styles.agreementVisual}>
            <div className={styles.document}>
              <div className="flex items-center justify-center gap-4">
                <Image src="/ungarov_logo.svg" alt="" width={54} height={54} className="h-12 w-12 object-contain" />
                <span className="text-2xl text-[#d4af37]" aria-hidden="true">×</span>
                <Image src="/brand/bytwise-mark.svg" alt="" width={54} height={48} className="h-12 w-12 object-contain" />
              </div>
              <div className="mt-5 text-center font-space-grotesk text-xl font-bold text-[#f5d88a]">{copy.agreement}</div>
              <p className="mt-2 text-center text-sm text-emerald-50/80">{copy.agreementNote}</p>
              <FileText className="mx-auto mt-4 text-[#e9c66d]" size={27} aria-hidden="true" />
            </div>
          </div>
          <div>
            <p className={styles.eyebrow}>{copy.partnerLabel}</p>
            <h2 id="partnership-heading" className={styles.heading}>{copy.partnerTitle}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{copy.partnerText}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">{copy.partnerMore}</p>
          </div>
        </section>

        <section className="grid items-center gap-6 border-t pt-9 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8" aria-labelledby="about-agency-heading">
          <div>
            <p className={styles.eyebrow + " " + styles.purpleText}>BYTWISE AGENCY</p>
            <h2 id="about-agency-heading" className={styles.heading}>{copy.aboutTitle}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{copy.aboutText}</p>
            <a href={about} className={styles.agencyLink + " mt-5"}>{copy.aboutLink}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {copy.values.map(([title, description], i) => {
              const Icon = valueIcons[i];
              return <div key={title} className={styles.valueCard}><div className={styles.iconCircle}><Icon size={25} aria-hidden="true" /></div><h3 className="mt-3 font-space-grotesk font-bold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>;
            })}
          </div>
        </section>

        <section id="agency-services" className="scroll-mt-28" aria-labelledby="services-heading">
          <div className="text-center">
            <p className={styles.eyebrow}>{copy.servicesLabel}</p>
            <h2 id="services-heading" className={styles.heading}>{copy.servicesTitle}</h2>
            <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">{copy.servicesIntro}</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {copy.services.map(([title, description], i) => {
              const Icon = serviceIcons[i];
              return <div key={title} className={styles.serviceCard}><div className={styles.iconCircle + (i % 3 === 2 ? " " + styles.purpleIcon : "")}><Icon size={24} aria-hidden="true" /></div><div className="min-w-0"><h3 className="font-space-grotesk font-bold leading-tight">{title}</h3><p className="mt-1 text-sm leading-snug text-muted-foreground">{description}</p></div></div>;
            })}
          </div>
          <div className="mt-5 flex justify-center"><a href={services} className={styles.agencyLink}>{copy.explore}<ArrowUpRight size={17} aria-hidden="true" /></a></div>
        </section>

        <section className={styles.offer} aria-labelledby="offer-heading">
          <div className={styles.discountVisual} aria-hidden="true"><Gift size={42} /><span className="font-space-grotesk text-5xl font-bold tracking-tight">15%</span></div>
          <div className="min-w-0">
            <p className={styles.offerLabel}>{copy.offerLabel}</p>
            <h2 id="offer-heading" className="mt-1 font-space-grotesk text-2xl font-bold leading-tight sm:text-3xl">{copy.offerTitle}<br /><span className={styles.offerAccent}>{copy.offerAccent}</span></h2>
            <p className="mt-3 text-sm leading-relaxed">{copy.offerText}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.offerNote}</p>
          </div>
          <a href={contact} className={styles.primaryGreen}>{copy.order}<ArrowUpRight size={17} aria-hidden="true" /></a>
        </section>

        <section aria-labelledby="process-heading">
          <h2 id="process-heading" className={styles.heading + " text-center"}>{copy.processTitle}</h2>
          <ol className={styles.processGrid + " mt-6"}>
            {copy.steps.map(([title, description], i) => {
              const Icon = stepIcons[i];
              return <li key={title} className="relative flex flex-col items-center px-3 text-center"><div className={styles.iconCircle}><Icon size={26} aria-hidden="true" /></div><h3 className="mt-3 font-space-grotesk text-base font-bold">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{description}</p>{i < copy.steps.length - 1 && <ArrowRight size={18} className="absolute -right-3 top-6 hidden text-muted-foreground lg:block" aria-hidden="true" />}</li>;
            })}
          </ol>
        </section>

        <section className={styles.finalCta} aria-labelledby="final-agency-heading">
          <div className="relative z-10 max-w-2xl">
            <h2 id="final-agency-heading" className="font-space-grotesk text-3xl font-bold leading-tight sm:text-4xl">{copy.ctaTitle}</h2>
            <p className="mt-3 text-emerald-50/90">{copy.ctaText}</p>
            <div className="mt-5 flex flex-wrap gap-3"><a href={home} className={styles.primaryLight}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a><a href={contact} className={styles.outlineLight}>{copy.discuss}<ArrowUpRight size={17} aria-hidden="true" /></a></div>
          </div>
          <div className="relative z-10 flex shrink-0 items-center justify-center gap-4 rounded-2xl border border-white/20 bg-white/5 p-6 lg:p-9">
            <Image src="/ungarov_logo.svg" alt="Ungarov Academy" width={88} height={88} className="h-16 w-16 object-contain" />
            <span className="text-3xl text-[#f5d88a]" aria-hidden="true">×</span>
            <Image src="/brand/bytwise-mark.svg" alt="Bytwise Agency" width={88} height={78} className="h-16 w-16 object-contain" />
          </div>
        </section>
        <p className="flex items-center justify-center gap-3 text-center text-sm leading-relaxed text-muted-foreground"><Handshake size={26} className="shrink-0 text-[#b58c2d] dark:text-[#f3ce71]" aria-hidden="true" />{copy.closing}</p>
      </div>
    </div>
  );
}
