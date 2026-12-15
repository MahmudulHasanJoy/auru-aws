import './globals.css';
export const metadata = { title: 'Auru: official documents, online', description: 'Request, approve and download public documents.' };
export const viewport = { themeColor: '#0a1018' };
export default function RootLayout({ children }) {
  return <html lang="en"><body className="flex min-h-screen flex-col antialiased">{children}</body></html>;
}
