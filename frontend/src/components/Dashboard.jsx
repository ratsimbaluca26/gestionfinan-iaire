<<<<<<< HEAD
import React, { useEffect, useState } from 'react';
import {
  getTransactions,
  createTransaction,
  deleteTransaction,
  payTransaction,
  getClients,
  createClient,
  getSuppliers,
  createSupplier
} from '../api';
=======
import React, { useEffect, useMemo, useState } from 'react';
import { getTransactions, createTransaction, deleteTransaction, payTransaction, getClients, createClient, getSuppliers, createSupplier } from '../api';
>>>>>>> dev
import TransactionForm from './TransactionForm';

const money = (value) => new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA', maximumFractionDigits: 0 }).format(Number(value || 0));
export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [clients, setClients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const load = async () => {
    try {
      setError('');
<<<<<<< HEAD
      const [txRes, clientRes, supplierRes] = await Promise.all([
        getTransactions(month),
        getClients(),
        getSuppliers()
      ]);

      setTransactions(txRes.data);
      setClients(clientRes.data);
      setSuppliers(supplierRes.data);
=======
      const [txRes, clientRes, supplierRes] = await Promise.all([getTransactions(), getClients(), getSuppliers()]);
      setTransactions(txRes.data || []); setClients(clientRes.data || []); setSuppliers(supplierRes.data || []);
>>>>>>> dev
    } catch (err) {
      setError(err.response?.data?.error || 'Impossible de charger vos données. Vérifiez votre connexion.');
    }
  };
  useEffect(() => { load(); }, []);

  const monthTransactions = useMemo(() => transactions.filter((tx) => String(tx.date || '').slice(0, 7) === month), [transactions, month]);
  const categories = useMemo(() => [...new Set(monthTransactions.map((tx) => tx.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')), [monthTransactions]);
  const visibleTransactions = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('fr');
    return monthTransactions.filter((tx) => (!category || tx.category === category) && (!term || [tx.category, tx.description, tx.clientName, tx.supplierName, tx.sub, tx.amount].join(' ').toLocaleLowerCase('fr').includes(term)));
  }, [monthTransactions, search, category]);
  const incoming = monthTransactions.filter((tx) => tx.type === 'in').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  const outgoing = monthTransactions.filter((tx) => tx.type === 'out').reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  const balance = transactions.reduce((sum, tx) => sum + (tx.type === 'in' ? 1 : -1) * Number(tx.amount || 0), 0);

  const create = async (data) => { await createTransaction(data); await load(); };
  const addClient = async (data) => { const result = await createClient(data); await load(); return result.data; };
  const addSupplier = async (data) => { const result = await createSupplier(data); await load(); return result.data; };
  const remove = async (id) => {
    if (!window.confirm('Supprimer cette opération ?')) return;
    try { await deleteTransaction(id); await load(); }
    catch (err) { setError(err.response?.data?.error || 'Suppression impossible'); }
  };
<<<<<<< HEAD

  const onCreateClient = async (data) => {
    const res = await createClient(data);
    await load();
    return res.data;
  };

  const onCreateSupplier = async (data) => {
    const res = await createSupplier(data);
    await load();
    return res.data;
  };

  const onDelete = async (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette transaction ?')) {
      await deleteTransaction(id);
=======
  const pay = async (tx) => {
    const remaining = Math.max(0, Number(tx.total || 0) - Number(tx.paid || 0));
    const amount = Number(window.prompt(`Montant du paiement (Ar) — reste ${money(remaining)}`, String(remaining)));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const sendReceipt = tx.type === 'in' && Boolean(tx.clientEmail) && window.confirm(`Envoyer le reçu depuis le Gmail principal configuré dans l’application à ${tx.clientEmail} ?`);
    try {
      const { data } = await payTransaction(tx.id, amount, sendReceipt);
>>>>>>> dev
      await load();
      setNotice(data.receiptEmail ? `Paiement enregistré. Reçu envoyé à ${data.receiptEmail}.` : data.emailError || data.message);
    } catch (err) { setError(err.response?.data?.error || 'Paiement impossible'); }
  };

<<<<<<< HEAD
  const onPay = async (id, amount) => {
    await payTransaction(id, amount);
    await load();
  };

  const incoming = transactions
    .filter(x => x.type === 'in')
    .reduce((sum, x) => sum + Number(x.amount || 0), 0);

  const outgoing = transactions
    .filter(x => x.type === 'out')
    .reduce((sum, x) => sum + Number(x.amount || 0), 0);

  return (
    <div>
      <div className="hero">
        <small>
          {new Date(`${month}-01`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </small>

        <h2 style={{ marginTop: 8, fontSize: '2.3rem' }}>
          {(incoming - outgoing).toFixed(2)} €
        </h2>

        <div style={{ display: 'flex', gap: 18, marginTop: 10, flexWrap: 'wrap' }}>
          <span>Entrées: {incoming.toFixed(2)} €</span>
          <span>Sorties: {outgoing.toFixed(2)} €</span>
        </div>
      </div>

      <div className="grid">
        <TransactionForm
          clients={clients}
          suppliers={suppliers}
          onCreate={onCreate}
          onCreateClient={onCreateClient}
          onCreateSupplier={onCreateSupplier}
        />

        <section className="card">
          <h3>Historique</h3>
          {error && <div className="err">{error}</div>}

          <div style={{ marginBottom: 12 }}>
            <label>
              Mois
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </label>
          </div>

          <ul className="list">
            {transactions.length === 0 ? (
              <li className="empty">Aucune opération pour ce mois.</li>
            ) : (
              transactions.map((tx) => {
                const remaining = (Number(tx.total || 0) || 0) - (Number(tx.paid || 0) || 0);

                return (
                  <li key={tx.id}>
                    <div>
                      <div>
                        <strong>{tx.category}</strong>
                        {tx.clientName && <small style={{ marginLeft: 8, color: '#666' }}>({tx.clientName})</small>}
                        {tx.supplierName && <small style={{ marginLeft: 8, color: '#666' }}>({tx.supplierName})</small>}
                      </div>
                      <div className="d">{tx.description || '—'} · {tx.date}</div>
                      {tx.total > 0 && (
                        <small style={{ display: 'block', color: remaining > 0 ? '#d97706' : '#059669' }}>
                          Payé: {Number(tx.paid || 0).toFixed(2)} € / Total: {Number(tx.total).toFixed(2)} €
                          {remaining > 0 && ` (Reste: ${remaining.toFixed(2)} €)`}
                        </small>
                      )}
                    </div>

                    <span className={`amt ${tx.type === 'in' ? 'in' : 'out'}`}>
                      {tx.type === 'in' ? '+' : '-'}{Number(tx.amount || 0).toFixed(2)} €
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {remaining > 0 && (
                        <>
                          <input
                            id={`pay-${tx.id}`}
                            type="number"
                            placeholder="Montant"
                            style={{ width: 90 }}
                          />
                          <button
                            className="btn small"
                            onClick={async () => {
                              const inputEl = document.getElementById(`pay-${tx.id}`);
                              const p = parseFloat(inputEl.value);
                              if (p > 0) {
                                await onPay(tx.id, p);
                                inputEl.value = '';
                              }
                            }}
                          >
                            Payer
                          </button>
                        </>
                      )}

                      <button
                        className="btn small"
                        style={{ background: '#A3295F' }}
                        onClick={() => onDelete(tx.id)}
                      >
                        Suppr.
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
=======
  return <div className="space-y-6 md:space-y-8">
    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-1 text-xs font-bold tracking-[.16em] text-slate-500">VOTRE ESPACE FINANCIER leka brada</p><h1 className="font-sans text-3xl font-bold tracking-tight sm:text-4xl">Tableau de bord</h1><p className="mt-2 text-sm text-slate-500">Suivez vos finances en ariary.</p></div><label className="mb-0 grid gap-2 text-sm font-semibold text-slate-700">Période<input className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm focus:border-slate-400 focus:ring-4 focus:ring-slate-100" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></label></section>
    {error && <div role="alert" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800">{error}</div>}{notice && <div role="status" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800">{notice}</div>}
    <section className="rounded-3xl bg-slate-950 p-6 text-white shadow-soft sm:p-8"><p className="text-sm text-slate-300">Solde personnel total leka </p><h2 className="mt-2 font-sans text-4xl font-bold tracking-tight sm:text-5xl">{money(balance)}</h2><p className="mt-2 text-sm text-slate-300">Calculé à partir de toutes vos entrées et sorties.</p><p className="mt-6 border-t border-white/15 pt-4 text-xs capitalize text-slate-300">{new Date(`${month}-01T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p></section>
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['Entrées du mois', money(incoming), 'border-slate-400'], ['Sorties du mois', money(outgoing), 'border-slate-700'], ['Mes clients', clients.length, 'border-slate-400'], ['Mes fournisseurs', suppliers.length, 'border-slate-700']].map(([label, value, border]) => <article key={label} className={`rounded-2xl border-l-4 ${border} border-y border-r border-slate-100 bg-white p-4 shadow-soft`}><p className="text-xs text-slate-500">{label}</p><strong className="mt-1 block font-sans text-lg font-bold">{value}</strong></article>)}</section>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(290px,.78fr)_minmax(0,1.5fr)]"><TransactionForm clients={clients} suppliers={suppliers} balance={balance} onCreate={create} onCreateClient={addClient} onCreateSupplier={addSupplier}/><section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6"><div className="mb-5 flex items-center justify-between"><div><p className="text-[11px] font-bold tracking-[.15em] text-slate-500">VOTRE ACTIVITÉ</p><h2 className="mt-1 font-sans text-xl font-bold">Historique des opérations</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{visibleTransactions.length}</span></div>
    <div className="mb-4 grid gap-3 sm:grid-cols-[1.4fr_.8fr]"><label className="mb-0 grid gap-1.5 text-xs font-semibold text-slate-700">Rechercher<input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-slate-400 focus:ring-4 focus:ring-slate-100" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Description, client, fournisseur…" /></label><label className="mb-0 grid gap-1.5 text-xs font-semibold text-slate-700">Catégorie<select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-slate-400 focus:ring-4 focus:ring-slate-100" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Toutes les catégories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    {visibleTransactions.length === 0 ? <div className="grid min-h-48 place-content-center justify-items-center text-center"><strong className="text-sm">{search || category ? 'Aucune opération ne correspond à la recherche' : 'Aucune opération pour cette période'}</strong><p className="mt-1 text-xs text-slate-500">Modifiez les filtres ou ajoutez une opération.</p></div> : <ul className="divide-y divide-slate-100">{visibleTransactions.map((tx) => { const remaining = Math.max(0, Number(tx.total || 0) - Number(tx.paid || 0)); return <li key={tx.id} className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 py-3 sm:grid-cols-[40px_minmax(0,1fr)_auto_auto]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-700">{tx.type === 'in' ? '+' : '−'}</span><div className="min-w-0"><strong className="block truncate text-sm">{tx.category || 'Opération'}</strong><span className="block truncate text-xs text-slate-500">{tx.clientName || tx.supplierName || tx.description || 'Sans détail'}</span><small className="text-xs text-slate-400">{tx.date ? new Date(`${String(tx.date).slice(0, 10)}T12:00:00`).toLocaleDateString('fr-FR') : ''}{remaining > 0 ? ` · Reste ${money(remaining)}` : ''}</small></div><strong className="whitespace-nowrap text-sm text-slate-800">{tx.type === 'in' ? '+' : '−'}{money(tx.amount)}</strong><div className="col-span-2 flex justify-end gap-2 sm:col-span-1">{remaining > 0 && <button className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200" onClick={() => pay(tx)}>Enregistrer un paiement</button>}<button className="rounded-lg px-2 py-1 text-lg text-slate-500 hover:bg-slate-100" aria-label="Supprimer l’opération" onClick={() => remove(tx.id)}>×</button></div></li>; })}</ul>}
    </section></div></div>;
}
>>>>>>> dev
