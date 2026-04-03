import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate, formatMonth, billTypeIcon, billTypeLabel, currentMonth } from '../utils/format';
import { BillStatusBadge } from './DashboardPage';
import { Plus, X, Check, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import type { BillType } from '../types';

export default function BillsPage() {
  const { currentUser, bills, leases, properties, addBill, updateBill } = useApp();
  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [showForm, setShowForm] = useState(false);
  const [selectedLease, setSelectedLease] = useState('');

  const myLeases = leases.filter(l => l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid));
  const myBills = bills.filter(b => b.tenantId === tid && (role !== 'tenant' || myLeases.some(l => l.id === b.leaseId)));

  const filteredBills = selectedLease
    ? myBills.filter(b => b.leaseId === selectedLease && (b.month === selectedMonth || b.status === 'overdue'))
    : myBills.filter(b => b.month === selectedMonth || b.status === 'overdue');

  const [form, setForm] = useState({
    leaseId: '', type: 'water' as BillType, description: '',
    amount: 0, dueDate: '', month: currentMonth(),
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.leaseId || !form.dueDate) return;
    const lease = myLeases.find(l => l.id === form.leaseId);
    if (!lease) return;
    addBill({
      ...form,
      tenantId: tid,
      propertyId: lease.propertyId,
      status: 'pending',
      description: form.description || billTypeLabel(form.type),
    });
    setShowForm(false);
    setForm({ leaseId: '', type: 'water', description: '', amount: 0, dueDate: '', month: currentMonth() });
  };

  const markPaid = (bill: any) => {
    updateBill(bill.id, { status: 'paid', paidDate: new Date().toISOString().split('T')[0] });
  };

  const submitProof = (billId: string) => {
    updateBill(billId, { proofFileName: 'comprovante.pdf', status: 'paid', paidDate: new Date().toISOString().split('T')[0] });
  };

  // Month navigation
  const changeMonth = (delta: number) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const summary = {
    paid: filteredBills.filter(b => b.status === 'paid').length,
    pending: filteredBills.filter(b => b.status === 'pending').length,
    overdue: filteredBills.filter(b => b.status === 'overdue').length,
    total: filteredBills.reduce((s, b) => s + b.amount, 0),
    paidAmount: filteredBills.filter(b => b.status === 'paid').reduce((s, b) => s + b.amount, 0),
  };

  const getProperty = (leaseId: string) => {
    const lease = leases.find(l => l.id === leaseId);
    return lease ? properties.find(p => p.id === lease.propertyId) : null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Contas do Imóvel</h2>
          <p className="text-sm text-gray-500">Gerencie água, luz, condomínio e mais</p>
        </div>
        {role !== 'tenant' && (
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium">
            <Plus size={16} /> Nova Conta
          </button>
        )}
      </div>

      {/* Month Selector */}
      <div className="flex items-center gap-4">
        <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"><ChevronLeft size={18} /></button>
        <span className="font-semibold text-gray-800 min-w-[120px] text-center">{formatMonth(selectedMonth)}</span>
        <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"><ChevronRight size={18} /></button>
        {myLeases.length > 1 && (
          <select value={selectedLease} onChange={e => setSelectedLease(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-sky-400 ml-auto">
            <option value="">Todos os imóveis</option>
            {myLeases.map(l => {
              const p = getProperty(l.id);
              return <option key={l.id} value={l.id}>{p?.name || l.id}</option>;
            })}
          </select>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center shadow-sm">
          <div className="text-2xl font-bold text-green-600">{summary.paid}</div>
          <div className="text-xs text-gray-500 font-medium mt-1">Pagas</div>
          <div className="text-xs text-green-600">{formatCurrency(summary.paidAmount)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center shadow-sm">
          <div className="text-2xl font-bold text-yellow-500">{summary.pending}</div>
          <div className="text-xs text-gray-500 font-medium mt-1">Pendentes</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center shadow-sm">
          <div className="text-2xl font-bold text-red-500">{summary.overdue}</div>
          <div className="text-xs text-gray-500 font-medium mt-1">Vencidas</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center shadow-sm">
          <div className="text-lg font-bold text-gray-800">{formatCurrency(summary.total)}</div>
          <div className="text-xs text-gray-500 font-medium mt-1">Total do Mês</div>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Adicionar Conta</h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contrato *</label>
                <select value={form.leaseId} onChange={set('leaseId')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="">Selecione</option>
                  {myLeases.map(l => {
                    const p = getProperty(l.id);
                    return <option key={l.id} value={l.id}>{p?.name}</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Conta *</label>
                <select value={form.type} onChange={set('type')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400 bg-white">
                  <option value="water">💧 Água</option>
                  <option value="electricity">⚡ Luz</option>
                  <option value="condo">🏢 Condomínio</option>
                  <option value="iptu">📋 IPTU</option>
                  <option value="gas">🔥 Gás</option>
                  <option value="internet">🌐 Internet</option>
                  <option value="other">📄 Outro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$) *</label>
                <input type="number" min="0" step="0.01" value={form.amount} onChange={set('amount')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vencimento *</label>
                <input type="date" value={form.dueDate} onChange={set('dueDate')} required
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mês de Referência</label>
                <input type="month" value={form.month} onChange={set('month')}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input value={form.description} onChange={set('description')} placeholder="Opcional"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium">
                <Check size={16} /> Adicionar
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium">
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bills List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Conta</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Imóvel</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Valor</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Vencimento</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredBills.map(bill => {
                const prop = getProperty(bill.leaseId);
                return (
                  <tr key={bill.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{billTypeIcon(bill.type)}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{bill.description}</div>
                          <div className="text-xs text-gray-400">{formatMonth(bill.month)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="text-sm text-gray-700">{prop?.name || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-800">{formatCurrency(bill.amount)}</div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="text-sm text-gray-600">{formatDate(bill.dueDate)}</div>
                      {bill.paidDate && (
                        <div className="text-xs text-green-600">Pago em {formatDate(bill.paidDate)}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <BillStatusBadge status={bill.status} />
                      {bill.proofFileName && (
                        <div className="text-xs text-gray-400 mt-1">📎 {bill.proofFileName}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        {bill.status !== 'paid' && role !== 'owner' && (
                          <>
                            <button onClick={() => submitProof(bill.id)}
                              className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg border border-blue-200 font-medium">
                              <Upload size={11} /> Comprovante
                            </button>
                            {role !== 'tenant' && (
                              <button onClick={() => markPaid(bill)}
                                className="flex items-center gap-1 text-xs bg-green-50 text-green-600 hover:bg-green-100 px-2.5 py-1.5 rounded-lg border border-green-200 font-medium">
                                <Check size={11} /> Confirmar
                              </button>
                            )}
                          </>
                        )}
                        {bill.status !== 'paid' && role === 'owner' && (
                          <button onClick={() => markPaid(bill)}
                            className="flex items-center gap-1 text-xs bg-green-50 text-green-600 hover:bg-green-100 px-2.5 py-1.5 rounded-lg border border-green-200 font-medium">
                            <Check size={11} /> Confirmar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredBills.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <p>Nenhuma conta neste período</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
