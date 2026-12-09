import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, ShieldCheck, Layers3, Code2, Monitor, ShoppingCart, Smartphone, Workflow, FileText, Rocket } from "lucide-react";
import JsonLd from "@/components/shared/json-ld";
import { createSeoMetadata, breadcrumbSchema, ORGANIZATION_ID, SITE_URL } from "@/lib/seo";
import { translation } from "@/i18n/server";
import { partnershipCopy } from "./partnership-copy";
import styles from "./partnership.module.css";

type Props = { params: Promise<{ lng: string }> };
const serviceIcons = [Monitor, ShoppingCart, Layers3, Smartphone, Workflow, Code2];
const valueIcons = [Rocket, Code2, Layers3];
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

type BrandProps = { academyRole: string; agencyRole: string; partnershipLabel: string };

function BrandPair({ academyRole, agencyRole, partnershipLabel }: BrandProps) {
  return (
    <div className={styles.brandPanel}>
      <div className={styles.panelHeader}>
        <ShieldCheck size={17} aria-hidden="true" />
        <span>{partnershipLabel}</span>
      </div>
      <div className={styles.brandRow}>
        <div className={styles.logoFrame}>
          <Image src="/ungarov_logo.svg" alt="" width={64} height={64} className={styles.brandMark} />
        </div>
        <div className={styles.brandDetails}>
          <span className={styles.brandName}>Ungarov Academy</span>
          <span className={styles.brandRole}>{academyRole}</span>
        </div>
      </div>
      <div className={styles.brandRow}>
        <div className={styles.logoFrame + " " + styles.agencyLogoFrame}>
          <Image src="/brand/bytwise-mark.svg" alt="" width={64} height={57} className={styles.brandMark} />
        </div>
        <div className={styles.brandDetails}>
          <span className={styles.brandName}>Bytwise Agency</span>
          <span className={styles.brandRole}>{agencyRole}</span>
        </div>
      </div>
      <div className={styles.panelFooter}>
        <span className={styles.domainLabel}>ungarovacademy.uz</span>
        <span aria-hidden="true" className={styles.domainSeparator}>/</span>
        <span className={styles.domainLabel}>bytwise.asia</span>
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
    <div className={styles.page}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": pageUrl + "#webpage",
        url: pageUrl,
        name: copy.title,
        description: copy.description,
        inLanguage: lng,
        publisher: { "@id": ORGANIZATION_ID },
        about: [
          { "@id": ORGANIZATION_ID },
          { "@type": "Organization", name: "Bytwise Agency", url: partnerOrigin },
        ],
      }} />
      <JsonLd data={breadcrumbSchema([
        { name: t("home"), url: SITE_URL + "/" + lng },
        { name: t("navLink5"), url: pageUrl },
      ])} />

      <section className={styles.hero} aria-labelledby="agency-heading">
        <div className={styles.container + " " + styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>UNGAROV ACADEMY <span aria-hidden="true">×</span> BYTWISE AGENCY</p>
            <h1 id="agency-heading" className={styles.heroTitle}>
              {copy.hero} <span>{copy.accent}</span>
            </h1>
            <p className={styles.heroIntro}>{copy.intro}</p>
            <div className={styles.actions}>
              <a href={home} className={styles.primaryLight}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a>
              <a href="#agency-services" className={styles.outlineLight}>{copy.explore}<ArrowRight size={16} aria-hidden="true" /></a>
            </div>
            {copy.fallback && <p className={styles.fallback}>{copy.fallback}</p>}
          </div>
          <BrandPair academyRole={copy.academyRole} agencyRole={copy.agencyRole} partnershipLabel={copy.partnerLabel} />
        </div>
        <div className={styles.container}>
          <ul className={styles.trustBar}>
            {copy.trust.map((label, i) => {
              const Icon = [ShieldCheck, Layers3, ArrowUpRight][i];
              return (
                <li key={label}>
                  {i === 2 ? (
                    <a href="#agency-offer"><span className={styles.trustPercent}>15%</span><span>{label}</span><Icon size={15} aria-hidden="true" /></a>
                  ) : (
                    <><Icon size={19} aria-hidden="true" /><span>{label}</span></>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className={styles.container}>
        <section className={styles.editorialSection} aria-labelledby="partnership-heading">
          <div className={styles.sectionIntro}>
            <p className={styles.eyebrow}>{copy.partnerLabel}</p>
            <h2 id="partnership-heading" className={styles.heading}>{copy.partnerTitle}</h2>
          </div>
          <div className={styles.editorialBody}>
            <p className={styles.lead}>{copy.partnerText}</p>
            <p className={styles.bodyText}>{copy.partnerMore}</p>
            <div className={styles.agreement}>
              <FileText size={25} aria-hidden="true" />
              <div>
                <p className={styles.agreementTitle}>{copy.agreement}</p>
                <p className={styles.agreementNote}>{copy.agreementNote}</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.editorialSection} aria-labelledby="about-agency-heading">
          <div className={styles.sectionIntro}>
            <p className={styles.eyebrow + " " + styles.purpleText}>BYTWISE AGENCY</p>
            <h2 id="about-agency-heading" className={styles.heading}>{copy.aboutTitle}</h2>
            <p className={styles.bodyText}>{copy.aboutText}</p>
            <a href={about} className={styles.textLink}>{copy.aboutLink}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.values}>
            {copy.values.map(([title, description], i) => {
              const Icon = valueIcons[i];
              return (
                <div key={title} className={styles.valueRow}>
                  <div className={styles.lineIcon}><Icon size={23} aria-hidden="true" /></div>
                  <div>
                    <h3 className={styles.itemTitle}>{title}</h3>
                    <p className={styles.itemText}>{description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="agency-services" className={styles.section} aria-labelledby="services-heading">
          <div className={styles.sectionHeadingRow}>
            <div>
              <p className={styles.eyebrow}>{copy.servicesLabel}</p>
              <h2 id="services-heading" className={styles.heading}>{copy.servicesTitle}</h2>
              <p className={styles.bodyText}>{copy.servicesIntro}</p>
            </div>
            <a href={services} className={styles.secondaryButton}>{copy.explore}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.serviceGrid}>
            {copy.services.map(([title, description], i) => {
              const Icon = serviceIcons[i];
              return (
                <div key={title} className={styles.serviceCard}>
                  <div className={styles.serviceTop}>
                    <Icon size={27} strokeWidth={1.65} aria-hidden="true" />
                    <span aria-hidden="true" className={styles.index}>0{i + 1}</span>
                  </div>
                  <h3 className={styles.itemTitle}>{title}</h3>
                  <p className={styles.itemText}>{description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="agency-offer" className={styles.offer} aria-labelledby="offer-heading">
          <div className={styles.offerNumber} aria-hidden="true">15<span>%</span></div>
          <div className={styles.offerBody}>
            <p className={styles.offerLabel}>{copy.offerLabel}</p>
            <h2 id="offer-heading" className={styles.offerTitle}>{copy.offerTitle}<span>{copy.offerAccent}</span></h2>
            <p className={styles.offerText}>{copy.offerText}</p>
            <p className={styles.offerNote}>{copy.offerNote}</p>
            <div className={styles.actions}>
              <a href={contact} className={styles.primaryGreen}>{copy.order}<ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <section className={styles.section + " " + styles.processSection} aria-labelledby="process-heading">
          <h2 id="process-heading" className={styles.heading}>{copy.processTitle}</h2>
          <ol className={styles.processGrid}>
            {copy.steps.map(([title, description], i) => (
              <li key={title} className={styles.step}>
                <div className={styles.stepNumber} aria-hidden="true">0{i + 1}<span /></div>
                <h3 className={styles.itemTitle}>{title}</h3>
                <p className={styles.itemText}>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.finalCta} aria-labelledby="final-agency-heading">
          <div className={styles.finalCopy}>
            <p className={styles.finalEyebrow}>UNGAROV ACADEMY × BYTWISE AGENCY</p>
            <h2 id="final-agency-heading">{copy.ctaTitle}</h2>
            <p>{copy.ctaText}</p>
          </div>
          <div className={styles.finalActions}>
            <a href={home} className={styles.outlineLight}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href={contact} className={styles.primaryLight}>{copy.discuss}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </section>
        <p className={styles.closing}>{copy.closing}</p>
      </div>
    </div>
  );
}
