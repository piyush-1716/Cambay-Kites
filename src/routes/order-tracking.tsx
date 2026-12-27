import { TRANSIT_TIME } from "@/config";
import { useSettings } from "@/lib/settings";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import DOMPurify from "dompurify";
import { PageBanner } from "@/components/PageBanner";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { trackOrders, TRACK_PHONE_KEY, type ApiTrackedOrder } from "@/services/api";
import { useAuth } from "@/lib/auth";
import { AUTH_ENABLED } from "@/config/features";
import { Search, Package, CheckCircle2, Clock, Truck, XCircle, Loader2, AlertCircle, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/order-tracking")({
  head: () => ({
    meta: [
      { title: "Order Tracking — Khambhati Kites" },
      {
        name: "description",
        content:
          "Track your Khambhati Kites orders. Enter the mobile number you used while ordering.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OrderTrackingPage,
});

// ─── Types ────────────────────────────────────────────────────────────────────

type OrderStatus = 
  | "cart_abandoned"           // User left checkout without paying
  | "payment_pending"          // Payment being processed (awaiting confirmation)
  | "payment_failed"           // Payment failed (network, card declined, etc.)
  | "payment_cancelled"        // User cancelled payment (dismissed modal)
  | "pending"                  // Order created, awaiting confirmation
  | "confirmed"                // Payment confirmed, order confirmed
  | "processing"               // Order being packed
  | "shipped"                  // Order dispatched
  | "delivered"                // Order delivered
  | "cancelled";               // Order cancelled by admin or user

// ─── Status helpers ───────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  OrderStatus,
  { 
    label: string
    color: string
    bg: string
    icon: React.ElementType
    description: string
    isTerminal: boolean  // Can't be recovered from
  }
> = {
  cart_abandoned: {
    label: "Incomplete Checkout",
    color: "text-slate-700",
    bg: "bg-slate-50 border-slate-200",
    icon: AlertCircle,
    description: "You started checkout but didn't complete payment. Your cart items are still saved.",
    isTerminal: false,
  },
  payment_pending: {
    label: "Not Paid Yet",
    color: "text-orange-700",
    bg: "bg-orange-50 border-orange-200",
    icon: Clock,
    description: "We have not received the payment for this order. If money was taken from your account, please call us with this order number.",
    isTerminal: false,
  },
  payment_failed: {
    label: "Payment Failed",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    icon: XCircle,
    description: "The payment did not go through, so this order was not placed. If you ordered again after this, you can ignore it.",
    isTerminal: false,
  },
  payment_cancelled: {
    label: "Payment Cancelled",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    icon: AlertCircle,
    description: "The payment was cancelled, so this order was not placed. If you ordered again after this, you can ignore it.",
    isTerminal: false,
  },
  pending: {
    label: "Pending",
    color: "text-yellow-700",
    bg: "bg-yellow-50 border-yellow-200",
    icon: Clock,
    description: "Your order has been received and is awaiting confirmation from our team.",
    isTerminal: false,
  },
  confirmed: {
    label: "Confirmed",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    icon: CheckCircle2,
    description: "Your payment is confirmed and your order is being prepared.",
    isTerminal: false,
  },
  processing: {
    label: "Processing",
    color: "text-purple-700",
    bg: "bg-purple-50 border-purple-200",
    icon: Package,
    description: "Your order is being packed and prepared for dispatch. Shipping label created.",
    isTerminal: false,
  },
  shipped: {
    label: "Shipped",
    color: "text-indigo-700",
    bg: "bg-indigo-50 border-indigo-200",
    icon: Truck,
    description: `Your order is on its way! Delivery takes ${TRANSIT_TIME}.`,
    isTerminal: false,
  },
  delivered: {
    label: "Delivered",
    color: "text-green-700",
    bg: "bg-green-50 border-green-200",
    icon: CheckCircle2,
    description: "Your order has been delivered. Enjoy flying! If there's any issue, contact us within 24 hours.",
    isTerminal: true,
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    icon: XCircle,
    description: "This order has been cancelled. Your payment (if processed) will be refunded within 7 business days.",
    isTerminal: true,
  },
};

const STATUS_STEPS: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

const statusConfig = (status: string) => STATUS_CONFIG[status as OrderStatus] ?? STATUS_CONFIG.pending;

// ─── One order ────────────────────────────────────────────────────────────────

function OrderDetails({ order }: { order: ApiTrackedOrder }) {
  const cfg = statusConfig(order.status);
  const stepIndex = STATUS_STEPS.indexOf(order.status as OrderStatus);
  return (
    <div className="space-y-4 p-4 pt-0">
      <p className={`rounded-xl border p-4 text-sm ${cfg.bg} ${cfg.color}`}>{cfg.description}</p>

      {/* Progress tracker - only show for non-terminal, non-actionable statuses */}
      {order.status !== "cancelled" && 
       order.status !== "cart_abandoned" && 
       order.status !== "payment_failed" && 
       order.status !== "payment_cancelled" && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">Order Progress</h3>
          <div className="relative flex items-center justify-between">
            {STATUS_STEPS.map((step, i) => {
              const stepCfg = STATUS_CONFIG[step];
              const done = stepIndex >= i;
              const active = stepIndex === i;
              return (
                <div key={step} className="flex flex-col items-center flex-1 relative">
                  {/* Connector line */}
                  {i < STATUS_STEPS.length - 1 && (
                    <div
                      className="absolute top-4 left-1/2 w-full h-0.5 transition-colors"
                      style={{ backgroundColor: stepIndex > i ? "#3F5C45" : "#e5e7eb" }}
                    />
                  )}
                  {/* Circle */}
                  <div
                    className={`relative z-10 h-8 w-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                      done ? "border-primary bg-primary text-white" : "border-border bg-background text-muted-foreground"
                    } ${active ? "ring-4 ring-primary/20" : ""}`}
                  >
                    <stepCfg.icon className="h-3.5 w-3.5" />
                  </div>
                  <p className={`mt-2 text-[10px] text-center leading-tight ${done ? "text-primary font-medium" : "text-muted-foreground"}`}>
                    {stepCfg.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order items */}
      {order.order_items && order.order_items.length > 0 && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="text-sm font-semibold">Items Ordered</h3>
          </div>
          <ul className="divide-y divide-border">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <p className="font-medium line-clamp-1">{DOMPurify.sanitize(item.title)}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.size, (!item.size || item.qty > 1) && `Qty ${item.qty}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <span className="font-medium">₹{(item.price * item.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>
          <div className="px-5 py-4 border-t border-border space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span><span>₹{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Delivery & packing</span><span className="font-semibold">{order.shipping ? `₹${order.shipping.toLocaleString()}` : "Free"}</span>
            </div>
            <div className="flex justify-between font-semibold pt-2 border-t border-border text-base">
              <span>Total</span><span>₹{order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function OrderTrackingPage() {
  const { phone: CONTACT_PHONE, whatsapp: WHATSAPP_NUMBER } = useSettings();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<ApiTrackedOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { isLoggedIn, showLoginModal } = useAuth();

  const loadOrders = async (digits: string) => {
    setError(null);
    setLoading(true);
    const { data, error: trackError } = await trackOrders(digits);
    setLoading(false);
    if (data) setOrders(data);
    else setError(trackError ?? "Something went wrong. Please try again.");
  };

  // Ordered on this device before: show those orders straight away, with their live status.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(TRACK_PHONE_KEY);
      if (!saved) return;
      setPhone(saved);
      loadOrders(saved);
    } catch { /* localStorage unavailable — the form still works */ }
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    // Accept "+91 98765 43210", "098765 43210"…: the last 10 digits are the number.
    const digits = phone.replace(/\D/g, "").slice(-10);
    setOrders(null);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError("Please enter your 10-digit mobile number.");
      return;
    }
    loadOrders(digits);
  };

  // Login wall only when AUTH_ENABLED. Guests track with their phone number.
  if (AUTH_ENABLED && !isLoggedIn) {
    return (
      <StaticPageLayout>
        <PageBanner title="Order Tracking" crumb="Order Tracking" />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <div
            className="mx-auto h-16 w-16 rounded-full flex items-center justify-center mb-6 shadow-md"
            style={{ backgroundColor: "#3F5C45" }}
          >
            <Package className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-semibold mb-3">Track Your Order</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Please log in to your account to track your orders and view their current status.
          </p>
          <button
            onClick={() => showLoginModal()}
            className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-full px-8 py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Log In
          </button>
        </div>
      </StaticPageLayout>
    );
  }

  return (
    <StaticPageLayout>
      <PageBanner title="Order Tracking" crumb="Order Tracking" />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <form onSubmit={handleTrack} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-base font-semibold text-foreground">
              Enter the mobile number you used while ordering
            </label>
            <div className="flex">
              <span className="border border-input border-r-0 rounded-l-lg px-3 py-3 bg-secondary text-lg text-muted-foreground select-none">
                +91
              </span>
              <input
                id="phone"
                type="tel"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="9876543210"
                className="w-full rounded-lg rounded-l-none border border-input bg-background px-3 py-3 text-lg tracking-wide outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Finding your orders…</>
            ) : (
              <><Search className="h-5 w-5" /> Show my orders</>
            )}
          </button>
        </form>

        <div aria-live="polite">
          {error && (
            <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-center text-sm text-destructive">
              {error}
            </p>
          )}

          {orders?.length === 0 && (
            <p className="mt-6 rounded-xl border border-border bg-card p-5 text-center text-sm">
              No orders found for this number. Please check the number, or try another one you may have used.
            </p>
          )}

          {orders && orders.length > 0 && (
            <div className="mt-8 space-y-4">
              <h2 className="text-lg font-semibold">
                {orders.length === 1 ? "Your order" : `Your ${orders.length} latest orders`}
              </h2>
              {orders.map((order, i) => {
                const cfg = statusConfig(order.status);
                return (
                  <details key={order.id} open={i === 0} className="group rounded-2xl border border-border bg-card">
                    <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                      <cfg.icon className={`h-6 w-6 flex-shrink-0 ${cfg.color}`} />
                      <span className="flex-1">
                        <span className="block font-semibold">Order #{order.id}</span>
                        <span className="block text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          {" · "}₹{order.total.toLocaleString("en-IN")}
                        </span>
                      </span>
                      <span className={`text-sm font-semibold ${cfg.color}`}>{cfg.label}</span>
                      <ChevronDown className="h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <OrderDetails order={order} />
                  </details>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Need help? Call <a href={`tel:+91${CONTACT_PHONE}`} className="text-primary underline">+91 {CONTACT_PHONE}</a>{" "}
          or{" "}
          <a href={`https://wa.me/${WHATSAPP_NUMBER}`} className="text-primary underline" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
        </p>
      </div>
    </StaticPageLayout>
  );
}
