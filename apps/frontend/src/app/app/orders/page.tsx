import { SubHeader } from "@/components/layout/Headers";
import { OrdersView } from "@/components/orders/OrdersView";

/** Trade order history (docs 002 §7 `/app/orders`). */
export default function OrdersPage() {
  return (
    <div>
      <SubHeader title="سفارش‌ها" subtitle="وضعیت معاملات خرید و فروش" />
      <OrdersView />
    </div>
  );
}
