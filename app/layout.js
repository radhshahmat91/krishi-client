import './globals.css';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from '@/components/LanguageProvider';

export const metadata = {
  title: 'KrishiHaat — Farm-to-Home Harvest Pre-Order',
  description:
    'Pre-order this season\u2019s harvest straight from verified Bangladeshi farmer groups. Fair prices, traceable produce, secure online payment.',
};

const themeScript = `(function(){try{var t=localStorage.getItem('krishihaat-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* suppressHydrationWarning: browser extensions (e.g. Bitdefender's
          bis_* attributes) inject attributes into <body> before React loads. */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <LanguageProvider>{children}</LanguageProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            style: { borderRadius: '14px', background: '#1b4332', color: '#fff', fontWeight: 600 },
            success: { iconTheme: { primary: '#f4a259', secondary: '#1b4332' } },
          }}
        />
      </body>
    </html>
  );
}
