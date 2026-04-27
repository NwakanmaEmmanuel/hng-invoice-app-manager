import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { generateId, calcPaymentDue, today } from '../utils/helpers';

const EMPTY_ITEM = { name: '', quantity: 1, price: 0, total: 0 };

const EMPTY_FORM = {
  senderStreet: '', senderCity: '', senderPostCode: '', senderCountry: '',
  clientName: '', clientEmail: '', clientStreet: '', clientCity: '',
  clientPostCode: '', clientCountry: '',
  createdAt: today(), paymentTerms: 30, description: '',
  items: [],
};

function buildForm(inv) {
  if (!inv) return { ...EMPTY_FORM, createdAt: today() };
  return {
    senderStreet: inv.senderAddress.street,
    senderCity: inv.senderAddress.city,
    senderPostCode: inv.senderAddress.postCode,
    senderCountry: inv.senderAddress.country,
    clientName: inv.clientName,
    clientEmail: inv.clientEmail,
    clientStreet: inv.clientAddress.street,
    clientCity: inv.clientAddress.city,
    clientPostCode: inv.clientAddress.postCode,
    clientCountry: inv.clientAddress.country,
    createdAt: inv.createdAt,
    paymentTerms: inv.paymentTerms,
    description: inv.description,
    items: inv.items.map(i => ({ ...i })),
  };
}

function buildInvoice(form, id, status) {
  const items = form.items.map(i => ({
    ...i,
    quantity: Number(i.quantity),
    price: Number(i.price),
    total: Number(i.quantity) * Number(i.price),
  }));
  const total = items.reduce((s, i) => s + i.total, 0);
  return {
    id,
    createdAt: form.createdAt,
    paymentDue: calcPaymentDue(form.createdAt, form.paymentTerms),
    description: form.description,
    paymentTerms: Number(form.paymentTerms),
    clientName: form.clientName,
    clientEmail: form.clientEmail,
    status,
    senderAddress: { street: form.senderStreet, city: form.senderCity, postCode: form.senderPostCode, country: form.senderCountry },
    clientAddress: { street: form.clientStreet, city: form.clientCity, postCode: form.clientPostCode, country: form.clientCountry },
    items,
    total,
  };
}

function validate(form) {
  const errors = {};
  if (!form.clientName.trim()) errors.clientName = 'Required';
  if (!form.clientEmail.trim()) errors.clientEmail = 'Required';
  else if (!/\S+@\S+\.\S+/.test(form.clientEmail)) errors.clientEmail = 'Invalid email';
  if (!form.senderStreet.trim()) errors.senderStreet = 'Required';
  if (!form.description.trim()) errors.description = 'Required';
  if (!form.clientName.trim() || !form.clientEmail.trim() || !form.senderStreet.trim() || !form.description.trim()) {
    errors.fields = "- All fields must be added";
  }
  if (form.items.length === 0) errors.items = "- An item must be added";  form.items.forEach((item, i) => {
    if (!item.name.trim()) errors[`item_name_${i}`] = 'Required';
    if (Number(item.quantity) <= 0) errors[`item_qty_${i}`] = 'Invalid';
    if (Number(item.price) < 0) errors[`item_price_${i}`] = 'Invalid';
  });
  return errors;
}

