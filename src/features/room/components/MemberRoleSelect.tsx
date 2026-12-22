import { useState, type ChangeEvent } from 'react';

import { updateMemberRole } from '../services/roomService';
import type { MemberRole } from '../types/room';

interface MemberRoleSelectProps {
  roomId: string;
  userId: string;
  currentRole: MemberRole;
}

// Roles the leader can assign to other members.
// The leader role itself is fixed and never reassigned here.
const ROLE_OPTIONS: MemberRole[] = ['treasurer', 'planner', 'member'];

/**
 * Dropdown that lets the room leader change another member's role.
 * Shows a small inline error if the update fails.
 */
export function MemberRoleSelect({
  roomId,
  userId,
  currentRole,
}: MemberRoleSelectProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextRole = event.target.value as MemberRole;
    setError(null);
    setSaving(true);
    try {
      await updateMemberRole(roomId, userId, nextRole);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update role.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        value={currentRole}
        onChange={handleChange}
        disabled={saving}
        className="rounded-sm border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-900 outline-none focus:border-brand-primary disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
      >
        {ROLE_OPTIONS.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-status-error">{error}</span>}
    </div>
  );
}