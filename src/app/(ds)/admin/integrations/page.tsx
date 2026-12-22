'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { KeyRound, Plug, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, ReasonDialog, SELECT, day, fieldProps, type FieldErrors } from '@/components/coordination/shared';
import { useAuth } from '@/lib/api/auth';
import { useCoordinationMutation, usePartners } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import { PARTNER_KINDS, type Partner, type PartnerChannel, type PartnerInput, type PartnerKind } from '@/types/coordination';

// CC09, CC12, CC13: the register of approved outside partners. An admin records a partner as a
// draft; only a super admin, with the signed agreement's reference and their password, makes it
// active. The secret is a server setting: this page only names it, and never shows or takes a value.

type Form = { kind: PartnerKind; name: string; channel: PartnerChannel; endpoint: string; secretEnv: string; contactPhone: string };
const EMPTY: Form = { kind: 'insurance_eligibility', name: '', channel: 'api', endpoint: '', secretEnv: '', contactPhone: '' };

const validate = (f: Form): FieldErrors => {
  const e: FieldErrors = {};
  if (f.name.trim().length < 2) e.name = 'Give the partner’s name.';
  if (f.channel === 'phone' && f.kind !== 'emergency_dispatch') e.channel = 'Only emergency responders can be reached by phone.';
  if (f.channel === 'phone' && !f.contactPhone.trim()) e.contactPhone = 'A phone partner needs its phone number.';
  if (f.endpoint.trim() && !/^https:\/\/\S+$/.test(f.endpoint.trim())) e.endpoint = 'The address must start with https://';
  if (f.secretEnv.trim() && !/^[A-Z][A-Z0-9_]{2,99}$/.test(f.secretEnv.trim())) e.secretEnv = 'Use capitals, digits and _ only, like PARTNER_X_SECRET.';
  return e;
};

const toInput = (f: Form): PartnerInput => ({
  name: f.name.trim(),
  channel: f.channel,
  endpoint: f.endpoint.trim() || null,
  secretEnv: f.secretEnv.trim() || null,
  contactPhone: f.contactPhone.trim() || null,
});

const connectionChanged = (p: Partner, f: Form) =>
  f.channel !== p.channel ||
  (f.endpoint.trim() || null) !== p.endpoint ||
  (f.secretEnv.trim() || null) !== p.secretEnv ||
  (f.contactPhone.trim() || null) !== p.contactPhone;

