import React, { useEffect } from 'react';
import { RouterProvider, useRouter } from './router.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { AuthModal } from './components/AuthModal.tsx';

// Views
import { HomeView } from './views/HomeView.tsx';
import { QuizView } from './views/QuizView.tsx';
import { ResultsView } from './views/ResultsView.tsx';
import { LaptopDetailView } from './views/LaptopDetailView.tsx';
import { CompareView } from './views/CompareView.tsx';
import { HowItWorksView } from './views/HowItWorksView.tsx';
import { AboutView } from './views/AboutView.tsx';
import { AffiliateDisclosureView } from './views/AffiliateDisclosureView.tsx';
import { PrivacyView } from './views/PrivacyView.tsx';
import { TermsView } from './views/TermsView.tsx';
import { ContactView } from './views/ContactView.tsx';
import { GuideView, GuidesHubView } from './views/GuideViews.tsx';
import { AccountView } from './views/AccountView.tsx';
import { AdvisorView } from './views/AdvisorView.tsx';
import { WillItRunView } from './views/WillItRunView.tsx';
import { DealsView } from './views/DealsView.tsx';
import { MonetizationView } from './views/MonetizationView.tsx';
import { NotFoundView } from './views/NotFoundView.tsx';
import { FloatingChatDrawer } from './components/FloatingChatDrawer.tsx';

function AppContent() {
  const { path } = useRouter();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [path]);

  // Route matching logic
  const renderRoute = () => {
    // Normal exact matches
    if (path === '/' || path === '') return <HomeView />;
    if (path === '/quiz') return <QuizView />;
    if (path === '/results') return <ResultsView />;
    if (path === '/compare') return <CompareView />;
    if (path === '/how-it-works' || path === '/methodology') return <HowItWorksView />;
    if (path === '/about' || path === '/our-brand' || path === '/brand') return <AboutView />;
    if (path === '/affiliate-disclosure') return <AffiliateDisclosureView />;
    if (path === '/privacy') return <PrivacyView />;
    if (path === '/terms') return <TermsView />;
    if (path === '/contact') return <ContactView />;
    if (path === '/account') return <AccountView />;
    if (path === '/advisor' || path === '/chat') return <AdvisorView />;
    if (path === '/will-it-run' || path === '/compatibility' || path === '/software-compatibility') return <WillItRunView />;
    if (path === '/deals' || path === '/deal-radar' || path === '/discounts' || path === '/offers') return <DealsView />;
    if (path === '/monetization' || path === '/admin/monetization' || path === '/revenue') return <MonetizationView />;
    if (path === '/guides') return <GuidesHubView />;

    // Programmatic buying guides
    if (path === '/best-laptops-for-engineering-students' || path === '/guides/engineering') {
      return <GuideView guideKey="engineering" />;
    }
    if (path === '/best-laptops-for-coding' || path === '/guides/coding') {
      return <GuideView guideKey="coding" />;
    }
    if (path === '/best-laptops-under-50000' || path === '/guides/under-50000') {
      return <GuideView guideKey="under-50000" />;
    }
    if (path === '/best-laptops-under-70000' || path === '/guides/under-70000') {
      return <GuideView guideKey="under-70000" />;
    }
    if (path === '/best-laptops-under-100000' || path === '/guides/under-100000') {
      return <GuideView guideKey="under-100000" />;
    }

    // Dynamic laptop slug: /laptops/:slug
    if (path.startsWith('/laptops/')) {
      const slug = path.replace('/laptops/', '').split('/')[0];
      if (slug) {
        return <LaptopDetailView slug={slug} />;
      }
    }

    // 404 Route
    return <NotFoundView />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 font-sans text-stone-900 antialiased selection:bg-stone-200">
      <Header />
      <main className="flex-1">
        {renderRoute()}
      </main>
      <Footer />
      <AuthModal />
      <FloatingChatDrawer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </RouterProvider>
  );
}
