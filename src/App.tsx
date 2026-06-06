import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import ScrollToTop from './utils/ScrollToTop';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AboutPage from './pages/AboutPage';
import Dashboard from './pages/Dashboard';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import MachineDetailPage from './pages/MachineDetailPage';
import MaintenancePriorityPage from './pages/MaintenancePriorityPage';
import MaintenanceTicketsPage from './pages/MaintenanceTicketsPage';
import SimulationPage from './pages/SimulationPage';
import ChatbotPage from './pages/ChatbotPage';
import NotFoundPage from './pages/NotFoundPage';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

const queryClient = new QueryClient();

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset className="flex-1">
          <header className="flex md:hidden sticky top-0 z-10 h-14 items-center gap-2 border-b bg-background/95 backdrop-blur px-4 supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger />
            <span className="text-lg font-bold bg-gradient-to-r from-purple-500 to-purple-700 bg-clip-text text-transparent">SENTINEL</span>
          </header>

          <main className="flex-1">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/machines"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DigitalTwinPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/machines/:productId"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <MachineDetailPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance-priority"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ErrorBoundary>
                      <MaintenancePriorityPage />
                    </ErrorBoundary>
                  </AppLayout>
                </ProtectedRoute>
              }
            />


            <Route
              path="/simulation"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ErrorBoundary>
                      <SimulationPage />
                    </ErrorBoundary>
                  </AppLayout>
                </ProtectedRoute>
              }
            />


            <Route
              path="/ai-chatbot"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ChatbotPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/maintenance-tickets"
              element={
                <AppLayout>
                  <ErrorBoundary>
                    <MaintenanceTicketsPage />
                  </ErrorBoundary>
                </AppLayout>
              }
            />
            <Route path="*" element={<NotFoundPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;