export default function IntegrationsPage() {
  const { user } = useAuth();
  const isSuper = user?.userType === 'super_admin';
  const [kind, setKind] = useState<PartnerKind | ''>('');
  const { data, isLoading, error } = usePartners(kind || undefined);
  const [editing, setEditing] = useState<Partner | 'new' | null>(null);
  const [suspending, setSuspending] = useState<Partner | null>(null);
  const [activating, setActivating] = useState<Partner | null>(null);
  const suspend = useCoordinationMutation(({ partnerId, reason }: { partnerId: string; reason: string }) => CC.suspendPartner(partnerId, reason));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Outside partners"
        description="Insurers’ eligibility services, identity providers and emergency responders IsanoMed may contact. Only active partners are used."
        actions={<Button onClick={() => setEditing('new')}><Plus /> Register a partner</Button>}
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-60 space-y-1">
          <label htmlFor="partner-kind-filter" className="block text-sm font-medium text-slate-700">Kind</label>
          <select id="partner-kind-filter" className={SELECT} value={kind} onChange={(e) => setKind(e.target.value as PartnerKind | '')}>
            <option value="">All kinds</option>
            {Object.entries(PARTNER_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {!isSuper ? <Notice tone="info">Only a super admin can make a partner active. You can register partners and suspend them.</Notice> : null}

      {isLoading ? <Loading rows={4} /> : error || !data ? (
        <Notice tone="error">{errorText(error, 'Partners could not be loaded.')}</Notice>
      ) : !data.length ? (
        <Empty icon={Plug}>No partners registered{kind ? ' of this kind' : ''}.</Empty>
      ) : (
        <Section flush title="Partners" description={`${data.length} partner(s)`}>
          <ul className="divide-y divide-border">
            {data.map((p) => (
              <li key={p.partnerId} className="space-y-2 px-5 py-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      {p.name} <StatusBadge value={p.status} />
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {PARTNER_KINDS[p.kind]} · {p.channel === 'phone' ? `By phone: ${p.contactPhone ?? '—'}` : `API: ${p.endpoint ?? 'no address yet'}`}
                      {p.channel === 'api' && p.contactPhone ? ` · phone ${p.contactPhone}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(p)}>Edit</Button>
                    {p.status !== 'active' && isSuper ? <Button size="sm" onClick={() => setActivating(p)}>Activate</Button> : null}
                    {p.status !== 'suspended' ? <Button size="sm" variant="outline" onClick={() => setSuspending(p)}>Suspend</Button> : null}
                  </div>
                </div>
                {p.channel === 'api' ? (
                  <p className="flex flex-wrap items-center gap-2 text-xs">
                    <KeyRound className="size-3.5 text-muted-foreground" aria-hidden />
                    <span>Secret setting: <span className="font-mono">{p.secretEnv ?? 'not named'}</span></span>
                    {p.secretEnv ? (
                      p.secretConfigured ? (
                        <span className="font-medium text-emerald-700">✓ set on the server</span>
                      ) : (
                        <span className="font-medium text-rose-700">✗ secret not set on the server — calls will not work until it is</span>
                      )
                    ) : null}
                  </p>
                ) : null}
                {p.agreementReference ? (
                  <p className="text-xs text-muted-foreground">Agreement {p.agreementReference}, approved {day(p.agreementApprovedAt)}</p>
                ) : null}
                {p.statusReason ? <p className="text-xs text-slate-700">{p.status === 'suspended' ? 'Suspended: ' : 'Note: '}{p.statusReason}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {editing ? <PartnerDialog partner={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
      {activating ? <ActivateDialog partner={activating} onClose={() => setActivating(null)} /> : null}
      <ReasonDialog
        open={!!suspending}
        onOpenChange={(o) => !o && setSuspending(null)}
        title={suspending ? `Suspend ${suspending.name}` : ''}
        description="IsanoMed stops contacting this partner at once. A super admin must approve it again to restart."
        submitLabel="Suspend"
        destructive
        onConfirm={async (reason) => {
          if (!suspending) return;
          await suspend.mutateAsync({ partnerId: suspending.partnerId, reason });
          toast.success('Partner suspended');
        }}
      />
    </div>
  );
}

function PartnerDialog({ partner, onClose }: { partner: Partner | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(
    partner
      ? { kind: partner.kind, name: partner.name, channel: partner.channel, endpoint: partner.endpoint ?? '', secretEnv: partner.secretEnv ?? '', contactPhone: partner.contactPhone ?? '' }
      : EMPTY,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const save = useCoordinationMutation((f: Form) => (partner ? CC.updatePartner(partner.partnerId, toInput(f)) : CC.createPartner({ ...toInput(f), kind: f.kind })));
  const set = (patch: Partial<Form>) => setForm((s) => ({ ...s, ...patch }));
  const backToDraft = partner?.status === 'active' && connectionChanged(partner, form);

  const submit = async () => {
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      await save.mutateAsync(form);
      toast.success(partner ? (backToDraft ? 'Saved. The partner is back in draft.' : 'Partner saved') : 'Partner registered as a draft');
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={partner ? `Edit ${partner.name}` : 'Register a partner'}
      description={partner ? undefined : 'It starts as a draft. A super admin makes it active once the agreement is signed.'}
      submitLabel={partner ? 'Save' : 'Register'}
      busy={save.isPending}
      error={error}
      onSubmit={submit}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="p-kind" label="Kind" hint={partner ? 'The kind cannot be changed.' : undefined}>
          <select {...fieldProps('p-kind', undefined, !!partner)} className={SELECT} value={form.kind} disabled={!!partner}
            onChange={(e) => set({ kind: e.target.value as PartnerKind, channel: e.target.value === 'emergency_dispatch' ? form.channel : 'api' })}>
            {Object.entries(PARTNER_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field id="p-name" label="Name" error={errors.name}>
          <Input {...fieldProps('p-name', errors.name)} maxLength={200} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field id="p-channel" label="How IsanoMed reaches it" error={errors.channel} className="space-y-1 sm:col-span-2">
          <select {...fieldProps('p-channel', errors.channel)} className={SELECT} value={form.channel} onChange={(e) => set({ channel: e.target.value as PartnerChannel })}>
            <option value="api">Through its API (signed calls)</option>
            <option value="phone" disabled={form.kind !== 'emergency_dispatch'}>By phone (emergency responders only)</option>
          </select>
        </Field>
        <Field id="p-endpoint" label="API address" hint="Must start with https://" error={errors.endpoint} className="space-y-1 sm:col-span-2">
          <Input {...fieldProps('p-endpoint', errors.endpoint, true)} type="url" inputMode="url" maxLength={500} placeholder="https://partner.example/isanomed/v1/" value={form.endpoint} onChange={(e) => set({ endpoint: e.target.value })} />
        </Field>
        <Field
          id="p-secret"
          label="Secret setting name"
          hint="The NAME of the server setting that holds the shared secret, e.g. PARTNER_RSSB_SECRET. Never type the secret itself here: the server team sets its value."
          error={errors.secretEnv}
          className="space-y-1 sm:col-span-2"
        >
          <Input {...fieldProps('p-secret', errors.secretEnv, true)} className="font-mono" autoComplete="off" spellCheck={false} maxLength={100}
            value={form.secretEnv} onChange={(e) => set({ secretEnv: e.target.value.toUpperCase() })} />
        </Field>
        <Field id="p-phone" label={form.channel === 'phone' ? 'Phone number' : 'Contact phone (optional)'} error={errors.contactPhone} className="space-y-1 sm:col-span-2">
          <Input {...fieldProps('p-phone', errors.contactPhone)} type="tel" maxLength={30} value={form.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} />
        </Field>
      </div>
      {partner?.status === 'active' ? (
        <Notice tone={backToDraft ? 'warning' : 'info'}>
          {backToDraft
            ? 'You changed how this partner is reached. Saving returns it to draft: IsanoMed stops using it until a super admin approves it again.'
            : 'Changing the channel, address, secret setting or phone of an active partner returns it to draft until a super admin approves it again. Changing only the name does not.'}
        </Notice>
      ) : null}
    </FormDialog>
  );
}

function ActivateDialog({ partner, onClose }: { partner: Partner; onClose: () => void }) {
  const [agreementReference, setRef] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const activate = useCoordinationMutation(() => CC.activatePartner(partner.partnerId, { agreementReference: agreementReference.trim(), password }));
  const notReady = partner.channel === 'api' && (!partner.endpoint || !partner.secretEnv);

  const submit = async () => {
    const e: FieldErrors = {};
    if (agreementReference.trim().length < 3) e.ref = 'Give the reference of the signed agreement.';
    if (!password) e.password = 'Enter your password.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setError(null);
    try {
      await activate.mutateAsync(undefined);
      toast.success(`${partner.name} is active`);
      onClose();
    } catch (err) {
      setError(errorText(err, 'The partner was not activated.'));
      setPassword('');
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Activate ${partner.name}`}
      description="From now on IsanoMed may contact this partner with patients’ details. Do this only once the agreement is signed."
      submitLabel="Activate"
      busy={activate.isPending}
      error={error}
      onSubmit={submit}
    >
      {notReady ? <Notice tone="warning">This API partner needs its address and secret setting name first.</Notice> : null}
      {partner.channel === 'api' && partner.secretEnv && !partner.secretConfigured ? (
        <Notice tone="warning">The secret is not set on the server yet. The partner can be approved, but calls will fail until the server team sets {partner.secretEnv}.</Notice>
      ) : null}
      <Field id="a-ref" label="Agreement reference" hint="As written on the signed agreement." error={errors.ref}>
        <Input {...fieldProps('a-ref', errors.ref, true)} maxLength={200} value={agreementReference} onChange={(e) => setRef(e.target.value)} autoFocus />
      </Field>
      <Field id="a-password" label="Your password" hint="We ask again because this lets IsanoMed share patients’ details with an outside organisation." error={errors.password}>
        <Input {...fieldProps('a-password', errors.password, true)} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
    </FormDialog>
  );
}
