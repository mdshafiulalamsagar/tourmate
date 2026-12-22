import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useAuthStore } from '@/features/auth/stores/authStore';
import { BudgetScreen } from '@/features/budget/components/BudgetScreen';
import { ChecklistScreen } from '@/features/checklist/components/ChecklistScreen';
import { ItineraryScreen } from '@/features/itinerary/components/ItineraryScreen';
import { NoticeScreen } from '@/features/notice/components/NoticeScreen';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { useRoom } from '../hooks/useRoom';
import { useRoomMembers } from '../hooks/useRoomMembers';
import { deleteRoom } from '../services/roomService';
import type { MemberRole } from '../types/room';
import { EditRoomForm } from './EditRoomForm';
import { MemberRoleSelect } from './MemberRoleSelect';

/**
 * Formats a Firestore Timestamp into a readable date string.
 * Handles values that may not yet be resolved (e.g. serverTimestamp).
 */
function formatRoomDate(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const date = (value as { toDate: () => Date }).toDate();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return '-';
}

/**
 * Returns a capitalized label for a member role.
 */
function formatRole(role: MemberRole | undefined): string {
  if (!role) return 'Member';
  return role.charAt(0).toUpperCase() + role.slice(1);
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Returns a short countdown label describing the tour status
 * relative to the current date.
 */
function getCountdownLabel(startValue: unknown, endValue: unknown): string {
  if (!startValue || !endValue) return '';
  if (typeof startValue !== 'object' || typeof endValue !== 'object') return '';

  const startObj = startValue as { toDate?: () => Date };
  const endObj = endValue as { toDate?: () => Date };
  if (
    typeof startObj.toDate !== 'function' ||
    typeof endObj.toDate !== 'function'
  ) {
    return '';
  }

  const start = startObj.toDate();
  const end = endObj.toDate();
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDay = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  if (today < startDay) {
    const days = Math.ceil(
      (startDay.getTime() - today.getTime()) / MS_PER_DAY,
    );
    return days === 1 ? 'Starts tomorrow' : `Starts in ${days} days`;
  }

  if (today > endDay) return 'Tour completed';

  const totalDays =
    Math.round((endDay.getTime() - startDay.getTime()) / MS_PER_DAY) + 1;
  const currentDay =
    Math.round((today.getTime() - startDay.getTime()) / MS_PER_DAY) + 1;
  return `Ongoing - Day ${currentDay} of ${totalDays}`;
}

type TabKey = 'overview' | 'budget' | 'itinerary' | 'notice' | 'checklist';

/**
 * Room detail screen.
 * Shows the room header, countdown, leader actions, tab navigation,
 * and the active tab's content.
 */
export function RoomDetailScreen() {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();
  const user = useAuthStore((state) => state.user);
  const { room, loading, error } = useRoom(roomId);
  const { members, loading: membersLoading } = useRoomMembers(
    room?.memberIds,
  );
  const [tab, setTab] = useState<TabKey>('overview');
  const [copied, setCopied] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-light p-6 dark:bg-surface-dark">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Loading room...
        </p>
      </main>
    );
  }

  if (error || !room) {
    return (
      <main className="min-h-screen bg-surface-light p-6 dark:bg-surface-dark">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="text-sm font-medium text-brand-primary hover:underline"
            >
              Back to rooms
            </Link>
            <ThemeToggle />
          </div>
          <p className="mt-4 rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
            {error ?? 'Room not found.'}
          </p>
        </div>
      </main>
    );
  }

  const isLeader = user?.uid === room.leaderId;
  const isMember = user ? room.memberIds.includes(user.uid) : false;

  if (!isMember) {
    return (
      <main className="min-h-screen bg-surface-light p-6 dark:bg-surface-dark">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="text-sm font-medium text-brand-primary hover:underline"
            >
              Back to rooms
            </Link>
            <ThemeToggle />
          </div>
          <p className="mt-4 rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
            You do not have access to this room.
          </p>
        </div>
      </main>
    );
  }

  // Capture non-null room fields so nested handlers keep strict typing.
  const currentRoom = room;
  const currentRoomId = currentRoom.id;
  const currentRoomName = currentRoom.name;
  const inviteCode = currentRoom.inviteCode;

  async function handleCopyInviteCode() {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (copyError) {
      console.error('Failed to copy invite code:', copyError);
    }
  }

  async function handleDeleteRoom() {
    const confirmed = window.confirm(
      `Delete room "${currentRoomName}" and all its budget, roadmap, notice, and checklist data? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setActionError(null);
    try {
      await deleteRoom(currentRoomId, inviteCode);
      navigate('/');
    } catch (deleteError) {
      setActionError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Could not delete the room.',
      );
    } finally {
      setDeleting(false);
    }
  }

  const countdownLabel = getCountdownLabel(
    currentRoom.startDate,
    currentRoom.endDate,
  );

  return (
    <main className="min-h-screen bg-surface-light p-6 dark:bg-surface-dark">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="text-sm font-medium text-brand-primary hover:underline"
          >
            Back to rooms
          </Link>
          <ThemeToggle />
        </div>

        <header className="mt-4 rounded-md border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                {currentRoom.name}
              </h1>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {currentRoom.destination}
              </p>
              <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-500">
                {formatRoomDate(currentRoom.startDate)} -{' '}
                {formatRoomDate(currentRoom.endDate)}
              </p>
              {countdownLabel && (
                <p className="mt-2 text-sm font-medium text-brand-primary">
                  {countdownLabel}
                </p>
              )}
            </div>
            <div className="rounded-sm bg-neutral-100 px-3 py-2 text-right dark:bg-neutral-800">
              <p className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Invite code
              </p>
              <div className="mt-1 flex items-center justify-end gap-2">
                <p className="font-mono text-lg text-neutral-900 dark:text-neutral-100">
                  {currentRoom.inviteCode}
                </p>
                <button
                  type="button"
                  onClick={handleCopyInviteCode}
                  className="rounded-sm border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-200 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-700"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {isLeader && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setShowEditForm(true)}
                className="rounded-sm border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                Edit room
              </button>
              <button
                type="button"
                onClick={handleDeleteRoom}
                disabled={deleting}
                className="rounded-sm border border-status-error px-3 py-1.5 text-xs font-medium text-status-error transition hover:bg-status-error/10 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete room'}
              </button>
            </div>
          )}

          {actionError && (
            <p className="mt-3 rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
              {actionError}
            </p>
          )}
        </header>

        {showEditForm && isLeader && (
          <div className="mt-4">
            <EditRoomForm
              room={currentRoom}
              onDone={() => setShowEditForm(false)}
              onCancel={() => setShowEditForm(false)}
            />
          </div>
        )}

        <nav className="mt-6 flex flex-wrap border-b border-neutral-200 dark:border-neutral-800">
          <TabButton
            active={tab === 'overview'}
            onClick={() => setTab('overview')}
          >
            Overview
          </TabButton>
          <TabButton
            active={tab === 'itinerary'}
            onClick={() => setTab('itinerary')}
          >
            Roadmap
          </TabButton>
          <TabButton
            active={tab === 'budget'}
            onClick={() => setTab('budget')}
          >
            Budget
          </TabButton>
          <TabButton
            active={tab === 'notice'}
            onClick={() => setTab('notice')}
          >
            Notice
          </TabButton>
          <TabButton
            active={tab === 'checklist'}
            onClick={() => setTab('checklist')}
          >
            Checklist
          </TabButton>
        </nav>

        <div className="mt-6">
          {tab === 'overview' && (
            <section>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Members
              </h2>

              <div className="mt-3 rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                {membersLoading && (
                  <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
                    Loading members...
                  </p>
                )}

                {!membersLoading && members.length === 0 && (
                  <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
                    No members yet.
                  </p>
                )}

                {!membersLoading && members.length > 0 && (
                  <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {members.map((member) => {
                      const role =
                        currentRoom.memberRoles[member.uid] ?? 'member';
                      const canEditRole =
                        isLeader && member.uid !== currentRoom.leaderId;

                      return (
                        <li
                          key={member.uid}
                          className="flex items-center justify-between gap-4 p-4"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                              {member.displayName || 'Unnamed user'}
                              {member.uid === user?.uid && (
                                <span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-neutral-600 dark:text-neutral-400">
                              {member.email || '-'}
                            </p>
                          </div>

                          <div>
                            {canEditRole ? (
                              <MemberRoleSelect
                                roomId={currentRoom.id}
                                userId={member.uid}
                                currentRole={role}
                              />
                            ) : (
                              <span className="rounded-sm bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                {formatRole(role)}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          )}

          {tab === 'itinerary' && <ItineraryScreen room={currentRoom} />}
          {tab === 'budget' && (
            <BudgetScreen room={currentRoom} members={members} />
          )}
          {tab === 'notice' && (
            <NoticeScreen room={currentRoom} members={members} />
          )}
          {tab === 'checklist' && <ChecklistScreen room={currentRoom} />}
        </div>
      </div>
    </main>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: string;
}

/**
 * Underlined tab button used inside the room detail navigation.
 */
function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
        active
          ? 'border-brand-primary text-brand-primary'
          : 'border-transparent text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
      }`}
    >
      {children}
    </button>
  );
}