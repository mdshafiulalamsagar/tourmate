import { useState } from 'react';

import type { UserProfile } from '@/features/auth/services/userService';
import { useAuthStore } from '@/features/auth/stores/authStore';
import type { Room } from '@/features/room/types/room';
import { useNotices } from '../hooks/useNotices';
import {
  deleteNotice,
  setNoticePinned,
} from '../services/noticeService';
import type { Notice } from '../types/notice';
import { formatNoticeTime } from '../utils/noticeFormat';
import { NoticeForm } from './NoticeForm';

interface NoticeScreenProps {
  room: Room;
  members: UserProfile[];
}

type FormState =
  | { mode: 'none' }
  | { mode: 'create' }
  | { mode: 'edit'; notice: Notice };

/**
 * Notice board section of a room.
 * - Any member can post a notice.
 * - The leader can pin/unpin notices.
 * - The author or the leader can edit/delete a notice.
 * Pinned notices are highlighted and sorted to the top.
 */
export function NoticeScreen({ room, members }: NoticeScreenProps) {
  const user = useAuthStore((state) => state.user);
  const { notices, loading, error } = useNotices(room.id);
  const [formState, setFormState] = useState<FormState>({ mode: 'none' });

  const isLeader = user?.uid === room.leaderId;
  const memberMap = new Map(members.map((member) => [member.uid, member]));

  async function handleTogglePin(notice: Notice) {
    try {
      await setNoticePinned(room.id, notice.id, !notice.pinned);
    } catch (err) {
      console.error('Failed to update pin state:', err);
    }
  }

  async function handleDelete(notice: Notice) {
    const confirmed = window.confirm(`Delete notice "${notice.title}"?`);
    if (!confirmed) return;
    try {
      await deleteNotice(room.id, notice.id);
    } catch (err) {
      console.error('Failed to delete notice:', err);
    }
  }

  return (
    <div className="space-y-6">
      {formState.mode === 'none' && user && (
        <button
          type="button"
          onClick={() => setFormState({ mode: 'create' })}
          className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary"
        >
          Post a notice
        </button>
      )}

      {formState.mode === 'create' && user && (
        <NoticeForm
          roomId={room.id}
          notice={null}
          createdBy={user.uid}
          onDone={() => setFormState({ mode: 'none' })}
          onCancel={() => setFormState({ mode: 'none' })}
        />
      )}

      {formState.mode === 'edit' && user && (
        <NoticeForm
          roomId={room.id}
          notice={formState.notice}
          createdBy={user.uid}
          onDone={() => setFormState({ mode: 'none' })}
          onCancel={() => setFormState({ mode: 'none' })}
        />
      )}

      <section>
        <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
          Notices
        </h3>

        <div className="mt-3 space-y-3">
          {loading && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Loading notices...
            </p>
          )}

          {error && (
            <p className="rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
              {error}
            </p>
          )}

          {!loading && !error && notices.length === 0 && (
            <div className="rounded-md border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                No notices yet. Post one to inform the group.
              </p>
            </div>
          )}

          {!loading && !error && notices.length > 0 && (
            <ul className="space-y-3">
              {notices.map((notice) => {
                const author = memberMap.get(notice.createdBy);
                const canEdit =
                  user?.uid === notice.createdBy || isLeader;
                const canDelete =
                  user?.uid === notice.createdBy || isLeader;

                return (
                  <NoticeCard
                    key={notice.id}
                    notice={notice}
                    authorName={
                      author?.displayName || author?.email || 'Unknown member'
                    }
                    canPin={isLeader}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    onTogglePin={() => handleTogglePin(notice)}
                    onEdit={() =>
                      setFormState({ mode: 'edit', notice })
                    }
                    onDelete={() => handleDelete(notice)}
                  />
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

interface NoticeCardProps {
  notice: Notice;
  authorName: string;
  canPin: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onTogglePin: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Single notice card.
 * Pinned notices are visually emphasized with a colored border and badge.
 */
function NoticeCard({
  notice,
  authorName,
  canPin,
  canEdit,
  canDelete,
  onTogglePin,
  onEdit,
  onDelete,
}: NoticeCardProps) {
  const timeLabel = formatNoticeTime(notice.createdAt);

  return (
    <li
      className={`rounded-md border p-4 shadow-sm ${
        notice.pinned
          ? 'border-brand-primary bg-brand-primary/5 dark:bg-brand-primary/10'
          : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {notice.pinned && (
              <span className="rounded-sm bg-brand-primary px-2 py-0.5 text-xs font-medium text-white">
                Pinned
              </span>
            )}
            <h4 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {notice.title}
            </h4>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm text-neutral-700 dark:text-neutral-300">
            {notice.body}
          </p>
          <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-500">
            {authorName}
            {timeLabel ? ` - ${timeLabel}` : ''}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 text-xs">
          {canPin && (
            <button
              type="button"
              onClick={onTogglePin}
              className={`rounded-sm border px-2 py-1 font-medium transition ${
                notice.pinned
                  ? 'border-brand-primary text-brand-primary hover:bg-brand-primary/10'
                  : 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
              }`}
            >
              {notice.pinned ? 'Unpin' : 'Pin'}
            </button>
          )}
          {canEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="text-neutral-600 hover:text-brand-primary dark:text-neutral-400"
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="text-status-error hover:underline"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </li>
  );
}