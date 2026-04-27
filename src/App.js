import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import InvoiceList from './components/InvoiceList';
import InvoiceDetail from './components/InvoiceDetail';
import InvoiceForm from './components/InvoiceForm';
import DeleteModal from './components/DeleteModal';
import './index.css';

function AppShell() {
  const { view } = useApp();
  return (
    <div className="min-h-screen bg-[#F8F8FB] dark:bg-[#141625] transition-colors duration-300">
      <Sidebar />
      <main
        className="
          pt-[72px] md:pt-[80px] lg:pt-0
          lg:pl-[103px]
        "
      >
        <div className="max-w-[780px] mx-auto px-6 py-8 md:py-12 lg:py-[72px] flex flex-col min-h-screen">
          {view === 'list'   && <InvoiceList />}
          {view === 'detail' && <InvoiceDetail />}
        </div>
      </main>
      <InvoiceForm />
      <DeleteModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
