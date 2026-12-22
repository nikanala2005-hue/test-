import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { formatDate, formatNumber, formatPrice, toPersianDigits } from '../../lib/format.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

export default function AdminCustomers() {
  useDocumentTitle('مشتریان');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    api('/admin/customers')
      .then(setCustomers)
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, []);

  const openCustomer = async (customer) => {
    setDetailLoading(true);
    setDetail({ customer, orders: [] });
    try {
      const data = await api(`/admin/customers/${customer.id}`);
      setDetail(data);
    } catch {
      /* keep the basic row */
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[17px] font-extrabold text-ink">مشتریان</h1>
        <p className="text-[11px] text-muted">{formatNumber(customers.length)} کاربر ثبت‌نام کرده است.</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : customers.length ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-right">
            <thead className="bg-offwhite text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">نام</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">ایمیل</th>
                <th className="hidden px-3 py-2.5 font-medium md:table-cell">موبایل</th>
                <th className="px-3 py-2.5 font-medium">سفارش‌ها</th>
                <th className="hidden px-3 py-2.5 font-medium lg:table-cell">مجموع خرید</th>
                <th className="px-3 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((customer) => (
                <tr key={customer.id} className="text-[12px]">
                  <td className="px-3 py-2.5">
                    <span className="font-semibold text-ink">{customer.name}</span>
                    {customer.role === 'admin' ? (
                      <span className="ms-1.5 rounded bg-lime/20 px-1.5 py-0.5 text-[10px] text-lime-dark">مدیر</span>
                    ) : null}
                  </td>
                  <td className="hidden px-3 py-2.5 text-muted sm:table-cell" dir="ltr">
                    {customer.email}
                  </td>
                  <td className="hidden px-3 py-2.5 text-muted md:table-cell">{customer.phone}</td>
                  <td className="px-3 py-2.5">{toPersianDigits(customer.orders)}</td>
                  <td className="hidden px-3 py-2.5 lg:table-cell">{formatPrice(customer.spent)}</td>
                  <td className="px-3 py-2.5 text-left">
                    <button
                      type="button"
                      onClick={() => openCustomer(customer)}
                      className="text-[11.5px] font-medium text-ink underline underline-offset-4"
                    >
                      مشاهده
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center text-[12.5px] text-muted">
          هنوز مشتری ثبت‌نام نکرده است.
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? detail.customer.name : ''}
        size="md"
      >
        {detail ? (
          <div className="space-y-3 p-5">
            <div className="grid gap-2 rounded-lg bg-offwhite p-3 text-[12px] sm:grid-cols-2">
              <p>
                <span className="text-muted">ایمیل: </span>
                <span dir="ltr">{detail.customer.email}</span>
              </p>
              <p>
                <span className="text-muted">موبایل: </span>
                {detail.customer.phone}
              </p>
              <p>
                <span className="text-muted">عضویت: </span>
                {formatDate(detail.customer.created_at)}
              </p>
              <p>
                <span className="text-muted">نقش: </span>
                {detail.customer.role === 'admin' ? 'مدیر' : 'مشتری'}
              </p>
            </div>

            <h3 className="text-[12.5px] font-bold text-ink">تاریخچه سفارش‌ها</h3>
            {detailLoading ? (
              <Skeleton className="h-24 w-full rounded-lg" />
            ) : detail.orders.length ? (
              <ul className="divide-y divide-line rounded-lg border border-line">
                {detail.orders.map((order) => (
                  <li key={order.id} className="flex items-center justify-between px-3 py-2.5 text-[12px]">
                    <div>
                      <p className="font-semibold text-ink">{order.number}</p>
                      <p className="text-[10.5px] text-muted">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-ink">{formatPrice(order.total)}</p>
                      <p className="text-[10.5px] text-muted">{order.statusLabel}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-muted">این مشتری هنوز سفارشی ثبت نکرده است.</p>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
