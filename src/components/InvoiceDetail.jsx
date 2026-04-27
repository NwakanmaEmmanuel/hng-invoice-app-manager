import React from 'react';
import { useApp } from '../context/AppContext';
import StatusBadge from './StatusBadge';
import { formatDate, formatCurrency } from '../utils/helpers';

export default function InvoiceDetail() {
  const { selectedInvoice: inv, goBack, setFormMode, setDeleteId, markAsPaid } = useApp();
  if (!inv) return null;

  return (
    /* extra bottom padding on mobile so fixed action bar doesn't overlap content */
    <div className="flex flex-col flex-1 pb-24 md:pb-0">

      {/* Go back */}
      <button
        onClick={goBack}
        className="flex items-center gap-4 font-bold text-[#0C0E16] dark:text-white
          text-sm mb-6 md:mb-8 hover:text-gray-muted transition-colors w-fit"
      >
        <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
          <path d="M6 1L2 5l4 4" stroke="#7C5DFA" strokeWidth="2"/>
        </svg>
        Go back
      </button>

      {/* Status bar */}
      <div className="bg-white dark:bg-navy-card rounded-lg p-4 md:p-6
        flex items-center justify-between mb-4 shadow-sm">
        <div className="flex items-center gap-4 md:gap-5">
          <span className="text-gray-muted text-sm">Status</span>
          <StatusBadge status={inv.status} />
        </div>
        {/* Desktop action buttons */}
        <div className="hidden md:flex items-center gap-2">
          {inv.status !== 'paid' && (
            <button onClick={() => setFormMode('edit')}
              className="px-6 py-3 rounded-full bg-[#F9FAFE] dark:bg-[#252945]
                text-gray-label dark:text-gray-line font-bold text-sm
                hover:bg-gray-line dark:hover:bg-[#0C0E16] transition-colors">
              Edit
            </button>
          )}
          <button onClick={() => setDeleteId(inv.id)}
            className="px-6 py-3 rounded-full bg-[#EC5757] hover:bg-[#FF9797]
              text-white font-bold text-sm transition-colors">
            Delete
          </button>
          {inv.status === 'pending' && (
            <button onClick={() => markAsPaid(inv.id)}
              className="px-6 py-3 rounded-full bg-purple hover:bg-purple-hover
                text-white font-bold text-sm transition-colors">
              Mark as Paid
            </button>
          )}
          {inv.status === 'draft' && (
            <button onClick={() => setFormMode('edit')}
              className="px-6 py-3 rounded-full bg-purple hover:bg-purple-hover
                text-white font-bold text-sm transition-colors">
              Edit &amp; Send
            </button>
          )}
        </div>
      </div>

      {/* Invoice body */}
      <div className="bg-white dark:bg-navy-card rounded-lg p-6 md:p-12 shadow-sm">

        {/* Top */}
        <div className="flex flex-col md:flex-row md:justify-between mb-8 md:mb-12 gap-4 md:gap-6">
          <div>
            <h2 className="font-bold text-[#0C0E16] dark:text-white text-base mb-1">
              <span className="text-gray-muted">#</span>{inv.id}
            </h2>
            <p className="text-gray-muted text-sm">{inv.description}</p>
          </div>
          <div className="text-gray-muted text-sm md:text-right leading-6">
            <p>{inv.senderAddress.street}</p>
            <p>{inv.senderAddress.city}</p>
            <p>{inv.senderAddress.postCode}</p>
            <p>{inv.senderAddress.country}</p>
          </div>
        </div>

        {/* Dates + client — mobile: 2-col, then email full width */}
        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mb-6 md:mb-0">
            <div className="flex flex-col gap-6 md:gap-8">
              <div>
                <p className="text-gray-muted text-xs mb-2">Invoice Date</p>
                <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                  {formatDate(inv.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-gray-muted text-xs mb-2">Payment Due</p>
                <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                  {formatDate(inv.paymentDue)}
                </p>
              </div>
            </div>
            <div>
              <p className="text-gray-muted text-xs mb-2">Bill To</p>
              <p className="font-bold text-[#0C0E16] dark:text-white text-sm mb-2">
                {inv.clientName}
              </p>
              <p className="text-gray-muted text-sm leading-6">
                {inv.clientAddress.street}<br/>
                {inv.clientAddress.city}<br/>
                {inv.clientAddress.postCode}<br/>
                {inv.clientAddress.country}
              </p>
            </div>
            {/* Sent to: hidden on mobile (shown below), visible on md+ */}
            <div className="hidden md:block">
              <p className="text-gray-muted text-xs mb-2">Sent to</p>
              <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                {inv.clientEmail}
              </p>
            </div>
          </div>
          {/* Sent to — mobile only, full width below */}
          <div className="md:hidden mt-6">
            <p className="text-gray-muted text-xs mb-2">Sent to</p>
            <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
              {inv.clientEmail}
            </p>
          </div>
        </div>

        {/* Items table */}
        <div className="bg-[#F9FAFE] dark:bg-[#252945] rounded-lg overflow-hidden">
          {/* Desktop header */}
          <div className="hidden md:grid grid-cols-[1fr_80px_120px_120px] gap-4 px-8 py-4">
            <p className="text-gray-muted text-xs">Item Name</p>
            <p className="text-gray-muted text-xs text-center">QTY.</p>
            <p className="text-gray-muted text-xs text-right">Price</p>
            <p className="text-gray-muted text-xs text-right">Total</p>
          </div>

          <div className="px-6 md:px-8 py-4 md:py-0 flex flex-col gap-4 md:gap-0">
            {inv.items.map((item, i) => (
              <div key={i} className="md:py-4">
                {/* Mobile: name + total on one row, qty x price below */}
                <div className="flex items-start justify-between md:hidden">
                  <div>
                    <p className="font-bold text-[#0C0E16] dark:text-white text-sm mb-1">
                      {item.name}
                    </p>
                    <p className="text-gray-muted text-sm font-bold">
                      {item.quantity} x {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                    {formatCurrency(item.total)}
                  </p>
                </div>
                {/* Desktop row */}
                <div className="hidden md:grid grid-cols-[1fr_80px_120px_120px] gap-4 items-center">
                  <p className="font-bold text-[#0C0E16] dark:text-white text-sm">{item.name}</p>
                  <p className="text-gray-muted text-sm font-bold text-center">{item.quantity}</p>
                  <p className="text-gray-muted text-sm text-right">{formatCurrency(item.price)}</p>
                  <p className="font-bold text-[#0C0E16] dark:text-white text-sm text-right">
                    {formatCurrency(item.total)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Grand total */}
          <div className="bg-[#373B53] dark:bg-[#0C0E16] rounded-b-lg px-6 md:px-8 py-5 md:py-6
            flex items-center justify-between">
            <p className="text-white text-sm">
              <span className="md:hidden">Grand Total</span>
              <span className="hidden md:inline">Amount Due</span>
            </p>
            <p className="text-white font-bold text-xl md:text-2xl">
              {formatCurrency(inv.total)}
            </p>
          </div>
        </div>
      </div>

      {/* ── Mobile fixed action bar at bottom ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40
        bg-white dark:bg-navy-card shadow-[0_-8px_24px_rgba(0,0,0,0.1)]
        px-6 py-4 flex items-center justify-end gap-2">
        {inv.status !== 'paid' && (
          <button onClick={() => setFormMode('edit')}
            className="px-5 py-3 rounded-full bg-[#F9FAFE] dark:bg-[#252945]
              text-gray-label dark:text-gray-line font-bold text-sm">
            Edit
          </button>
        )}
        <button onClick={() => setDeleteId(inv.id)}
          className="px-5 py-3 rounded-full bg-[#EC5757] text-white font-bold text-sm">
          Delete
        </button>
        {inv.status === 'pending' && (
          <button onClick={() => markAsPaid(inv.id)}
            className="px-5 py-3 rounded-full bg-purple text-white font-bold text-sm">
            Mark as Paid
          </button>
        )}
        {inv.status === 'draft' && (
          <button onClick={() => setFormMode('edit')}
            className="px-5 py-3 rounded-full bg-purple text-white font-bold text-sm">
            Edit &amp; Send
          </button>
        )}
      </div>
    </div>
  );
}
