"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAddressAction, saveAddressAction, setDefaultAddressAction } from "@/lib/actions/account";
import { toFaDigits } from "@/lib/format";

type Address = {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  isDefault: boolean;
};

export function AddressManager({ addresses, provinces }: { addresses: Address[]; provinces: string[] }) {
  const [editing, setEditing] = useState<Address | null>(null);
  const [showForm, setShowForm] = useState(addresses.length === 0);
  const [state, formAction, pending] = useActionState(saveAddressAction, null);
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      setShowForm(false);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-2xl border border-line p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[13px] font-bold">
                <MapPin size={14} className="text-primary" /> {a.fullName}
              </p>
              {a.isDefault && <span className="chip bg-turquoise-soft text-[9px] text-navy">پیش‌فرض</span>}
            </div>
            <p className="mt-2 text-[11px] leading-6 text-muted">
              {a.province}، {a.city}، {a.address}
              <br />
              کد پستی {toFaDigits(a.postalCode)} — {toFaDigits(a.phone)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                onClick={() => {
                  setEditing(a);
                  setShowForm(true);
                }}
                className="rounded-lg border border-line px-2.5 py-1 text-[10px] transition hover:border-primary/40 hover:text-primary"
              >
                ویرایش
              </button>
              {!a.isDefault && (
                <button
                  onClick={() =>
                    startTransition(async () => {
                      await setDefaultAddressAction(a.id);
                      toast.success("آدرس پیش‌فرض تغییر کرد.");
                      router.refresh();
                    })
                  }
                  className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[10px] transition hover:border-primary/40 hover:text-primary"
                >
                  <Star size={10} /> پیش‌فرض
                </button>
              )}
              <button
                onClick={() =>
                  startTransition(async () => {
                    await deleteAddressAction(a.id);
                    toast.success("آدرس حذف شد.");
                    router.refresh();
                  })
                }
                disabled={busy}
                className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[10px] text-primary transition hover:border-primary/40"
              >
                <Trash2 size={10} /> حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      {!showForm && (
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-outline mt-3 w-full py-2.5 text-xs"
        >
          <Plus size={14} /> افزودن آدرس جدید
        </button>
      )}

      {showForm && (
        <form action={formAction} className="mt-3 space-y-3 rounded-2xl border border-line p-4">
          <p className="text-sm font-bold">{editing ? "ویرایش آدرس" : "آدرس جدید"}</p>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">نام گیرنده</span>
              <input name="fullName" defaultValue={editing?.fullName} required className="input" />
            </label>
            <label className="block">
              <span className="label">شماره موبایل</span>
              <input name="phone" defaultValue={editing?.phone} required dir="ltr" className="input" />
            </label>
            <label className="block">
              <span className="label">استان</span>
              <select name="province" defaultValue={editing?.province ?? "تهران"} className="input">
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label">شهر</span>
              <input name="city" defaultValue={editing?.city} required className="input" />
            </label>
            <label className="block">
              <span className="label">کد پستی</span>
              <input name="postalCode" defaultValue={editing?.postalCode} required dir="ltr" className="input" />
            </label>
          </div>
          <label className="block">
            <span className="label">آدرس کامل</span>
            <textarea name="address" defaultValue={editing?.address} required rows={2} className="input resize-none" />
          </label>
          <label className="flex items-center gap-2 text-[12px]">
            <input type="checkbox" name="isDefault" defaultChecked={editing?.isDefault} className="accent-primary" />
            این آدرس پیش‌فرض باشد
          </label>
          {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
          {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="btn-primary flex-1 py-2.5 text-xs">
              {pending && <Loader2 size={14} className="animate-spin" />} ذخیره آدرس
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-4 py-2.5 text-xs">
              انصراف
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
