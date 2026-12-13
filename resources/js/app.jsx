import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import PublicLayout from './components/PublicLayout';
import AnalyticsTracker from './components/AnalyticsTracker';
import SeoHead from './components/SeoHead';
import AdminDashboard from './pages/Admin/AdminDashboard';
import DynamicContent from './pages/Admin/DynamicContent';
import EntryEditor from './pages/Admin/EntryEditor';
import EntryList from './pages/Admin/EntryList';
import LeadList from './pages/Admin/LeadList';
import SchemaBuilder from './pages/Admin/SchemaBuilder';
import Login from './pages/Admin/Login';
import LeadDetail from './pages/Admin/LeadDetail';
import RedirectManager from './pages/Admin/RedirectManager';
import SecuritySettings from './pages/Admin/SecuritySettings';
import StaticContent from './pages/Admin/StaticContent';
import Home from './pages/Home';
import Contact from './pages/Contact';
import About from './pages/About';
import LegalPage from './pages/LegalPage';
import ServicesTemplates from './Theme/Templates/servicestemplates';
import ServiceTemplate from './Theme/Templates/ServiceTemplate';
import SolutionTemplate from './Theme/Templates/SolutionTemplate';
import WhitePaperTemplates from './Theme/Templates/whitepapertemplates';
import WhitePaperTemplate from './Theme/Templates/WhitePaperTemplate';
import TaskTemplates from './Theme/Templates/tasktemplates';
import TaskTemplate from './Theme/Templates/TaskTemplate';
import ProductsTemplates from './Theme/Templates/productstemplates';
import ProductTemplate from './Theme/Templates/ProductTemplate';
import DefaultTemplates from './Theme/Templates/DefaultTemplates';
import DefaultTemplate from './Theme/Templates/DefaultTemplate';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <Routes>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="work" element={<WhitePaperTemplates />} />
            <Route path="work/:slug" element={<WhitePaperTemplate />} />
            <Route path="services" element={<ServicesTemplates />} />
            <Route path="tasks" element={<TaskTemplates />} />
            <Route path="services/tasks/:slug" element={<TaskTemplate />} />
            <Route path="services/solutions/:slug" element={<SolutionTemplate />} />
            <Route path="services/:slug" element={<ServiceTemplate />} />
            <Route path="products" element={<ProductsTemplates />} />
            <Route path="products/:slug" element={<ProductTemplate />} />
            <Route path="contact" element={<Contact />} />
            <Route path="about" element={<About />} />
            <Route path="privacy-policy" element={<LegalPage optionKey="privacy_page" />} />
            <Route path="terms" element={<LegalPage optionKey="terms_page" />} />

            {/* TODO: verifiy intention :  Un-Comment and replace schemaSlug to view all fields of new scheme DEV
            <Route path=":schemaSlug" element={<DefaultTemplates />} />
            <Route path=":schemaSlug/:slug" element={<DefaultTemplate />} /> */}
            <Route
              path="*"
              element={
                <>
                  <SeoHead title="404 Not Found" canonical={null} robots="noindex, nofollow" />
                  <div className="text-center py-20 font-mono text-slate-500">
                    404 // ROUTE_NOT_FOUND
                  </div>
                </>
              }
            />
          </Route>

          <Route path="/admin/login" element={<Login />} />

          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="schemas" element={<SchemaBuilder />} />
              <Route path="entries/:schemaSlug" element={<EntryList />} />
              <Route path="entries/:schemaSlug/new" element={<EntryEditor />} />
              <Route path="entries/:schemaSlug/:id" element={<EntryEditor />} />
              <Route path="leads" element={<LeadList />} />
              <Route path="leads/:id" element={<LeadDetail />} />
              <Route path="dynamic-content" element={<DynamicContent />} />
              <Route path="static-content" element={<StaticContent />} />
              <Route path="redirects" element={<RedirectManager />} />
              <Route path="security" element={<SecuritySettings />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}