import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { TermsContent } from '@/components/xcheese/TermsContent';

export default function Terms() {
  return <div className="min-h-screen bg-background">
    <Header />
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-24 space-y-8">
      <Link to="/" className="text-sm text-primary">← Back to xCHEESE</Link>
      <h1 className="text-2xl font-bold text-cheese-gradient">xCHEESE Terms of Use &amp; Risk Disclaimer</h1>
      <TermsContent />
    </main>
  </div>;
}