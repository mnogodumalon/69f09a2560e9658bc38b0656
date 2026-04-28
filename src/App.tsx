import '@/lib/sentry';
import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ErrorBusProvider } from '@/components/ErrorBus';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import { WorkflowPlaceholders } from '@/components/WorkflowPlaceholders';
import AdminPage from '@/pages/AdminPage';
import KundenverwaltungPage from '@/pages/KundenverwaltungPage';
import ArtikelverwaltungPage from '@/pages/ArtikelverwaltungPage';
import AngebotserstellungPage from '@/pages/AngebotserstellungPage';
import PublicFormKundenverwaltung from '@/pages/public/PublicForm_Kundenverwaltung';
import PublicFormArtikelverwaltung from '@/pages/public/PublicForm_Artikelverwaltung';
import PublicFormAngebotserstellung from '@/pages/public/PublicForm_Angebotserstellung';
// <public:imports>
// </public:imports>
// <custom:imports>
// </custom:imports>

export default function App() {
  return (
    <ErrorBoundary>
      <ErrorBusProvider>
        <HashRouter>
          <ActionsProvider>
            <Routes>
              <Route path="public/69f09a00e930edd3c981184d" element={<PublicFormKundenverwaltung />} />
              <Route path="public/69f09a07d2e18772dfc533b7" element={<PublicFormArtikelverwaltung />} />
              <Route path="public/69f09a08fa9bc9e998ec086a" element={<PublicFormAngebotserstellung />} />
              {/* <public:routes> */}
              {/* </public:routes> */}
              <Route element={<Layout />}>
                <Route index element={<><div className="mb-8"><WorkflowPlaceholders /></div><DashboardOverview /></>} />
                <Route path="kundenverwaltung" element={<KundenverwaltungPage />} />
                <Route path="artikelverwaltung" element={<ArtikelverwaltungPage />} />
                <Route path="angebotserstellung" element={<AngebotserstellungPage />} />
                <Route path="admin" element={<AdminPage />} />
                {/* <custom:routes> */}
                {/* </custom:routes> */}
              </Route>
            </Routes>
          </ActionsProvider>
        </HashRouter>
      </ErrorBusProvider>
    </ErrorBoundary>
  );
}
