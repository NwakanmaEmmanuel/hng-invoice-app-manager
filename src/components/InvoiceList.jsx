import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import StatusBadge from './StatusBadge';
import EmptyIcon from '../assets/Email campaign_Flatline.png'
import { formatDate, formatCurrency } from '../utils/helpers';

const FILTERS = ['draft', 'pending', 'paid'];

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 text-center px-6 py-20">
      {/* <svg className="mb-10 w-40 h-40 md:w-48 md:h-48" viewBox="0 0 242 200" fill="none">
        <ellipse cx="121" cy="100" rx="100" ry="80" fill="currentColor" className="text-gray-line/30 dark:text-navy-light/30"/>
        <rect x="81" y="60" width="80" height="100" rx="8" fill="white" className="dark:fill-navy-card" stroke="#DFE3FA" strokeWidth="2"/>
        <circle cx="121" cy="75" r="12" fill="#7C5DFA" opacity="0.3"/>
        <rect x="95" y="100" width="52" height="6" rx="3" fill="#DFE3FA"/>
        <rect x="100" y="115" width="42" height="6" rx="3" fill="#DFE3FA"/>
      </svg> */}
      <img src={EmptyIcon} alt="" />
      <h2 className="text-xl md:text-2xl font-bold text-[#0C0E16] dark:text-white mb-4">
        There is nothing here
      </h2>
      <p className="text-gray-muted text-sm leading-6 max-w-[220px]">
        Create an invoice by clicking the{' '}
        <strong className="text-[#0C0E16] dark:text-white">New Invoice</strong>{' '}
        button and get started
      </p>
    </div>
  );
}

export default function InvoiceList() {
  const { filteredInvoices, filter, setFilter, setFormMode, openDetail } = useApp();
  const [filterOpen, setFilterOpen] = useState(false);

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 md:mb-14">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold text-[#0C0E16] dark:text-white tracking-tight">
            Invoices
          </h1>
          <p className="text-gray-muted text-xs md:text-sm mt-1">
            {filteredInvoices.length === 0
              ? 'No invoices'
              : <>
                  <span className="hidden md:inline">There are </span>
                  {filteredInvoices.length}
                  <span className="hidden md:inline"> total</span>
                  {' '}invoice{filteredInvoices.length !== 1 ? 's' : ''}
                </>
            }
          </p>
        </div>

        <div className="flex items-center gap-4 md:gap-10">
          {/* Filter */}
          <div className="relative">
            <button
              onClick={() => setFilterOpen(o => !o)}
              className="flex items-center gap-2 md:gap-3 font-bold text-[#0C0E16] dark:text-white text-sm hover:text-purple transition-colors"
              aria-haspopup="listbox"
              aria-expanded={filterOpen}
            >
              <span className="hidden md:inline">Filter by status</span>
              <span className="md:hidden">Filter</span>
              <svg className={`transition-transform duration-200 ${filterOpen ? 'rotate-180' : ''}`}
                width="11" height="7" viewBox="0 0 11 7" fill="none">
                <path d="M1 1l4.228 4.228L9.456 1" stroke="#7C5DFA" strokeWidth="2"/>
              </svg>
            </button>

            {filterOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4
                bg-white dark:bg-[#252945] rounded-lg shadow-xl p-6 w-48 z-50">
                {FILTERS.map(f => (
                  <label key={f} className="flex items-center gap-3 cursor-pointer mb-4 last:mb-0 group">
                    <div
                      onClick={() => setFilter(filter === f ? 'all' : f)}
                      className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center transition-colors cursor-pointer
                        ${filter === f
                          ? 'bg-purple border-purple'
                          : 'border-gray-line dark:border-[#494E6E] group-hover:border-purple'}`}
                    >
                      {filter === f && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4l2.667 2.667L9 1" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      )}
                    </div>
                    <span
                      className="text-[#0C0E16] dark:text-white font-bold text-sm capitalize"
                      onClick={() => setFilter(filter === f ? 'all' : f)}
                    >
                      {f}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* New Invoice button */}
          <button
            onClick={() => setFormMode('create')}
            className="flex items-center gap-2 md:gap-4 bg-purple hover:bg-purple-hover
              text-white font-bold text-sm px-2 md:px-4 py-2 rounded-full transition-colors"
          >
            <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center flex-shrink-0">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M6.313 10.313V6.313h4V4.688h-4V.687H4.688v4H.687v1.625h4v4h1.626Z" fill="#7C5DFA"/>
              </svg>
            </span>
            <span className="pr-2 hidden md:inline">New Invoice</span>
            <span className="pr-2 md:hidden">New</span>
          </button>
        </div>
      </div>

      {/* List */}
      {filteredInvoices.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="flex flex-col gap-3 md:gap-4">
          {filteredInvoices.map(inv => (
            <li key={inv.id}>
              <button
                onClick={() => openDetail(inv.id)}
                className="w-full text-left bg-white dark:bg-navy-card rounded-lg
                  border border-transparent hover:border-purple transition-colors
                  p-4 md:px-6 md:py-4 shadow-sm"
              >
                {/* ── Mobile card layout ── */}
                <div className="md:hidden">
                  <div className="flex items-start justify-between mb-3">
                    <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                      <span className="text-gray-muted">#</span>{inv.id}
                    </p>
                    <p className="text-gray-muted text-xs">{inv.clientName}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-muted text-xs mb-2">Due {formatDate(inv.paymentDue)}</p>
                      <p className="font-bold text-[#0C0E16] dark:text-white text-base">
                        {formatCurrency(inv.total)}
                      </p>
                    </div>
                    <StatusBadge status={inv.status} />
                  </div>
                </div>

                {/* ── Tablet / Desktop row layout ── */}
                <div className="hidden md:grid md:grid-cols-[120px_1fr_1fr_1fr_160px_40px] items-center gap-4">
                  <p className="font-bold text-[#0C0E16] dark:text-white text-sm">
                    <span className="text-gray-muted">#</span>{inv.id}
                  </p>
                  <p className="text-gray-muted text-xs">Due {formatDate(inv.paymentDue)}</p>
                  <p className="text-gray-muted text-xs">{inv.clientName}</p>
                  <p className="font-bold text-[#0C0E16] dark:text-white text-right">
                    {formatCurrency(inv.total)}
                  </p>
                  <StatusBadge status={inv.status} />
                  <svg className="ml-auto" width="7" height="10" viewBox="0 0 7 10" fill="none">
                    <path d="M1 1l4 4-4 4" stroke="#7C5DFA" strokeWidth="2"/>
                  </svg>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
