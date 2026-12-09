import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck, Layers3, Code2, Monitor, ShoppingCart, Smartphone, Workflow, FileText, Rocket, Gift, Play, Handshake } from "lucide-react";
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

type BrandProps = { academyRole: string; agencyRole: string };

function BrandPair({ academyRole, agencyRole }: BrandProps) {
  return (
    <div className={styles.brandScene}>
      {/* The original full logo has a navy background. Make its dark pixels
          transparent while preserving the original mint and white artwork. */}
      <svg className={styles.logoFilter} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="agency-bytwise-logo-alpha" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 1.12 0 0 -0.08" result="logoAlpha" />
            <feComposite in="logoAlpha" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
      </svg>
      <div className={styles.pedestal} aria-hidden="true" />
      <div className={styles.brandTiles}>
        <div className={styles.brandTile + " " + styles.academyTile}>
          <div className={styles.tileContent}>
            <Image src="/ungarov_logo.svg" alt="" width={104} height={104} className={styles.academyMark} />
            <span className={styles.academyWordmark}>Ungarov<br />Academy</span>
            <span className={styles.brandRole}>{academyRole}</span>
          </div>
        </div>
        <div className={styles.brandTile + " " + styles.bytwiseTile}>
          <div className={styles.tileContent}>
            <Image src="/brand/bytwise-full.png" alt="Bytwise Agency" width={480} height={480} sizes="(max-width: 639px) 43vw, (max-width: 1023px) 240px, 260px" className={styles.bytwiseWordmark} style={{ filter: "url(#agency-bytwise-logo-alpha)" }} priority />
            <span className={styles.brandRole}>{agencyRole}</span>
          </div>
        </div>
        <span className={styles.brandJoin} aria-hidden="true"><Handshake strokeWidth={2.2} /></span>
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
            <p className={styles.heroEyebrow}>UNGAROV ACADEMY <Handshake size={17} strokeWidth={2} aria-hidden="true" /> BYTWISE AGENCY</p>
            <h1 id="agency-heading" className={styles.heroTitle}>
              {copy.hero} <span>{copy.accent}</span>
            </h1>
            <p className={styles.heroIntro}>{copy.intro}</p>
            <div className={styles.actions}>
              <a href={home} className={styles.heroPrimary}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a>
              <a href="#agency-services" className={styles.heroSecondary}><Play size={17} strokeWidth={2} aria-hidden="true" />{copy.explore}</a>
            </div>
            {copy.fallback && <p className={styles.fallback}>{copy.fallback}</p>}
          </div>
          <BrandPair academyRole={copy.academyRole} agencyRole={copy.agencyRole} />
        </div>
        <div className={styles.container}>
          <div className={styles.heroBenefits}>
            <div className={styles.benefitsList}>
              <div className={styles.benefit}>
                <ShieldCheck size={34} strokeWidth={1.7} aria-hidden="true" />
                <div>
                  <p className={styles.benefitTitle}>{copy.trust[0]}</p>
                  <p className={styles.benefitText}>{copy.heroTrustDescriptions[0]}</p>
                </div>
              </div>
              <div className={styles.benefit}>
                <Layers3 size={34} strokeWidth={1.7} aria-hidden="true" />
                <div>
                  <p className={styles.benefitTitle}>{copy.trust[1]}</p>
                  <p className={styles.benefitText}>{copy.heroTrustDescriptions[1]}</p>
                </div>
              </div>
            </div>
            <a href="#agency-offer" className={styles.heroOffer}>
              <Gift size={44} strokeWidth={1.7} aria-hidden="true" className={styles.heroGift} />
              <div className={styles.heroOfferValue}>
                <span className={styles.heroOfferNumber}>15%</span>
                <span className={styles.heroOfferLabel}>{copy.discountLabel}</span>
              </div>
              <span className={styles.heroOfferText}>{copy.heroOfferText}</span>
            </a>
          </div>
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
                <p className={styles.agreementNote}><span>{copy.agreementNote[0]}</span><Handshake size={17} strokeWidth={2} aria-hidden="true" /><span>{copy.agreementNote[1]}</span></p>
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
            <p className={styles.finalEyebrow}>UNGAROV ACADEMY <Handshake size={17} strokeWidth={2} aria-hidden="true" /> BYTWISE AGENCY</p>
            <h2 id="final-agency-heading">{copy.ctaTitle}</h2>
            <p>{copy.ctaText}</p>
          </div>
          <div className={styles.finalActions}>
            <a href={home} className={styles.outlineLight}>{copy.visit}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href={contact} className={styles.primaryLight}>{copy.discuss}<ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </section>
        <p className={styles.closing}><span className={styles.closingBrands}>Ungarov Academy <Handshake size={17} strokeWidth={2} aria-hidden="true" /> Bytwise Agency</span><span>{copy.closing}</span></p>
      </div>
    </div>
  );
}
