import { Suspense, lazy } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";

// Routes are code-split so the first paint only ships what the landing page
// needs. Every other page streams in on demand, keeping the initial bundle lean.
const Index = lazy(() => import("./pages/Index"));
const ValueMyCar = lazy(() => import("./pages/ValueMyCar"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Auth = lazy(() => import("./pages/Auth"));
const CarListing = lazy(() => import("./pages/CarListing"));
const AddListing = lazy(() => import("./pages/AddListing"));
const Admin = lazy(() => import("./pages/Admin"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ThreadsPage = lazy(() => import("./pages/ThreadsPage"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const SnapAI = lazy(() => import("./pages/SnapAI"));
const SavedCars = lazy(() => import("./pages/SavedCars"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Account = lazy(() => import("./pages/Account"));

// Sensible caching defaults: keep fetched data fresh for a minute and avoid
// refetch storms on tab focus / remount, cutting redundant network round-trips.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div
      className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent border-blue-500"
      role="status"
      aria-label="Loading"
    />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NotificationsProvider>
        <TooltipProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/value-my-car" element={<ValueMyCar />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/listing/:id" element={<CarListing />} />
                <Route path="/add-listing" element={<AddListing />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/threads/:id" element={<ThreadsPage />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/snap-ai" element={<SnapAI />} />
                <Route path="/saved" element={<SavedCars />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/contact-us" element={<ContactUs />} />
                <Route path="/account" element={<Account />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </NotificationsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
