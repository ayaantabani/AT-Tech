import { useMemo, useState, type FormEvent } from 'react';
import { Inbox } from 'lucide-react';
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  SectionTitle,
} from '../components';
import { adminFetch } from '../lib/api';
import { formatDateTime } from '../lib/format';
import type { ContactMessage, MessagesResponse } from '../lib/types';
import { useAdminData } from '../lib/useAdminData';
import { Button } from '../../components/ui/Button';

interface MessageFilters {
  status: string;
  search: string;
  from: string;
  to: string;
}

const EMPTY_FILTERS: MessageFilters = { status: 'all', search: '', from: '', to: '' };

function EmailStatusBadge({ status }: { status: ContactMessage['email_status'] }) {
  const tone = status === 'sent' ? 'accent' : status === 'failed' ? 'danger' : 'warning';
  return <Badge tone={tone}>email {status}</Badge>;
}

export function MessagesPage() {
  const [filters, setFilters] = useState<MessageFilters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<MessageFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ContactMessage | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const params = useMemo(() => {
    const search = new URLSearchParams({ page: String(page), pageSize: '20' });
    if (filters.status !== 'all') search.set('status', filters.status);
    if (filters.search) search.set('search', filters.search);
    if (filters.from) search.set('from', filters.from);
    if (filters.to) search.set('to', filters.to);
    return search.toString();
  }, [filters, page]);

  const { state, reload } = useAdminData<MessagesResponse>(`/api/admin/messages?${params}`);

  const applyFilters = (event: FormEvent) => {
    event.preventDefault();
    setFilters({ ...draft, search: draft.search.trim() });
    setPage(1);
  };

  const resetFilters = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const toggleRead = async (message: ContactMessage) => {
    setBusyId(message.id);
    setActionError(null);
    try {
      await adminFetch(`/api/admin/messages/${message.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: !message.is_read }),
      });
      reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'The message could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteMessage = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete.id);
    setActionError(null);
    try {
      await adminFetch(`/api/admin/messages/${pendingDelete.id}`, { method: 'DELETE' });
      setPendingDelete(null);
      if (state.status === 'ready' && state.data.messages.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'The message could not be deleted.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Messages"
        description="Contact submissions stored in Supabase. Only the authorized admin can see them."
      />

      <form
        onSubmit={applyFilters}
        className="grid gap-3 rounded-card border border-line bg-panel p-4 shadow-soft md:grid-cols-[1fr_auto_auto_auto_auto]"
      >
        <input
          type="search"
          className="field"
          placeholder="Search name or subject"
          aria-label="Search messages"
          value={draft.search}
          onChange={(event) => setDraft({ ...draft, search: event.target.value })}
        />
        <select
          className="field"
          aria-label="Message status"
          value={draft.status}
          onChange={(event) => setDraft({ ...draft, status: event.target.value })}
        >
          <option value="all">All messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="email_sent">Email sent</option>
          <option value="email_failed">Email failed</option>
        </select>
        <input
          type="date"
          className="field"
          aria-label="From date"
          value={draft.from}
          onChange={(event) => setDraft({ ...draft, from: event.target.value })}
        />
        <input
          type="date"
          className="field"
          aria-label="To date"
          value={draft.to}
          onChange={(event) => setDraft({ ...draft, to: event.target.value })}
        />
        <div className="flex gap-2">
          <Button type="submit" size="md">
            Apply
          </Button>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            Reset
          </Button>
        </div>
      </form>

      {actionError ? (
        <p role="alert" className="rounded-btn border border-danger/25 bg-danger/[0.06] px-4 py-3 text-xs text-danger">
          {actionError}
        </p>
      ) : null}

      {state.status === 'loading' ? <LoadingBlock label="Loading messages…" /> : null}
      {state.status === 'error' ? (
        <ErrorBlock message={state.message} onRetry={reload} />
      ) : null}

      {state.status === 'ready' ? (
        state.data.messages.length === 0 ? (
          <EmptyState
            title="No messages found"
            description="New contact submissions will appear here. Try clearing the filters if you expected something."
            icon={Inbox}
          />
        ) : (
          <>
            <ul className="space-y-3">
              {state.data.messages.map((message) => {
                const expanded = expandedId === message.id;
                return (
                  <li
                    key={message.id}
                    className={`rounded-card border bg-panel shadow-soft transition-colors hover:border-accent/35 ${
                      message.is_read ? 'border-line' : 'border-accent/40 border-l-4 border-l-accent'
                    }`}
                  >
                    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {!message.is_read ? (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-accent"
                              aria-label="Unread"
                            />
                          ) : null}
                          <p className="truncate text-sm font-semibold">{message.subject}</p>
                          <EmailStatusBadge status={message.email_status} />
                          <Badge tone={message.is_read ? 'muted' : 'accent'}>
                            {message.is_read ? 'Read' : 'Unread'}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-[12.5px] text-muted">
                          {message.name} · {message.email}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-muted/80">
                          {formatDateTime(message.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-expanded={expanded}
                          onClick={() => setExpandedId(expanded ? null : message.id)}
                        >
                          {expanded ? 'Hide details' : 'View details'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          loading={busyId === message.id}
                          disabled={busyId !== null && busyId !== message.id}
                          onClick={() => void toggleRead(message)}
                        >
                          {message.is_read ? 'Mark unread' : 'Mark read'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busyId !== null}
                          onClick={() => setPendingDelete(message)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>

                    {expanded ? (
                      <div className="border-t border-line/70 px-5 py-4">
                        <dl className="grid gap-3 text-[13px] sm:grid-cols-2">
                          <div>
                            <dt className="text-muted">Email</dt>
                            <dd>
                              <a
                                href={`mailto:${message.email}`}
                                className="break-all text-accent underline decoration-accent/30 underline-offset-4"
                              >
                                {message.email}
                              </a>
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted">Submitted</dt>
                            <dd>{formatDateTime(message.created_at)}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">Project type</dt>
                            <dd>{message.project_type ?? 'Not provided'}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">Budget</dt>
                            <dd>{message.budget ?? 'Not provided'}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">Email delivery</dt>
                            <dd>
                              {message.email_status}
                              {message.email_error ? ` - ${message.email_error}` : ''}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted">Message ID</dt>
                            <dd className="break-all font-mono text-[10px]">{message.id}</dd>
                          </div>
                        </dl>
                        <div className="mt-4 whitespace-pre-wrap rounded-btn border border-line bg-canvas/50 p-4 text-[13px] leading-relaxed">
                          {message.message}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col gap-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
              <span>
                Page {state.data.pagination.page} of {state.data.pagination.totalPages} ·{' '}
                {state.data.pagination.total} messages
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= state.data.pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )
      ) : null}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this message?"
        description={`"${pendingDelete?.subject ?? ''}" from ${pendingDelete?.name ?? ''} will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete message"
        busy={busyId !== null}
        onConfirm={() => void deleteMessage()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
