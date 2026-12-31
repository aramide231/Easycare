import type { Authorization } from "@/api/pharmacy";
import { hospitalTime } from "@/api/visits";

const headings = {
  stopped: "STOPPED: do not dispense or give this medication",
  completed: "COMPLETED: do not dispense or give this medication",
  voided: "RETRACTED: do not dispense or give this medication",
  replaced: "CORRECTED: use the authorization from the newer prescription",
};

/** Shown to nurses and pharmacy staff as soon as a prescription is no longer the active order. */
export default function OrderNotice({ order }: { order: Authorization }) {
  if (!order.order_status || order.order_status === "active") return null;
  const time = order.order_closed_at ?? order.order_ended_at;
  return <div role="alert" className="space-y-1 rounded-lg border-2 border-red-600 bg-red-50 p-4 text-red-900">
    <p className="text-lg font-bold">{headings[order.order_status] ?? "This prescription is not active"}</p>
    {time && <p>{hospitalTime(time)} (Lagos){order.order_closed_by ? " by " + order.order_closed_by : ""}</p>}
    {order.order_closed_reason && <p>Reason: {order.order_closed_reason}</p>}
  </div>;
}
