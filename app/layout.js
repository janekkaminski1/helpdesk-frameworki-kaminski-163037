import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { IBM_Plex_Sans } from 'next/font/google';
import AppNavbar from '@/components/AppNavbar';
import { ToastProvider } from '@/components/ToastProvider';

// Krój IBM Plex Sans – techniczny, czytelny, z pełnym zestawem polskich znaków
const plex = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata = {
  title: { default: 'Helpdesk IT', template: '%s | Helpdesk IT' },
  description: 'System zgłoszeń serwisowych działu IT',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl" className={plex.variable}>
      <body className="d-flex flex-column min-vh-100">
        <ToastProvider>
          <AppNavbar />
          <main className="container flex-grow-1 py-4 py-md-5">{children}</main>
          <footer className="border-top py-3 small text-body-secondary">
            <div className="container">Helpdesk IT – projekt zaliczeniowy, Frameworki programowania</div>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
