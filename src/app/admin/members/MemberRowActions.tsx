"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import type { MemberRole, MemberStatus } from "@/lib/types/database";

const ROLES: MemberRole[] = [
  "member",
  "chairperson",
  "secretary",
  "treasurer",
  "organizer",
  "admin",
];
const STATUSES: MemberStatus[] = ["active", "inactive", "suspended"];

export function MemberRowActions({
  memberId,
  role,
  status,
  isAdmin,
}: {
  memberId: string;
  role: MemberRole;
  status: MemberStatus;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [localRole, setLocalRole] = useState<MemberRole>(role);
  const [localStatus, setLocalStatus] = useState<MemberStatus>(status);
  const [localIsAdmin, setLocalIsAdmin] = useState<boolean>(isAdmin);

  function save() {
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      await supabase
        .from("members")
        .update({
          role: localRole,
          status: localStatus,
          is_admin: localIsAdmin,
        })
        .eq("id", memberId);
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Manage
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <select
        value={localRole}
        onChange={(e) => setLocalRole(e.target.value as MemberRole)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <select
        value={localStatus}
        onChange={(e) => setLocalStatus(e.target.value as MemberStatus)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <label className="flex items-center gap-1 text-xs text-slate-600">
        <input
          type="checkbox"
          checked={localIsAdmin}
          onChange={(e) => setLocalIsAdmin(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand-600"
        />
        Admin
      </label>
      <Button size="sm" onClick={save} loading={isPending}>
        Save
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setOpen(false)}
        disabled={isPending}
      >
        Cancel
      </Button>
    </div>
  );
}
