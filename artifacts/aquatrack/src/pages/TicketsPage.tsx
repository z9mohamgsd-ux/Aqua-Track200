import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ticketApi } from '@/services/api';
import type { Ticket } from '@/types';

const STATUS_BADGE: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  pending_close: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  escalated: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  closed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  archived: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500',
};

const STATUS_LABEL: Record<string, string> = {
  open: 'Open',
  pending_close: 'Pending Close',
  escalated: 'Escalated',
  closed: 'Closed',
  archived: 'Archived',
};

const PRIORITY_BADGE: Record<string, string> = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

type OwnerTab = 'admin' | 'user';

interface FilterState {
  status: string;
  priority: string;
  from_date: string;
  to_date: string;
  archived: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  status: 'all',
  priority: 'all',
  from_date: '',
  to_date: '',
  archived: false,
};

function TicketCard({ ticket, showOrigin = false, onClick }: {
  ticket: Ticket;
  showOrigin?: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 transition group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-foreground text-sm truncate">{ticket.subject}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[ticket.status]}`}>
              {STATUS_LABEL[ticket.status]}
            </span>
            {ticket.priority && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[ticket.priority] ?? ''}`}>
                {ticket.priority}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{ticket.description}</p>
          {showOrigin && (
            <p className="text-xs text-muted-foreground mt-0.5">
              From: <span className="font-medium">{ticket.user_email}</span>
              {ticket.created_by_role && (
                <span className="ml-2 text-xs text-muted-foreground/70">({ticket.created_by_role})</span>
              )}
            </p>
          )}
        </div>
        <p className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
          {new Date(ticket.updated_at).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}

function FilterBar({ filters, onChange }: { filters: FilterState; onChange: (f: FilterState) => void }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Filters</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Status</label>
          <select
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value })}
            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="pending_close">Pending Close</option>
            <option value="escalated">Escalated</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => onChange({ ...filters, priority: e.target.value })}
            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">From date</label>
          <input
            type="date"
            value={filters.from_date}
            onChange={(e) => onChange({ ...filters, from_date: e.target.value })}
            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">To date</label>
          <input
            type="date"
            value={filters.to_date}
            onChange={(e) => onChange({ ...filters, to_date: e.target.value })}
            className="w-full px-2 py-1.5 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={filters.archived}
            onChange={(e) => onChange({ ...filters, archived: e.target.checked })}
            className="rounded"
          />
          Show archived
        </label>
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="text-xs text-blue-500 hover:underline"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-2">
      <svg className="w-10 h-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <p className="text-sm">No tickets found</p>
    </div>
  );
}

export default function TicketsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.role === 'owner';
  const isAdmin = user?.role === 'admin';

  // Owner-specific state
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('user');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  // Shared state
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      if (isOwner) {
        const data = await ticketApi.list(token, {
          archived: filters.archived,
          status: filters.status,
          priority: filters.priority,
          from_date: filters.from_date,
          to_date: filters.to_date,
          role_filter: ownerTab,
        });
        setTickets(data);
      } else {
        const data = await ticketApi.list(token, { archived: showArchived });
        setTickets(data);
      }
      setError('');
    } catch {
      setError('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }, [token, isOwner, ownerTab, filters, showArchived]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      await ticketApi.create(token, subject.trim(), description.trim());
      setSubject('');
      setDescription('');
      setShowNew(false);
      load();
    } catch {
      setError('Failed to create ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const activeFilterCount = [
    filters.status !== 'all',
    filters.priority !== 'all',
    !!filters.from_date,
    !!filters.to_date,
    filters.archived,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col h-full p-6 space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isOwner ? 'All tickets — owner view' : isAdmin ? 'All tickets' : 'Your submitted tickets'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition
                ${showFilters ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950/30' : 'border-border text-muted-foreground hover:bg-muted'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M7 8h10M10 12h4M12 16h0" />
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
          {!isOwner && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="rounded"
              />
              Show archived
            </label>
          )}
          <button
            onClick={() => setShowNew(!showNew)}
            className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition"
          >
            + New Ticket
          </button>
        </div>
      </div>

      {/* ── Owner Tab Bar ── */}
      {isOwner && (
        <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
          {([
            { key: 'user', label: 'User Tickets' },
            { key: 'admin', label: 'Admin Tickets' },
          ] as { key: OwnerTab; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setOwnerTab(key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition
                ${ownerTab === key
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* ── Owner Filter Bar ── */}
      {isOwner && showFilters && (
        <FilterBar filters={filters} onChange={setFilters} />
      )}

      {/* ── New Ticket Form ── */}
      {showNew && (
        <form onSubmit={handleCreate} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-foreground">Create New Ticket</h2>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your issue in detail…"
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-sm font-medium transition"
            >
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ── Error ── */}
      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900">
          {error}
        </p>
      )}

      {/* ── Owner Section Header ── */}
      {isOwner && (
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {ownerTab === 'admin' ? 'Admin Tickets' : 'Individual User Tickets'}
          </h2>
          {!loading && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
              {tickets.length}
            </span>
          )}
        </div>
      )}

      {/* ── Ticket List ── */}
      {loading ? (
        <div className="flex items-center justify-center flex-1 text-muted-foreground text-sm">
          Loading tickets…
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3 overflow-y-auto flex-1">
          {tickets.map((t) => (
            <TicketCard
              key={t.id}
              ticket={t}
              showOrigin={isAdmin || isOwner}
              onClick={() => navigate(`/tickets/${t.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
