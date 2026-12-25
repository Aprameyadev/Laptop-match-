import React, { useEffect, lazy, Suspense } from 'react';
import { RouterProvider, useRouter } from './router.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HomeView } from './views/HomeView.tsx';

// Code-split routes and secondary UI
const QuizView = lazy(() => import('./views/QuizView.tsx').then(m => ({ default: m.QuizView })));
const ResultsView = lazy(() => import('./views/ResultsView.tsx').then(m => ({ default: m.ResultsView })));
const LaptopDetailView = lazy(() => import('./views/LaptopDetailView.tsx').then(m => ({ default: m.LaptopDetailView })));
const CompareView = lazy(() => import('./views/CompareView.tsx').then(m => ({ default: m.CompareView })));
const HowItWorksView = lazy(() => import('./views/HowItWorksView.tsx').then(m => ({ default: m.HowItWorksView })));
const AboutView = lazy(() => import('./views/AboutView.tsx').then(m => ({ default: m.AboutView })));
const AffiliateDisclosureView = lazy(() => import('./views/AffiliateDisclosureView.tsx').then(m => ({ default: m.AffiliateDisclosureView })));
const PrivacyView = lazy(() => import('./views/PrivacyView.tsx').then(m => ({ default: m.PrivacyView })));
const TermsView = lazy(() => import('./views/TermsView.tsx').then(m => ({ default: m.TermsView })));
const ContactView = lazy(() => import('./views/ContactView.tsx').then(m => ({ default: m.ContactView })));
const GuideView = lazy(() => import('./views/GuideViews.tsx').then(m => ({ default: m.GuideView })));
const GuidesHubView = lazy(() => import('./views/GuideViews.tsx').then(m => ({ default: m.GuidesHubView })));
const AccountView = lazy(() => import('./views/AccountView.tsx').then(m => ({ default: m.AccountView })));
const AdvisorView = lazy(() => import('./views/AdvisorView.tsx').then(m => ({ default: m.AdvisorView })));
const WillItRunView = lazy(() => import('./views/WillItRunView.tsx').then(m => ({ default: m.WillItRunView })));
const DealsView = lazy(() => import('./views/DealsView.tsx').then(m => ({ default: m.DealsView })));
const MonetizationView = lazy(() => import('./views/MonetizationView.tsx').then(m => ({ default: m.MonetizationView })));
const NotFoundView = lazy(() => import('./views/NotFoundView.tsx').then(m => ({ default: m.NotFoundView })));
const FloatingChatDrawer = lazy(() => import('./components/FloatingChatDrawer.tsx').then(m => ({ default: m.FloatingChatDrawer })));

function RouteFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-8" role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 text-sm font-medium text-stone-500">
        <span className="w-4 h-4 rounded-full border-2 border-stone-300 border-t-stone-900 animate-spin" />
        <span>Loading page...</span>
      </div>
    </div>
  );
}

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
        <Suspense fallback={<RouteFallback />}>
          {renderRoute()}
        </Suspense>
      </main>
      <Footer />
      <AuthModal />
      <Suspense fallback={null}>
        <FloatingChatDrawer />
      </Suspense>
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