export default function InvoiceForm() {
  const { formMode, setFormMode, selectedInvoice, addInvoice, updateInvoice, goBack } = useApp();
  const isEdit = formMode === 'edit';
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const firstRef = useRef(null);

  useEffect(() => {
    if (formMode) {
      setForm(buildForm(isEdit ? selectedInvoice : null));
      setErrors({});
      setTimeout(() => firstRef.current?.focus(), 150);
    }
  }, [formMode, isEdit, selectedInvoice]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const setItem = (i, key, val) => {
    const items = form.items.map((item, idx) => {
      if (idx !== i) return item;
      const updated = { ...item, [key]: val };
      updated.total = Number(updated.quantity) * Number(updated.price);
      return updated;
    });
    setForm(f => ({ ...f, items }));
  };

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { ...EMPTY_ITEM }] }));
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));

  const handleSave = (status) => {
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (isEdit) {
      updateInvoice(selectedInvoice.id, buildInvoice(form, selectedInvoice.id, selectedInvoice.status));
    } else {
      addInvoice(buildInvoice(form, generateId(), status));
    }
    setFormMode(null);
    if (isEdit) goBack();
  };

  const handleDiscard = () => setFormMode(null);
  const handleKeyDown = (e) => { if (e.key === 'Escape') handleDiscard(); };

  if (!formMode) return null;

  const inputCls = (err) => `
    w-full px-4 py-3 rounded-md border font-bold text-sm
    text-[#0C0E16] dark:text-white
    bg-white dark:bg-[#1E2139]
    transition-colors
    ${err
      ? 'border-[#EC5757] focus:border-[#EC5757]'
      : 'border-gray-line dark:border-[#252945] focus:border-purple'}
  `;

  const labelCls = (err) =>
    `text-xs font-medium mb-2 block ${err ? 'text-[#EC5757]' : 'text-gray-muted dark:text-gray-line'}`;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={handleDiscard} aria-hidden="true" />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? `Edit invoice #${selectedInvoice?.id}` : 'New invoice'}
        onKeyDown={handleKeyDown}
        className="
          fixed z-50
          bottom-0
          top-[72px] md:top-[80px] lg:top-0
          left-0 lg:left-[103px]
          w-full lg:max-w-[616px]
          bg-white dark:bg-[#141625]
          overflow-y-auto scrollbar-hide
          lg:rounded-r-[20px]
          rounded-t-[20px] lg:rounded-t-none
          shadow-2xl flex flex-col
        "
      >
        <div className="p-6 md:p-10 lg:p-14 flex-1 overflow-y-scroll">
          <h2 className="text-xl md:text-2xl font-bold text-[#0C0E16] dark:text-white mb-8 md:mb-10">
            {isEdit
              ? <><span className="text-gray-muted">#</span>{selectedInvoice?.id}</>
              : 'New Invoice'}
          </h2>

          {/* Bill From */}
          <fieldset className="mb-8">
            <legend className="text-purple font-bold text-sm mb-5">Bill From</legend>
            <div className="mb-4">
              <label className={labelCls(errors.senderStreet)}>
                Street Address{errors.senderStreet && <span> — {errors.senderStreet}</span>}
              </label>
              <input ref={firstRef} className={inputCls(errors.senderStreet)}
                value={form.senderStreet} onChange={e => set('senderStreet', e.target.value)} />
            </div>
            {/* Mobile: City + PostCode side by side, Country full width */}
            <div className="grid grid-cols-2 gap-4 mb-4 md:grid-cols-3">
              <div>
                <label className={labelCls()}>City</label>
                <input className={inputCls()} value={form.senderCity}
                  onChange={e => set('senderCity', e.target.value)} />
              </div>
              <div>
                <label className={labelCls()}>Post Code</label>
                <input className={inputCls()} value={form.senderPostCode}
                  onChange={e => set('senderPostCode', e.target.value)} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className={labelCls()}>Country</label>
                <input className={inputCls()} value={form.senderCountry}
                  onChange={e => set('senderCountry', e.target.value)} />
              </div>
            </div>
          </fieldset>

          {/* Bill To */}
          <fieldset className="mb-8">
            <legend className="text-purple font-bold text-sm mb-5">Bill To</legend>
            <div className="mb-4">
              <label className={labelCls(errors.clientName)}>
                Client's Name{errors.clientName && <span> — {errors.clientName}</span>}
              </label>
              <input className={inputCls(errors.clientName)} value={form.clientName}
                onChange={e => set('clientName', e.target.value)} />
            </div>
            <div className="mb-4">
              <label className={labelCls(errors.clientEmail)}>
                Client's Email{errors.clientEmail && <span> — {errors.clientEmail}</span>}
              </label>
              <input className={inputCls(errors.clientEmail)}
                placeholder="e.g. email@example.com"
                value={form.clientEmail} onChange={e => set('clientEmail', e.target.value)} />
            </div>
            <div className="mb-4">
              <label className={labelCls()}>Street Address</label>
              <input className={inputCls()} value={form.clientStreet}
                onChange={e => set('clientStreet', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div>
                <label className={labelCls()}>City</label>
                <input className={inputCls()} value={form.clientCity}
                  onChange={e => set('clientCity', e.target.value)} />
              </div>
              <div>
                <label className={labelCls()}>Post Code</label>
                <input className={inputCls()} value={form.clientPostCode}
                  onChange={e => set('clientPostCode', e.target.value)} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className={labelCls()}>Country</label>
                <input className={inputCls()} value={form.clientCountry}
                  onChange={e => set('clientCountry', e.target.value)} />
              </div>
            </div>
          </fieldset>

          {/* Invoice details */}
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelCls()}>
                  {isEdit ? 'Invoice Date' : 'Issue Date'}
                </label>
                <input type="date" className={inputCls()}
                  value={form.createdAt} onChange={e => set('createdAt', e.target.value)}
                  disabled={isEdit}
                  style={isEdit ? { opacity: 0.6, cursor: 'not-allowed' } : {}} />
              </div>
              <div>
                <label className={labelCls()}>Payment Terms</label>
                <select className={inputCls()} value={form.paymentTerms}
                  onChange={e => set('paymentTerms', e.target.value)}>
                  <option value={1}>Net 1 Day</option>
                  <option value={7}>Net 7 Days</option>
                  <option value={14}>Net 14 Days</option>
                  <option value={30}>Net 30 Days</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls(errors.description)}>
                Project Description{errors.description && <span> — {errors.description}</span>}
              </label>
              <input className={inputCls(errors.description)}
                placeholder="e.g. Graphic Design Service"
                value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>

          {/* Item List */}
          <div>
            <h3 className="text-lg font-bold text-[#777F98] mb-4">Item List</h3>
          {(errors.fields || errors.items) && (
            <div className="flex flex-col text-[#EC5757] text-xs mb-3">
              {errors.fields && <p>{errors.fields}</p>}
              {errors.items && <p>{errors.items}</p>}
            </div>
          )}
            <div className="flex flex-col gap-6 mb-4">
              {form.items.map((item, i) => (
                <div key={i}>
                  {/* Mobile: Item Name full width, then Qty/Price/Total in a row */}
                  <div className="md:hidden">
                    <div className="mb-3">
                      <label className={labelCls(errors[`item_name_${i}`])}>Item Name</label>
                      <input className={inputCls(errors[`item_name_${i}`])}
                        value={item.name} onChange={e => setItem(i, 'name', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-[60px_1fr_80px_24px] gap-3 items-end">
                      <div>
                        <label className={labelCls(errors[`item_qty_${i}`])}>Qty.</label>
                        <input type="number" min="1" className={inputCls(errors[`item_qty_${i}`])}
                          value={item.quantity} onChange={e => setItem(i, 'quantity', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls(errors[`item_price_${i}`])}>Price</label>
                        <input type="number" min="0" step="0.01"
                          className={inputCls(errors[`item_price_${i}`])}
                          value={item.price} onChange={e => setItem(i, 'price', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls()}>Total</label>
                        <p className="text-gray-muted font-bold text-sm pt-3 pl-1">
                          {(Number(item.quantity) * Number(item.price)).toFixed(2)}
                        </p>
                      </div>
                      <button onClick={() => removeItem(i)} aria-label="Remove item"
                        className="text-gray-muted hover:text-[#EC5757] transition-colors mb-1">
                        <svg width="13" height="16" viewBox="0 0 13 16" fill="none">
                          <path d="M11.583 3.556h-2.722V2.667A1.334 1.334 0 0 0 7.527 1.333H5.473A1.334 1.334 0 0 0 4.14 2.667v.889H1.417a.444.444 0 1 0 0 .888h.444v9.334A1.334 1.334 0 0 0 3.194 15.2h6.611a1.334 1.334 0 0 0 1.334-1.333V4.444h.444a.444.444 0 0 0 0-.888Z" fill="currentColor"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Desktop: all in one row */}
                  <div className="hidden md:grid grid-cols-[1fr_60px_100px_80px_24px] gap-4 items-end">
                    <div>
                      {i === 0 && <label className={labelCls(errors[`item_name_${i}`])}>Item Name</label>}
                      <input className={inputCls(errors[`item_name_${i}`])}
                        value={item.name} onChange={e => setItem(i, 'name', e.target.value)} />
                    </div>
                    <div>
                      {i === 0 && <label className={labelCls()}>Qty.</label>}
                      <input type="number" min="1" className={inputCls(errors[`item_qty_${i}`])}
                        value={item.quantity} onChange={e => setItem(i, 'quantity', e.target.value)} />
                    </div>
                    <div>
                      {i === 0 && <label className={labelCls()}>Price</label>}
                      <input type="number" min="0" step="0.01" className={inputCls(errors[`item_price_${i}`])}
                        value={item.price} onChange={e => setItem(i, 'price', e.target.value)} />
                    </div>
                    <div>
                      {i === 0 && <label className={labelCls()}>Total</label>}
                      <p className="text-gray-muted font-bold text-sm pt-3">
                        {(Number(item.quantity) * Number(item.price)).toFixed(2)}
                      </p>
                    </div>
                    <button onClick={() => removeItem(i)} aria-label="Remove item"
                      className="text-gray-muted hover:text-[#EC5757] transition-colors mb-2">
                      <svg width="13" height="16" viewBox="0 0 13 16" fill="none">
                        <path d="M11.583 3.556h-2.722V2.667A1.334 1.334 0 0 0 7.527 1.333H5.473A1.334 1.334 0 0 0 4.14 2.667v.889H1.417a.444.444 0 1 0 0 .888h.444v9.334A1.334 1.334 0 0 0 3.194 15.2h6.611a1.334 1.334 0 0 0 1.334-1.333V4.444h.444a.444.444 0 0 0 0-.888Z" fill="currentColor"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={addItem}
              className="w-full py-3 rounded-full bg-[#F9FAFE] dark:bg-[#252945]
                text-gray-muted dark:text-gray-line font-bold text-sm
                hover:bg-gray-line dark:hover:bg-[#0C0E16] transition-colors">
              + Add New Item
            </button>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="sticky bottom-0 bg-white dark:bg-[#141625]
          shadow-[0_-8px_32px_rgba(0,0,0,0.1)]
          px-6 md:px-10 lg:px-14 py-5 flex items-center">
          {isEdit ? (
            <div className="flex gap-2 ml-auto">
              <button onClick={handleDiscard}
                className="px-6 py-4 rounded-full bg-[#F9FAFE] dark:bg-[#252945]
                  text-gray-label dark:text-gray-line font-bold text-sm
                  hover:bg-gray-line transition-colors">
                Cancel
              </button>
              <button onClick={() => handleSave(selectedInvoice.status)}
                className="px-6 py-4 rounded-full bg-purple hover:bg-purple-hover
                  text-white font-bold text-sm transition-colors">
                Save Changes
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <button onClick={handleDiscard}
                className="px-5 py-4 rounded-full bg-[#F9FAFE] dark:bg-[#252945]
                  text-gray-label dark:text-gray-line font-bold text-sm
                  hover:bg-gray-line transition-colors">
                Discard
              </button>
              <div className="flex gap-2">
                <button onClick={() => handleSave('draft')}
                  className="px-5 py-4 rounded-full bg-[#373B53] hover:bg-[#0C0E16]
                    text-[#888EB0] font-bold text-sm transition-colors">
                  Save as Draft
                </button>
                <button onClick={() => handleSave('pending')}
                  className="px-5 py-4 rounded-full bg-purple hover:bg-purple-hover
                    text-white font-bold text-sm transition-colors">
                  Save &amp; Send
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
