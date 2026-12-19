import { Helmet } from "react-helmet-async";

const SITE_URL = "https://mycarboy.in";
const BRAND = "Mycarboy";
const DEFAULT_OG_IMAGE = `${SITE_URL}/MCboy%20Logo.png`;
const DEFAULT_DESCRIPTION =
  "Mycarboy offers Pre-Delivery Inspection (PDI), Used Car Inspection (UCI), used-car evaluation, and vehicle service history checks across Coimbatore and Chennai.";

export default function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords,
  path = "",
  ogImage = DEFAULT_OG_IMAGE,
}) {
  const fullTitle = title ? `${title}` : `${BRAND} — Car Inspection Services in Coimbatore & Chennai`;
  const canonical = `${SITE_URL}${path}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={BRAND} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}
