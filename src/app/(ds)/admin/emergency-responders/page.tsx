'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Siren, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { useRemoveResponder, useResponders, useSaveResponder } from '@/hooks/useEmergency';
import type { Responder } from '@/types/emergency';

// EM12/EM13: who gets emergency alerts. Tier 1 is alerted first; tier 2 when tier 1 has not
// acknowledged in time (Settings → Emergencies) or a responder escalates.

const select = 'h-10 rounded-lg border border-input bg-card px-3 text-sm';

export default function EmergencyRespondersPage() {
  const { data, isLoading, error } = useResponders();
  const save = useSaveResponder();
  const remove = useRemoveResponder();
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<1 | 2>(1);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Enter the staff member’s email');
    save.mutate(
      { email: email.trim().toLowerCase(), tier },
      { onSuccess: () => { toast.success('Responder saved'); setEmail(''); }, onError: (err) => toast.error(errorText(err)) },
    );
  };

  const update = (r: Responder, change: Partial<Pick<Responder, 'tier' | 'active'>>) =>
    save.mutate({ userId: r.userId, tier: change.tier ?? r.tier, active: change.active ?? r.active }, { onError: (err) => toast.error(errorText(err)) });

  const drop = (r: Responder) => {
    if (!window.confirm(`Remove ${r.firstName ?? r.email} from the responder roster?`)) return;
    remove.mutate(r.userId, { onSuccess: () => toast.success('Removed'), onError: (err) => toast.error(errorText(err)) });
  };

  const active = data?.filter((r) => r.active) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency responders"
        description={<>Staff who receive emergency alerts and can use the <Link href="/emergency" className="underline">emergency console</Link>. Admins can always open the console.</>}
      />
      {data && !active.some((r) => r.tier === 1) ? (
        <Notice tone="warning">Nobody is active in tier 1, so new alerts reach no one by email. They still appear in the console.</Notice>
      ) : null}

      <Section title="Add a responder" description="Doctors and admins with an active account.">
        <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="grid flex-1 gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Email</span>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@facility.rw" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">Tier</span>
            <select className={select} value={tier} onChange={(e) => setTier(Number(e.target.value) as 1 | 2)}>
              <option value={1}>1 – alerted first</option>
              <option value={2}>2 – escalation</option>
            </select>
          </label>
          <Button type="submit" disabled={save.isPending}>Add</Button>
        </form>
      </Section>

      <Section title="Roster">
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={3} />
        ) : !data?.length ? (
          <Empty icon={Siren}>No responders yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((r) => (
              <li key={r.userId} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900">{[r.firstName, r.lastName].filter(Boolean).join(' ') || r.email}</p>
                  <p className="text-xs text-muted-foreground">{r.email} · {r.userType.replace(/_/g, ' ')}</p>
                </div>
                <select className={select} value={r.tier} onChange={(e) => update(r, { tier: Number(e.target.value) as 1 | 2 })} aria-label="Tier">
                  <option value={1}>Tier 1</option>
                  <option value={2}>Tier 2</option>
                </select>
                <label className="flex items-center gap-2 text-xs">
                  <Switch checked={r.active} onCheckedChange={(v) => update(r, { active: v })} aria-label="On duty" /> {r.active ? 'Active' : 'Off'}
                </label>
                <Button type="button" variant="ghost" size="sm" onClick={() => drop(r)} aria-label="Remove">
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
