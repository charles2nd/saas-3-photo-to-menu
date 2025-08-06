import Head from 'next/head';
import { SEOProps } from '../../lib/template-types';

interface SEOHeadProps extends SEOProps {
  businessName?: string;
  favicon?: string;
}

export function SEOHead({ 
  title, 
  description, 
  keywords, 
  ogImage, 
  canonical,
  businessName,
  favicon 
}: SEOHeadProps) {
  const fullTitle = businessName ? `${title} | ${businessName}` : title;
  
  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {canonical && <meta property="og:url" content={canonical} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      
      {/* Canonical */}
      {canonical && <link rel="canonical" href={canonical} />}
      
      {/* Favicon */}
      {favicon ? (
        <>
          <link rel="icon" href={favicon} />
          <link rel="shortcut icon" href={favicon} />
        </>
      ) : (
        <link rel="icon" href="/favicon.ico" />
      )}
      
      {/* Structured Data for Restaurant */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Restaurant",
            "name": businessName || title,
            "description": description,
            "url": canonical,
            "image": ogImage,
            "servesCuisine": "Various",
            "priceRange": "$$"
          })
        }}
      />
    </Head>
  );
}