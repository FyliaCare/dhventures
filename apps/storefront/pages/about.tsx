import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Head from 'next/head';
import Link from 'next/link';

export default function About() {
  return (
    <>
      <Head>
        <title>About Us - DH Ventures | Premium Tech Store</title>
        <meta 
          name="description" 
          content="Learn about DH Ventures, your trusted tech partner for phones, laptops, gadgets and accessories. Quality products, expert service." 
        />
      </Head>

      <div className="ml-80">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-slate-900 to-cyan-900 text-white py-20">
          <div className="container-custom text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">About DH Ventures</h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Your trusted technology partner, delivering premium phones, laptops, gadgets, and accessories with expert service and genuine products.
            </p>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-20 bg-white">
          <div className="container-custom">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6">Our Story</h2>
                <div className="space-y-4 text-gray-600 leading-relaxed">
                  <p>
                    DH Ventures was founded with a vision to make premium technology accessible to everyone. 
                    We started as a small tech store and have grown into one of the most trusted names in 
                    phones, laptops, and gadgets.
                  </p>
                  <p>
                    Our commitment to quality, authenticity, and customer satisfaction has earned us thousands 
                    of loyal customers. We believe that technology should empower people, and we're here to 
                    help you find the perfect device for your needs.
                  </p>
                  <p>
                    Today, DH Ventures stands as a beacon of trust in the tech retail space, offering genuine 
                    products, expert consultation, and after-sales support that goes beyond expectations.
                  </p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-12 text-center">
                <div className="text-8xl mb-4">🏪</div>
                <h3 className="text-2xl font-bold mb-2">Visit Our Store</h3>
                <p className="text-gray-600">Experience tech excellence in person</p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-20 bg-gray-50">
          <div className="container-custom">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Our Core Values</h2>
              <p className="text-gray-600 text-lg">What drives us every day</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all">
                <div className="text-6xl mb-4">✓</div>
                <h3 className="text-2xl font-bold mb-3">Authenticity</h3>
                <p className="text-gray-600">
                  100% genuine products with official warranties. We never compromise on quality.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all">
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-2xl font-bold mb-3">Expertise</h3>
                <p className="text-gray-600">
                  Professional consultation to help you make informed decisions about your tech purchases.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-2xl font-bold mb-3">Customer First</h3>
                <p className="text-gray-600">
                  24/7 support and after-sales service. Your satisfaction is our priority.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-slate-900 text-white">
          <div className="container-custom">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-5xl font-bold text-cyan-400 mb-2">3,000+</div>
                <div className="text-gray-300">Happy Customers</div>
              </div>
              <div>
                <div className="text-5xl font-bold text-cyan-400 mb-2">10,000+</div>
                <div className="text-gray-300">Devices Sold</div>
              </div>
              <div>
                <div className="text-5xl font-bold text-cyan-400 mb-2">500+</div>
                <div className="text-gray-300">Products Range</div>
              </div>
              <div>
                <div className="text-5xl font-bold text-cyan-400 mb-2">98%</div>
                <div className="text-gray-300">Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-20 bg-white">
          <div className="container-custom">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Why Choose DH Ventures?</h2>
              <p className="text-gray-600 text-lg">Experience the DH Ventures difference</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: '🛡️', title: 'Official Warranty', desc: 'All products come with manufacturer warranty' },
                { icon: '💳', title: 'Flexible Payment', desc: 'Multiple payment options for your convenience' },
                { icon: '🔧', title: 'Repair Services', desc: 'Professional repair and maintenance services' },
                { icon: '🎓', title: 'Expert Guidance', desc: 'Get professional advice from our tech experts' },
                { icon: '📦', title: 'Fast Delivery', desc: 'Quick and secure delivery to your location' },
                { icon: '🔄', title: 'Trade-In Program', desc: 'Get value for your old devices' },
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-4 p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="text-4xl">{item.icon}</div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-cyan-900 to-slate-900 text-white">
          <div className="container-custom text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Experience the Best?</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Visit our store or contact us today to find your perfect tech companion
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/products" className="bg-white text-slate-900 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transform hover:scale-105 transition-all">
                Shop Now
              </Link>
              <Link href="/contact" className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-slate-900 transform hover:scale-105 transition-all">
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? 'en', ['common'])),
    },
  };
};
