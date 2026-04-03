import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate, billTypeIcon, billTypeLabel, repairStatusLabel } from '../utils/format';
import { Building2, FileText, ClipboardList, MessageSquare, Wrench, Star, TrendingUp, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface DashboardProps {
  setPage: (p: string) => void;
}

export default function DashboardPage({ setPage }: DashboardProps) {
  const { currentUser, properties, leases, bills, repairs, messages, ratings, getTenantRatingAvg } = useApp();

  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  // Tenant-scoped data
  const myProps = properties.filter(p => p.tenantId === tid);
  const myLeases = leases.filter(l => l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid));
  const myBills = bills.filter(b => b.tenantId === tid && (role !== 'tenant' || myLeases.some(l => l.id === b.leaseId)));

  const activeLease = role === 'tenant' ? myLeases.find(l => l.status === 'active') : null;

  const currentMonthStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const currentBills = myBills.filter(b => b.month === currentMonthStr || b.status === 'overdue');

  const billStats = {
    paid: myBills.filter(b => b.status === 'paid').length,
    pending: myBills.filter(b => b.status === 'pending').length,
    overdue: myBills.filter(b => b.status === 'overdue').length,
  };

  const myRepairs = repairs.filter(r => r.tenantId === tid && (role !== 'tenant' || r.requestedBy === uid));
  const openRepairs = myRepairs.filter(r => r.status === 'open' || r.status === 'in_progress');

  const unreadMsgs = messages.filter(m => m.tenantId === tid && !m.readBy.includes(uid)).length;

  const tenantRating = role === 'tenant' ? getTenantRatingAvg(uid) : 0;
  const tenantRatingCount = role === 'tenant' ? ratings.filter(r => r.tenantUserId === uid).length : 0;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-sky-600 to-sky-500 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Olá, {currentUser!.name.split(' ')[0]}! 👋</h2>
            <p className="text-sky-100 mt-1">
              {role === 'owner' && `Você tem ${myProps.length} imóvel(is) cadastrado(s)`}
              {role === 'admin' && `Gerenciando ${myLeases.filter(l => l.status === 'active').length} contrato(s) ativo(s)`}
              {role === 'tenant' && activeLease ? `Contrato ativo até ${formatDate(activeLease.endDate)}` : role === 'tenant' ? 'Sem contrato ativo' : ''}
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end">
            <div className="text-sky-200 text-sm">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {role !== 'tenant' && (
          <StatCard
            icon={<Building2 className="text-sky-600" size={22} />}
            bg="bg-sky-50"
            label="Imóveis"
            value={myProps.length}
            sub={`${myProps.filter(p => p.status === 'rented').length} alugados`}
            onClick={() => setPage('properties')}
          />
        )}
        <StatCard
          icon={<FileText className="text-indigo-600" size={22} />}
          bg="bg-indigo-50"
          label="Contratos"
          value={myLeases.filter(l => l.status === 'active').length}
          sub="ativos"
          onClick={() => setPage('leases')}
        />
        <StatCard
          icon={<AlertTriangle className="text-red-500" size={22} />}
          bg="bg-red-50"
          label="Contas Vencidas"
          value={billStats.overdue}
          sub={`${billStats.pending} pendentes`}
          onClick={() => setPage('bills')}
        />
        <StatCard
          icon={<Wrench className="text-orange-600" size={22} />}
          bg="bg-orange-50"
          label="Reparos Abertos"
          value={openRepairs.length}
          sub="solicitações"
          onClick={() => setPage('repairs')}
        />
        {unreadMsgs > 0 && (
          <StatCard
            icon={<MessageSquare className="text-green-600" size={22} />}
            bg="bg-green-50"
            label="Mensagens"
            value={unreadMsgs}
            sub="não lidas"
            onClick={() => setPage('chat')}
          />
        )}
        {role === 'tenant' && tenantRatingCount > 0 && (
          <StatCard
            icon={<Star className="text-yellow-500" size={22} />}
            bg="bg-yellow-50"
            label="Sua Avaliação"
            value={`${tenantRating.toFixed(1)}★`}
            sub={`${tenantRatingCount} avaliação(ões)`}
            onClick={() => setPage('ratings')}
          />
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bills Overview */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <ClipboardList size={18} className="text-sky-600" />
              Contas do Mês
            </h3>
            <button onClick={() => setPage('bills')} className="text-xs text-sky-600 hover:underline font-medium">Ver todas</button>
          </div>

          {/* Status bar */}
          <div className="flex gap-3 mb-4">
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" /> Pagas: {billStats.paid}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" /> Pendentes: {billStats.pending}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" /> Vencidas: {billStats.overdue}
            </div>
          </div>

          <div className="space-y-3">
            {currentBills.slice(0, 5).map(bill => (
              <div key={bill.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{billTypeIcon(bill.type)}</span>
                  <div>
                    <div className="text-sm font-medium text-gray-800">{billTypeLabel(bill.type)}</div>
                    <div className="text-xs text-gray-400">Vence {formatDate(bill.dueDate)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">{formatCurrency(bill.amount)}</span>
                  <BillStatusBadge status={bill.status} />
                </div>
              </div>
            ))}
            {currentBills.length === 0 && (
              <div className="py-6 text-center text-gray-400 text-sm">Nenhuma conta neste mês</div>
            )}
          </div>
        </div>

        {/* Repairs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Wrench size={18} className="text-orange-500" />
              Reparos Recentes
            </h3>
            <button onClick={() => setPage('repairs')} className="text-xs text-sky-600 hover:underline font-medium">Ver todos</button>
          </div>
          <div className="space-y-3">
            {myRepairs.slice(0, 5).map(r => (
              <div key={r.id} className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 truncate">{r.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{r.requestedByName} · {formatDate(r.createdAt)}</div>
                </div>
                <RepairStatusBadge status={r.status} />
              </div>
            ))}
            {myRepairs.length === 0 && (
              <div className="py-6 text-center text-gray-400 text-sm">Nenhuma solicitação</div>
            )}
          </div>
        </div>
      </div>

      {/* Revenue (owner/admin only) */}
      {role !== 'tenant' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-green-600" />
            Resumo Financeiro
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-700">
                {formatCurrency(myLeases.filter(l => l.status === 'active').reduce((s, l) => s + l.rentValue, 0))}
              </div>
              <div className="text-xs text-green-600 font-medium mt-1">Receita Mensal</div>
            </div>
            <div className="bg-yellow-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">
                {formatCurrency(myBills.filter(b => b.status === 'pending').reduce((s, b) => s + b.amount, 0))}
              </div>
              <div className="text-xs text-yellow-600 font-medium mt-1">A Pagar (Pendente)</div>
            </div>
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-red-700">
                {formatCurrency(myBills.filter(b => b.status === 'overdue').reduce((s, b) => s + b.amount, 0))}
              </div>
              <div className="text-xs text-red-600 font-medium mt-1">Em Atraso</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, bg, label, value, sub, onClick }: {
  icon: React.ReactNode; bg: string; label: string;
  value: string | number; sub: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-left hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-sm font-medium text-gray-600">{label}</div>
      <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
    </button>
  );
}

export function BillStatusBadge({ status }: { status: string }) {
  if (status === 'paid') return (
    <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
      <CheckCircle size={11} /> Pago
    </span>
  );
  if (status === 'pending') return (
    <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
      <Clock size={11} /> Pendente
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
      <AlertTriangle size={11} /> Vencido
    </span>
  );
}

export function RepairStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${map[status] || 'bg-gray-100 text-gray-700'}`}>
      {repairStatusLabel(status)}
    </span>
  );
}
