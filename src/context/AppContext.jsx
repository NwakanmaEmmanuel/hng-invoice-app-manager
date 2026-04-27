import React, { createContext, useContext, useState, useEffect } from 'react';
import seedData from '../data/invoices';

const AppContext = createContext();

export function AppProvider({ children }) {
  // Theme
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  // Invoices
  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem('invoices');
      return saved ? JSON.parse(saved) : seedData;
    } catch {
      return seedData;
    }
  });

  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices));
  }, [invoices]);

  // Filter
  const [filter, setFilter] = useState('all');

  // Navigation: 'list' | 'detail'
  const [view, setView] = useState('list');
  const [selectedId, setSelectedId] = useState(null);

  // Form drawer: null | 'create' | 'edit'
  const [formMode, setFormMode] = useState(null);

  // Delete modal
  const [deleteId, setDeleteId] = useState(null);

  const openDetail = (id) => { setSelectedId(id); setView('detail'); };
  const goBack = () => { setView('list'); setSelectedId(null); setFormMode(null); };

  const addInvoice = (invoice) => setInvoices(prev => [invoice, ...prev]);

  const updateInvoice = (id, updated) =>
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, ...updated } : inv));

  const deleteInvoice = (id) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    setDeleteId(null);
    goBack();
  };

  const markAsPaid = (id) => updateInvoice(id, { status: 'paid' });

  const selectedInvoice = invoices.find(i => i.id === selectedId) || null;

  const filteredInvoices = filter === 'all'
    ? invoices
    : invoices.filter(i => i.status === filter);

  return (
    <AppContext.Provider value={{
      dark, setDark,
      invoices, filteredInvoices,
      filter, setFilter,
      view, selectedId, selectedInvoice,
      formMode, setFormMode,
      deleteId, setDeleteId,
      openDetail, goBack,
      addInvoice, updateInvoice, deleteInvoice, markAsPaid,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
