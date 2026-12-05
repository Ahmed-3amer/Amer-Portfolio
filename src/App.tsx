import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PageTransition } from '@/components/PageTransition';
import { StudioShell } from '@/components/StudioShell';
import { HomePage } from '@/pages/HomePage';
import {
  AboutPage,
  ContactPage,
  ProjectDetailPage,
  WorkPage,
} from '@/routeLoaders';

export default function App() {
  return (
    <StudioShell>
      <PageTransition>
        {(displayLocation) => (
          <Suspense fallback={null}>
            <Routes location={displayLocation}>
              <Route path="/" element={<HomePage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/work/:slug" element={<ProjectDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        )}
      </PageTransition>
    </StudioShell>
  );
}
