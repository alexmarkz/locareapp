import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/format';
import { Send, MessageSquare } from 'lucide-react';

export default function ChatPage() {
  const { currentUser, leases, messages, addMessage, markMessagesRead, properties, users } = useApp();
  const tid = currentUser!.tenantId;
  const uid = currentUser!.id;
  const role = currentUser!.role;

  const myLeases = leases.filter(l =>
    l.tenantId === tid && (role !== 'tenant' || l.tenantUserId === uid)
  );

  const [selectedLeaseId, setSelectedLeaseId] = useState(myLeases[0]?.id || '');
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const leaseMessages = messages
    .filter(m => m.leaseId === selectedLeaseId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  useEffect(() => {
    if (selectedLeaseId) markMessagesRead(selectedLeaseId, uid);
  }, [selectedLeaseId, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [leaseMessages.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !selectedLeaseId) return;
    addMessage({
      tenantId: tid,
      leaseId: selectedLeaseId,
      senderId: uid,
      senderName: currentUser!.name,
      senderRole: role,
      content: text.trim(),
    });
    setText('');
  };

  const getPropertyForLease = (leaseId: string) => {
    const lease = leases.find(l => l.id === leaseId);
    return lease ? properties.find(p => p.id === lease.propertyId) : null;
  };

  const unreadCount = (leaseId: string) =>
    messages.filter(m => m.leaseId === leaseId && !m.readBy.includes(uid)).length;

  const roleColors: Record<string, string> = {
    owner: 'bg-purple-100 text-purple-700',
    admin: 'bg-sky-100 text-sky-700',
    tenant: 'bg-green-100 text-green-700',
  };
  const roleLabels: Record<string, string> = {
    owner: 'Proprietário', admin: 'Admin', tenant: 'Inquilino',
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Chat</h2>
        <p className="text-sm text-gray-500">Comunicação registrada entre admin e inquilino</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex" style={{ height: '70vh', minHeight: '480px' }}>
        {/* Sidebar */}
        <div className="w-64 border-r border-gray-100 flex flex-col shrink-0">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Conversas</h3>
          </div>
          <div className="overflow-y-auto flex-1">
            {myLeases.length === 0 && (
              <div className="p-4 text-sm text-gray-400 text-center">Nenhum contrato ativo</div>
            )}
            {myLeases.map(lease => {
              const prop = getPropertyForLease(lease.id);
              const unread = unreadCount(lease.id);
              const active = lease.id === selectedLeaseId;
              const lastMsg = messages.filter(m => m.leaseId === lease.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
              return (
                <button
                  key={lease.id}
                  onClick={() => setSelectedLeaseId(lease.id)}
                  className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${active ? 'bg-sky-50 border-l-4 border-l-sky-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-800 truncate">{prop?.name || 'Imóvel'}</div>
                    {unread > 0 && (
                      <span className="ml-1 w-5 h-5 bg-sky-500 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <div className="text-xs text-gray-400 truncate mt-0.5">{lastMsg.senderName}: {lastMsg.content}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedLeaseId ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <div className="font-medium text-gray-800">{getPropertyForLease(selectedLeaseId)?.name}</div>
                <div className="text-xs text-gray-500">Conversa do contrato</div>
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {leaseMessages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <MessageSquare size={36} className="mb-2 opacity-30" />
                    <p className="text-sm">Nenhuma mensagem. Inicie a conversa!</p>
                  </div>
                )}
                {leaseMessages.map(msg => {
                  const isMe = msg.senderId === uid;
                  return (
                    <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0 mt-1">
                        {msg.senderName[0]}
                      </div>
                      <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-gray-500 font-medium">{isMe ? 'Você' : msg.senderName}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${roleColors[msg.senderRole]}`}>
                            {roleLabels[msg.senderRole]}
                          </span>
                        </div>
                        <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                          isMe ? 'bg-sky-500 text-white rounded-tr-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'
                        }`}>
                          {msg.content}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">{formatDateTime(msg.createdAt)}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <form onSubmit={send} className="p-4 border-t border-gray-100 flex gap-3">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Digite uma mensagem..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400"
                />
                <button type="submit" disabled={!text.trim()}
                  className="bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors flex-shrink-0">
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <MessageSquare size={40} className="mx-auto mb-2 opacity-30" />
                <p>Selecione uma conversa</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
