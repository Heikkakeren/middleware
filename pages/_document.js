import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.ico" />
        {/* TITLE DIHAPUS DARI SINI */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}