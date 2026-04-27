import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function DeleteModal() {
  const { deleteId, setDeleteId, deleteInvoice } = useApp();
  const cancelRef = useRef(null);

  useEffect(() => {
    if (deleteId) {
      cancelRef.current?.focus();
      const onKey = (e) => { if (e.key === 'Escape') setDeleteId(null); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [deleteId, setDeleteId]);

  if (!deleteId) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50" aria-hidden="true" />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-desc"
        className="
          fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
          z-50 w-[480px] max-w-[90vw]
          bg-white dark:bg-[#1E2139]
          rounded-lg p-12
          shadow-2xl
        "
      >
        <h2 id="delete-title" className="text-2xl font-bold text-[#0C0E16] dark:text-white mb-3">
          Confirm Deletion
        </h2>
        <p id="delete-desc" className="text-gray-muted text-sm leading-6 mb-6">
          Are you sure you want to delete invoice #{deleteId}? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button
            ref={cancelRef}
            onClick={() => setDeleteId(null)}
            className="px-6 py-4 rounded-full bg-[#F9FAFE] dark:bg-[#252945] text-gray-label dark:text-gray-line font-bold text-sm hover:bg-gray-line transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => deleteInvoice(deleteId)}
            className="px-6 py-4 rounded-full bg-[#EC5757] hover:bg-[#FF9797] text-white font-bold text-sm transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </>
  );
}
