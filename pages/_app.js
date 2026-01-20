// pages/_app.js - UPDATED VERSION
import { SessionProvider } from 'next-auth/react';
import '../src/styles/globals.css';

export default function App({ 
  Component, 
  pageProps: { session, ...pageProps } 
}) {
  return (
    <SessionProvider 
      session={session}
      refetchInterval={5 * 60} // Refresh session setiap 5 menit
      refetchOnWindowFocus={true}
    >
      <Component {...pageProps} />
    </SessionProvider>
  );
}