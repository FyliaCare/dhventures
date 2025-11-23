import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Head from 'next/head';
import { useState } from 'react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <>
      <Head>
        <title>Contact Us - DH Ventures | Get In Touch</title>
        <meta 
          name="description" 
          content="Contact DH Ventures for tech inquiries, support, or visit our store. Call 0552 380 808, WhatsApp 0506 880 808, or 0548 956 882." 
        />
      </Head>

      <div className="ml-80">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-slate-900 to-cyan-900 text-white py-20">
          <div className="container-custom text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Get In Touch</h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Have questions about our products or services? We're here to help!
            </p>
          </div>
        </section>

        {/* Contact Information Cards */}
        <section className="py-16 bg-white">
          <div className="container-custom">
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {/* Phone */}
              <div className="bg-gradient-to-br from-slate-50 to-cyan-50 rounded-2xl p-8 text-center hover:shadow-xl transition-all">
                <div className="text-6xl mb-4">📞</div>
                <h3 className="text-xl font-bold mb-3">Call Us</h3>
                <div className="space-y-2">
                  <a href="tel:0552380808" className="block text-slate-900 hover:text-cyan-700 font-semibold">
                    0552 380 808
                  </a>
                  <a href="tel:0548956882" className="block text-slate-900 hover:text-cyan-700 font-semibold">
                    0548 956 882
                  </a>
                </div>
                <p className="text-sm text-gray-600 mt-3">Mon-Sat: 9AM-7PM</p>
              </div>

              {/* WhatsApp */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 text-center hover:shadow-xl transition-all">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-xl font-bold mb-3">WhatsApp</h3>
                <a href="https://wa.me/233506880808" className="block text-green-700 hover:text-green-900 font-semibold text-lg">
                  0506 880 808
                </a>
                <p className="text-sm text-gray-600 mt-3">Chat with us anytime</p>
                <a 
                  href="https://wa.me/233506880808" 
                  className="inline-block mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Start Chat
                </a>
              </div>

              {/* Visit Store */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 text-center hover:shadow-xl transition-all">
                <div className="text-6xl mb-4">🏪</div>
                <h3 className="text-xl font-bold mb-3">Visit Our Store</h3>
                <p className="text-gray-700 font-medium mb-3">
                  DH Ventures Store Location
                </p>
                <p className="text-sm text-gray-600">
                  Mon-Sat: 9:00 AM - 7:00 PM<br />
                  Sunday: 10:00 AM - 5:00 PM
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid md:grid-cols-4 gap-6 mb-16">
              <a href="tel:0552380808" className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-3xl">📞</span>
                <div>
                  <div className="font-semibold text-sm">Sales Inquiry</div>
                  <div className="text-xs text-gray-600">Call now</div>
                </div>
              </a>

              <a href="https://wa.me/233506880808" className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-3xl">💬</span>
                <div>
                  <div className="font-semibold text-sm">Quick Chat</div>
                  <div className="text-xs text-gray-600">WhatsApp us</div>
                </div>
              </a>

              <a href="tel:0548956882" className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-3xl">🛠️</span>
                <div>
                  <div className="font-semibold text-sm">Tech Support</div>
                  <div className="text-xs text-gray-600">Get help</div>
                </div>
              </a>

              <a href="#contact-form" className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="text-3xl">✉️</span>
                <div>
                  <div className="font-semibold text-sm">Send Message</div>
                  <div className="text-xs text-gray-600">Contact form</div>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section id="contact-form" className="py-16 bg-gray-50">
          <div className="container-custom max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Send Us a Message</h2>
              <p className="text-gray-600">Fill out the form below and we'll get back to you shortly</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    placeholder="0XX XXX XXXX"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-2">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  >
                    <option value="">Select a subject</option>
                    <option value="product-inquiry">Product Inquiry</option>
                    <option value="tech-support">Technical Support</option>
                    <option value="warranty">Warranty Issue</option>
                    <option value="trade-in">Trade-In Inquiry</option>
                    <option value="general">General Question</option>
                    <option value="feedback">Feedback</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent resize-none"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-slate-900 to-cyan-900 text-white py-4 rounded-lg font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all text-lg"
              >
                Send Message
              </button>

              <p className="text-sm text-gray-500 text-center mt-4">
                We typically respond within 24 hours
              </p>
            </form>
          </div>
        </section>

        {/* Map/Location Section */}
        <section className="py-16 bg-white">
          <div className="container-custom">
            <div className="bg-gradient-to-br from-slate-900 to-cyan-900 rounded-2xl p-12 text-white text-center">
              <h2 className="text-3xl font-bold mb-4">Find Us</h2>
              <p className="text-xl mb-6">Visit our store for a hands-on experience</p>
              <div className="flex flex-wrap gap-4 justify-center">
                <a 
                  href="https://wa.me/233506880808" 
                  className="bg-white text-slate-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  Get Directions via WhatsApp
                </a>
                <a 
                  href="tel:0552380808" 
                  className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-slate-900 transition-colors"
                >
                  Call for Location
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Quick Links */}
        <section className="py-16 bg-gray-50">
          <div className="container-custom text-center">
            <h2 className="text-3xl font-bold mb-4">Need Quick Answers?</h2>
            <p className="text-gray-600 mb-8">Check out our frequently asked questions</p>
            <a 
              href="/#faq" 
              className="inline-block bg-slate-900 text-white px-8 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
            >
              View FAQ
            </a>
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
