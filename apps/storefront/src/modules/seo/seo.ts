import { NextSeo, NextSeoProps, ProductJsonLd, BreadcrumbJsonLd } from 'next-seo';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dhventures.com';
const SITE_NAME = 'DH Ventures';
const SITE_TITLE = 'DH Ventures - Premium Tech & Electronics';
const SITE_DESCRIPTION = 'Ghana\'s leading tech marketplace for smartphones, laptops, accessories, and electronics. Authentic products, competitive prices, fast delivery.';

export const defaultSEO: NextSeoProps = {
  titleTemplate: `%s | ${SITE_NAME}`,
  defaultTitle: SITE_TITLE,
  description: SITE_DESCRIPTION,
  canonical: SITE_URL,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    site_name: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: SITE_NAME,
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    handle: '@dhventures',
    site: '@dhventures',
    cardType: 'summary_large_image',
  },
  additionalMetaTags: [
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1, maximum-scale=5',
    },
    {
      name: 'theme-color',
      content: '#0ea5e9',
    },
    {
      name: 'apple-mobile-web-app-capable',
      content: 'yes',
    },
    {
      name: 'apple-mobile-web-app-status-bar-style',
      content: 'black-translucent',
    },
    {
      name: 'format-detection',
      content: 'telephone=no',
    },
    {
      name: 'keywords',
      content: 'Ghana tech, smartphones, laptops, electronics, DH Ventures, Accra shopping, online store',
    },
  ],
  additionalLinkTags: [
    {
      rel: 'icon',
      href: '/favicon.ico',
    },
    {
      rel: 'apple-touch-icon',
      href: '/apple-touch-icon.png',
      sizes: '180x180',
    },
    {
      rel: 'manifest',
      href: '/manifest.json',
    },
  ],
};

interface ProductSEOProps {
  name: string;
  description: string;
  price: number;
  currency?: string;
  images: string[];
  sku?: string;
  brand?: string;
  category?: string;
  inStock?: boolean;
  url: string;
}

export function getProductSEO(product: ProductSEOProps): NextSeoProps {
  return {
    title: product.name,
    description: product.description.substring(0, 160),
    canonical: product.url,
    openGraph: {
      type: 'product',
      url: product.url,
      title: product.name,
      description: product.description,
      images: product.images.map((img) => ({
        url: img,
        width: 800,
        height: 800,
        alt: product.name,
      })),
      product: {
        price: {
          amount: product.price.toString(),
          currency: product.currency || 'GHS',
        },
        availability: product.inStock ? 'in stock' : 'out of stock',
        condition: 'new',
      },
    },
  };
}

export function getProductStructuredData(product: ProductSEOProps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'DH Ventures',
    },
    offers: {
      '@type': 'Offer',
      url: product.url,
      priceCurrency: product.currency || 'GHS',
      price: product.price,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.5',
      reviewCount: '89',
    },
  };
}

export function getOrganizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/DH Logo.png`,
    description: SITE_DESCRIPTION,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+233-XX-XXX-XXXX',
      contactType: 'customer service',
      areaServed: 'GH',
      availableLanguage: ['en'],
    },
    sameAs: [
      'https://facebook.com/dhventures',
      'https://twitter.com/dhventures',
      'https://instagram.com/dhventures',
    ],
  };
}

export function getWebsiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/products?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
