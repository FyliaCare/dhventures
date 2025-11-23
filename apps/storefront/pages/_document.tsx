import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="description" content="DH Ventures - Premier tech store for phones, laptops, gadgets and accessories" />
        <meta name="keywords" content="phones, laptops, gadgets, accessories, tech store, mobile phones, computers, electronics, DH Ventures" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
