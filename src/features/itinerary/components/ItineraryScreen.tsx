import { useState, type DragEvent } from 'react';

import { useAuthStore } from '@/features/auth/stores/authStore';
import type { Room } from '@/features/room/types/room';
import { formatCurrency } from '@/shared/utils/format';
import { useSpots } from '../hooks/useSpots';
import {
  deleteSpot,
  reorderSpots,
  setSpotCompleted,
} from '../services/itineraryService';
import type { Spot } from '../types/spot';
import { formatPlannedAt } from '../utils/spotFormat';
import { SpotForm } from './SpotForm';

interface ItineraryScreenProps {
  room: Room;
}

type FormState =
  | { mode: 'none' }
  | { mode: 'create' }
  | { mode: 'edit'; spot: Spot };

/**
 * Roadmap section of a room.
 * Shows a timeline of spots ordered by the planner.
 * Completed spots are marked with a check and dimmed.
 * Only leader and planner can add, edit, complete, delete, or reorder spots.
 */
export function ItineraryScreen({ room }: ItineraryScreenProps) {
  const user = useAuthStore((state) => state.user);
  const { spots, loading, error } = useSpots(room.id);
  const [formState, setFormState] = useState<FormState>({ mode: 'none' });
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const role = user ? room.memberRoles[user.uid] : undefined;
  const canManage = role === 'leader' || role === 'planner';

  const completedCount = spots.filter((s) => s.completed).length;
  const totalCount = spots.length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // Next order value for newly created spots.
  const nextOrder =
    spots.length === 0
      ? 0
      : Math.max(...spots.map((spot) => spot.order)) + 1;

  async function handleToggleComplete(spot: Spot) {
    try {
      await setSpotCompleted(room.id, spot.id, !spot.completed);
    } catch (err) {
      console.error('Failed to update spot completion:', err);
    }
  }

  async function handleDelete(spot: Spot) {
    const confirmed = window.confirm(`Delete "${spot.name}" from the plan?`);
    if (!confirmed) return;
    try {
      await deleteSpot(room.id, spot.id);
    } catch (err) {
      console.error('Failed to delete spot:', err);
    }
  }

  /**
   * Persists a new ordering of spots to Firestore.
   */
  async function persistOrder(ordered: Spot[]) {
    try {
      await reorderSpots(
        room.id,
        ordered.map((item) => item.id),
      );
    } catch (err) {
      console.error('Failed to reorder spots:', err);
    }
  }

  /**
   * Moves a spot up or down by one position using the Up / Down buttons.
   */
  function handleMoveBy(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= spots.length) return;

    const next = [...spots];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    void persistOrder(next);
  }

  function handleDragStart(
    event: DragEvent<HTMLDivElement>,
    index: number,
  ) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
    setDraggedIndex(index);
  }

  function handleDragOver(
    event: DragEvent<HTMLLIElement>,
    targetIndex: number,
  ) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDragOverIndex(targetIndex);
  }

  function handleDrop(
    event: DragEvent<HTMLLIElement>,
    targetIndex: number,
  ) {
    event.preventDefault();

    const rawIndex =
      draggedIndex ?? Number(event.dataTransfer.getData('text/plain'));
    setDraggedIndex(null);
    setDragOverIndex(null);

    if (!Number.isFinite(rawIndex)) return;
    if (rawIndex === targetIndex) return;
    if (rawIndex < 0 || rawIndex >= spots.length) return;

    const next = [...spots];
    const [moved] = next.splice(rawIndex, 1);
    next.splice(targetIndex, 0, moved);
    void persistOrder(next);
  }

  function handleDragEnd() {
    setDraggedIndex(null);
    setDragOverIndex(null);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Progress
            </p>
            <p className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {completedCount} of {totalCount} spots completed
            </p>
          </div>
          <span className="text-2xl font-semibold text-brand-primary">
            {progressPercent}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800">
          <div
            className="h-full bg-brand-primary transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      {canManage && formState.mode === 'none' && (
        <button
          type="button"
          onClick={() => setFormState({ mode: 'create' })}
          className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary"
        >
          Add spot
        </button>
      )}

      {formState.mode === 'create' && user && (
        <SpotForm
          roomId={room.id}
          spot={null}
          nextOrder={nextOrder}
          createdBy={user.uid}
          onDone={() => setFormState({ mode: 'none' })}
          onCancel={() => setFormState({ mode: 'none' })}
        />
      )}

      {formState.mode === 'edit' && user && (
        <SpotForm
          roomId={room.id}
          spot={formState.spot}
          nextOrder={nextOrder}
          createdBy={user.uid}
          onDone={() => setFormState({ mode: 'none' })}
          onCancel={() => setFormState({ mode: 'none' })}
        />
      )}

      <section>
        <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
          Roadmap
        </h3>

        {canManage && spots.length > 1 && (
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
            Use the drag handle or Up and Down buttons to reorder spots.
          </p>
        )}

        <div className="mt-3">
          {loading && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Loading spots...
            </p>
          )}

          {error && (
            <p className="rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
              {error}
            </p>
          )}

          {!loading && !error && spots.length === 0 && (
            <div className="rounded-md border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                No spots planned yet.
                {canManage
                  ? ' Add the first spot to start the roadmap.'
                  : ' The planner will add spots soon.'}
              </p>
            </div>
          )}

          {!loading && spots.length > 0 && (
            <ol className="relative space-y-4 border-l-2 border-neutral-200 pl-6 dark:border-neutral-800">
              {spots.map((spot, index) => (
                <SpotItem
                  key={spot.id}
                  spot={spot}
                  index={index}
                  total={spots.length}
                  canManage={canManage}
                  isDragging={draggedIndex === index}
                  isDragOver={
                    dragOverIndex === index && draggedIndex !== index
                  }
                  onEdit={() => setFormState({ mode: 'edit', spot })}
                  onDelete={() => handleDelete(spot)}
                  onToggleComplete={() => handleToggleComplete(spot)}
                  onMoveUp={() => handleMoveBy(index, -1)}
                  onMoveDown={() => handleMoveBy(index, 1)}
                  onDragStart={(event) => handleDragStart(event, index)}
                  onDragOver={(event) => handleDragOver(event, index)}
                  onDrop={(event) => handleDrop(event, index)}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}

interface SpotItemProps {
  spot: Spot;
  index: number;
  total: number;
  canManage: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: DragEvent<HTMLLIElement>) => void;
  onDrop: (event: DragEvent<HTMLLIElement>) => void;
  onDragEnd: () => void;
}

/**
 * Single spot entry in the roadmap timeline.
 * Displays a completion indicator on the timeline and dims completed spots.
 */
function SpotItem({
  spot,
  index,
  total,
  canManage,
  isDragging,
  isDragOver,
  onEdit,
  onDelete,
  onToggleComplete,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: SpotItemProps) {
  const plannedLabel = formatPlannedAt(spot.plannedAt);

  return (
    <li
      className="relative"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Timeline dot. Sits on the left border of the list. */}
      <span
        className={`absolute -left-[33px] top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
          spot.completed
            ? 'border-status-success bg-status-success text-white'
            : 'border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
        }`}
        aria-hidden="true"
      >
        {spot.completed && (
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-3 w-3"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.3 3.3 6.8-6.8a1 1 0 011.4 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </span>

      <article
        className={`rounded-md border bg-white p-4 shadow-sm transition ${
          isDragging
            ? 'border-brand-primary opacity-60'
            : isDragOver
              ? 'border-brand-primary ring-2 ring-brand-primary/30'
              : spot.completed
                ? 'border-neutral-200 opacity-70 dark:border-neutral-800'
                : 'border-neutral-200 dark:border-neutral-800'
        } dark:bg-neutral-900`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h4
              className={`text-base font-semibold ${
                spot.completed
                  ? 'text-neutral-500 line-through dark:text-neutral-500'
                  : 'text-neutral-900 dark:text-neutral-100'
              }`}
            >
              {spot.name}
            </h4>
            {spot.location && (
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {spot.location}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-500">
              {plannedLabel && <span>{plannedLabel}</span>}
              {spot.estimatedCost !== null && (
                <span>{formatCurrency(spot.estimatedCost)}</span>
              )}
              {spot.completed && <span>Completed</span>}
            </div>
            {spot.notes && (
              <p className="mt-2 whitespace-pre-line text-sm text-neutral-700 dark:text-neutral-300">
                {spot.notes}
              </p>
            )}
          </div>

          {canManage && (
            <div className="flex flex-col items-end gap-1 text-xs">
              <button
                type="button"
                onClick={onToggleComplete}
                className={`rounded-sm border px-2 py-1 font-medium transition ${
                  spot.completed
                    ? 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
                    : 'border-status-success text-status-success hover:bg-status-success/10'
                }`}
              >
                {spot.completed ? 'Undo' : 'Mark done'}
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="text-neutral-600 hover:text-brand-primary dark:text-neutral-400"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="text-status-error hover:underline"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {canManage && total > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-3 text-xs dark:border-neutral-800">
            <span className="text-neutral-500 dark:text-neutral-400">
              Reorder:
            </span>
            <div
              draggable
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              className="cursor-grab select-none rounded-sm border border-neutral-300 px-2 py-1 font-medium text-neutral-700 active:cursor-grabbing dark:border-neutral-700 dark:text-neutral-300"
              title="Drag to reorder"
            >
              Drag
            </div>
            <button
              type="button"
              onClick={onMoveUp}
              disabled={index === 0}
              className="rounded-sm border border-neutral-300 px-2 py-1 font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Up
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={index === total - 1}
              className="rounded-sm border border-neutral-300 px-2 py-1 font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Down
            </button>
          </div>
        )}
      </article>
    </li>
  );
}