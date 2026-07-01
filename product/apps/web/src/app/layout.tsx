import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'AutoResearch AI — Multi-Agent Research Reports',
  description:
    'Generate comprehensive, citation-backed research reports in minutes. AutoResearch AI deploys five specialized AI agents to plan, search, vet sources, write, and cite — automatically.',
  keywords: 'AI research, research assistant, report generator, citations, AI agents, literature review',
  openGraph: {
    title: 'AutoResearch AI — Research reports that write themselves',
    description: 'Five AI agents search the web, vet sources, and write a cited report in minutes.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#0e1425',
                color: '#e8ecff',
                border: '1px solid rgba(107,142,255,0.2)',
                borderRadius: '12px',
                fontFamily: 'Inter, sans-serif',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
