'use client';

import { useState } from 'react';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, formatRwf } from '@/components/dashboard/common';
import { LABEL, SELECT, useWorkspace } from '@/components/facility/ops/shared';
import { fail, run } from '@/components/pharmacy-lab/shared';
import { usePLMutation, useProducts } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { PharmacyProduct, ProductInput } from '@/types/pharmacy-lab';

// PH05: the pharmacy's products. Each one is a medicine on the approved medicines list; every change
// is recorded with its author. Pharmacists and facility admins edit; other staff can look.

const EMPTY = { medicineCode: '', brandName: '', packSize: '', unitPrice: '0' };

export default function ProductsPage() {
  const { facilityId, role } = useWorkspace();
  const products = useProducts(facilityId);
  const canEdit = role === 'pharmacist' || role === 'facility_admin';
  const create = usePLMutation((body: ProductInput) => PL.createProduct(facilityId, body));
  const update = usePLMutation(({ productId, body }: { productId: string; body: Partial<Omit<ProductInput, 'medicineCode'>> }) => PL.updateProduct(facilityId, productId, body));
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<{ productId: string; unitPrice: string; status: 'active' | 'inactive' } | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.medicineCode.trim() || !form.brandName.trim()) return fail('Enter the medicine code and brand name.');
    const r = await run(
      create.mutateAsync({ medicineCode: form.medicineCode.trim(), brandName: form.brandName.trim(), packSize: form.packSize.trim() || null, unitPrice: Number(form.unitPrice) || 0 }),
      'Product added. Record a delivery to put it in stock.',
    );
    if (r) { setForm(EMPTY); setAdding(false); }
  };

  const save = async (p: PharmacyProduct) => {
    if (!editing) return;
    const price = Number(editing.unitPrice);
    if (Number.isNaN(price) || price < 0) return fail('Price must be 0 or more.');
    const r = await run(update.mutateAsync({ productId: p.productId, body: { unitPrice: price, status: editing.status } }), 'Saved');
    if (r) setEditing(null);
  };

  return (
    <div className="space-y-6">
      {adding ? (
        <Section title="New product" description="Use the code from the approved medicines list, for example paracetamol-500mg-tab.">
          <form onSubmit={add} className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5"><span className={LABEL}>Medicine code</span><Input value={form.medicineCode} onChange={(e) => setForm({ ...form, medicineCode: e.target.value })} maxLength={50} required /></label>
            <label className="space-y-1.5"><span className={LABEL}>Brand name</span><Input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} maxLength={150} required /></label>
            <label className="space-y-1.5"><span className={LABEL}>Pack size</span><Input value={form.packSize} onChange={(e) => setForm({ ...form, packSize: e.target.value })} maxLength={50} placeholder="e.g. 100 tablets" /></label>
            <label className="space-y-1.5"><span className={LABEL}>Unit price (RWF)</span><Input type="number" min={0} value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} /></label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
              <Button type="submit" disabled={create.isPending}>Add product</Button>
            </div>
          </form>
        </Section>
      ) : null}

      <Section
        flush
        title="Products"
        description="Stock on hand is the sum of all stock movements."
        action={canEdit && !adding ? <Button size="sm" onClick={() => setAdding(true)}>New product</Button> : undefined}
      >
        {products.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : products.error ? (
          <div className="p-5"><Notice tone="error">{errorText(products.error, 'Products could not be loaded.')}</Notice></div>
        ) : !products.data?.length ? (
          <Empty icon={Package}>No products yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Product</th><th>Medicine</th><th>Pack</th><th>Unit price</th><th>In stock</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {products.data.map((p) => {
                const isEditing = editing?.productId === p.productId;
                return (
                  <tr key={p.productId}>
                    <td className="font-medium text-slate-900">{p.brandName}</td>
                    <td>
                      {p.medicine ? `${p.medicine.name} ${p.medicine.strength} ${p.medicine.form}` : '—'}
                      <div className="font-mono text-xs text-muted-foreground">{p.medicineCode}</div>
                    </td>
                    <td>{p.packSize ?? '—'}</td>
                    <td className="whitespace-nowrap">
                      {isEditing ? (
                        <Input type="number" min={0} className="h-8 w-28" value={editing.unitPrice} onChange={(e) => setEditing({ ...editing, unitPrice: e.target.value })} aria-label="Unit price" />
                      ) : formatRwf(p.unitPrice)}
                    </td>
                    <td className={`tabular-nums ${p.stockOnHand <= 0 ? 'font-medium text-rose-700' : ''}`}>{p.stockOnHand}</td>
                    <td>
                      {isEditing ? (
                        <select className={`${SELECT} h-8 w-28`} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as 'active' | 'inactive' })} aria-label="Status">
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      ) : <StatusBadge value={p.status} />}
                    </td>
                    <td className="text-right">
                      {canEdit ? (
                        isEditing ? (
                          <span className="inline-flex gap-2">
                            <Button size="sm" disabled={update.isPending} onClick={() => save(p)}>Save</Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                          </span>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => setEditing({ productId: p.productId, unitPrice: String(Number(p.unitPrice)), status: p.status })}>Edit</Button>
                        )
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
