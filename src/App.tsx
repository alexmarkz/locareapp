import { useState } from 'react';
import { useApp } from './context/AppContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PropertiesPage from './pages/PropertiesPage';
import LeasesPage from './pages/LeasesPage';
import BillsPage from './pages/BillsPage';
import ChatPage from './pages/ChatPage';
import RatingsPage from './pages/RatingsPage';
import InspectionsPage from './pages/InspectionsPage';
import RepairsPage from './pages/RepairsPage';
import UsersPage from './pages/UsersPage';

export default function App() {
  const { currentUser } = useApp();
  const [page, setPage] = useState('dashboard');

  if (!currentUser) return <LoginPage />;

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <DashboardPage setPage={setPage} />;
      case 'properties': return <PropertiesPage />;
      case 'leases': return <LeasesPage />;
      case 'bills': return <BillsPage />;
      case 'chat': return <ChatPage />;
      case 'ratings': return <RatingsPage />;
      case 'inspections': return <InspectionsPage />;
      case 'repairs': return <RepairsPage />;
      case 'users': return <UsersPage />;
      default: return <DashboardPage setPage={setPage} />;
    }
  };

  return (
    <Layout page={page} setPage={setPage}>
      {renderPage()}
    </Layout>
  );
}
