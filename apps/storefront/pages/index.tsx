import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Head from 'next/head';
import Hero from '@/components/home/Hero';
import TrustBadges from '@/components/home/TrustBadges';
import CategorySidebar from '@/components/layout/CategorySidebar';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import HowItWorks from '@/components/home/HowItWorks';
import Promotions from '@/components/home/Promotions';
import BrandPartners from '@/components/home/BrandPartners';
import Testimonials from '@/components/home/Testimonials';
import FAQ from '@/components/home/FAQ';
import Newsletter from '@/components/home/Newsletter';

export default function Home() {
  const { t } = useTranslation('common');

  return (
    <>
      <Head>
        <title>DH Ventures - Your Premier Tech Store for Phones, Laptops & Gadgets</title>
        <meta 
          name="description" 
          content="Shop the latest smartphones, laptops, gadgets and accessories at DH Ventures. Quality tech products, competitive prices, and expert service. Call 0552 380 808 or WhatsApp 0506 880 808." 
        />
        <meta name="keywords" content="phones, laptops, gadgets, accessories, tech store, mobile phones, computers, DH Ventures, phone accessories, electronics" />
        <meta property="og:title" content="DH Ventures - Premium Tech & Gadgets Store" />
        <meta property="og:description" content="Your trusted source for phones, laptops, and tech accessories" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      {/* Category Sidebar */}
      <CategorySidebar />

      {/* Main content area with fixed left margin - NO w-full to prevent overflow */}
      <div className="ml-80">
        <Hero />
        <TrustBadges />
        <FeaturedProducts />
        <HowItWorks />
        <Promotions />
        <BrandPartners />
        <Testimonials />
        <FAQ />
        <Newsletter />
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common', 'home'])),
    },
  };
};
