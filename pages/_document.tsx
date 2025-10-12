import { Html, Head, Main, NextScript } from "next/document";
import Header from "@/components/global/header";

export default function Document() {
  const basePath = process.env.NODE_ENV === 'production' ? '/dIgimon-time-stranger' : '';

  return (
    <Html lang="en">
      <Head>
        <link rel="icon" type="image/png" href={`${basePath}/images/icons/Digivice.png`} />
      </Head>
      <body className="antialiased">
        <Header/>

        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
