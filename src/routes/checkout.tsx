import { useSettings } from "@/lib/settings";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart } from "@/lib/cart";
import { OrderProgress } from "@/components/site/OrderProgress";
import { OrderByNote } from "@/components/site/OrderByNote";
import { isPack, linePrice } from "@/lib/packPrice";
import { trackPixel } from "@/lib/pixel";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { AUTH_ENABLED } from "@/config/features";
import { ShieldCheck, Truck, CreditCard, Lock, AlertCircle, Info, CheckCircle2, Landmark, Smartphone } from "lucide-react";
import DOMPurify from "dompurify";
import {
  createOrder as apiCreateOrder,
  createRazorpayOrder,
  verifyPayment as apiVerifyPayment,
  updateAttemptStatus,
  updateOrderStatus,
  TRACK_PHONE_KEY,
} from "@/services/api";

export const Route = createFileRoute("/checkout")({
  validateSearch: z.object({
    retry: z.string().optional(),    // Retry failed payment for order ID
    resume: z.string().optional(),   // Resume abandoned cart for order ID
  }),
  head: () => ({
    meta: [
      { title: "Checkout — Khambhati Kites" },
      { name: "description", content: "Securely complete your order for kites and manja." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutPage,
});

// ─── Razorpay window type ─────────────────────────────────────────────────────

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id?: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
  };
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: string, handler: (response: { error: { description: string } }) => void): void;
}

// ─── Load Razorpay script ─────────────────────────────────────────────────────

function useRazorpayScript() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof window.Razorpay !== "undefined") {
      setReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setReady(true);
    script.onerror = () => {
      toast.error("Failed to load payment gateway. Please refresh and try again.");
      setReady(false);
    };
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);
  return ready;
}

// ─── Validation schema ────────────────────────────────────────────────────────

const schema = z.object({
  name: z.string().trim().min(1, "તમારું નામ લખો · Enter your name"),
  email: z.string().trim().email("Please enter a valid email address, or leave it empty").or(z.literal("")),
  phone: z.string().regex(/^[6-9]\d{9}$/, "10 આંકડાનો સાચો મોબાઇલ નંબર લખો · Enter a valid 10-digit mobile number"),
  address: z.string().trim().min(5, "પૂરું સરનામું લખો · Enter your full address"),
  city: z.string().trim().min(1, "ગામ કે શહેર લખો · Enter your town or city"),
  state: z.string().min(1, "રાજ્ય પસંદ કરો · Choose your state"),
  pin: z.string().regex(/^\d{6}$/, "6 આંકડાનો પિન કોડ લખો · PIN code must be 6 digits"),
  country: z.string().min(1, "Country is required"),
  notes: z.string().optional(),
}).refine((b) => b.state !== "Gujarat" || !/^\d{6}$/.test(b.pin) || /^3[6-9]/.test(b.pin), {
  // Gujarat is pre-selected, so catch buyers from other states who did not change it.
  path: ["state"],
  message: "આ પિન કોડ ગુજરાતનો નથી, રાજ્ય તપાસો · This PIN code is not in Gujarat, check your state",
});

type BillingFormData = z.infer<typeof schema>;

const PAYMENT_METHODS = [
  { icon: Smartphone, name: "UPI", detail: "GPay, PhonePe, Paytm" },
  { icon: CreditCard, name: "Cards", detail: "Debit or credit card" },
  { icon: Landmark, name: "Net Banking", detail: "All major banks" },
];

// ─── Indian states ────────────────────────────────────────────────────────────

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
];

// ─── Form field wrapper ───────────────────────────────────────────────────────

function Field({
  label,
  gu,
  error,
  required,
  className = "",
  children,
}: {
  label: string;
  /** Gujarati label, shown before the English one. */
  gu: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-1.5">
        <span lang="gu">{gu}</span> <span className="font-normal text-muted-foreground">{label}</span>
        {required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function CheckoutPage() {
  const { email: CONTACT_EMAIL } = useSettings();
  const { items, subtotal, kites, kitesShort, deliveryCharge, total, getProduct, isLoading } = useCart();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { retry, resume } = Route.useSearch();
  const razorpayReady = useRazorpayScript();
  const [placing, setPlacing] = useState(false);
  const [paymentAttemptError, setPaymentAttemptError] = useState<string | null>(null);
  const [priceNotice, setPriceNotice] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false); // optional email and note fields
  const pendingOrderId = useRef<number | null>(null);

  // Razorpay order ID returned by /api/create-order (server-generated)
  const rzpOrderIdRef = useRef<string | null>(null);

  // Ad tracking: report the checkout once, when the cart has loaded.
  const productIds = items.flatMap((i) => getProduct(i.slug, i.size)?.id ?? []);
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (isLoading || !productIds.length || checkoutTracked.current) return;
    checkoutTracked.current = true;
    trackPixel("InitiateCheckout", total, productIds);
  }, [isLoading, productIds, total]);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<BillingFormData>({
    resolver: zodResolver(schema),
    defaultValues: { country: "India", state: "Gujarat", email: "" },
  });

  // ── Auth: auto-fill email & phone from logged-in user ──────────────────────
  const { user, isLoggedIn, showLoginModal } = useAuth();

  // Auto-fill email and phone when user data is available
  useEffect(() => {
    if (user?.email) {
      setValue("email", user.email, { shouldValidate: false });
    }
    if (user?.phone) {
      setValue("phone", user.phone, { shouldValidate: false });
    }
    const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ");
    if (name) setValue("name", DOMPurify.sanitize(name), { shouldValidate: false });
  }, [user, setValue]);

  // Show login modal if not logged in — only when login is enabled (config/features.ts).
  // Guests check out with the details typed into the form; userId is sent as null.
  useEffect(() => {
    if (AUTH_ENABLED && !isLoggedIn) {
      showLoginModal(() => navigate({ to: "/checkout" }));
    }
  }, [isLoggedIn, showLoginModal, navigate]);

  // ── Handle payment success ──────────────────────────────────────────────────

  const handlePaymentSuccess = async (
    orderId: number,
    rzpOrderId: string,
    billing: BillingFormData,
    response: RazorpayResponse
  ) => {
    try {
      // ── Step 1: Verify signature server-side ────────────────────────────────
      console.log(`[checkout] Verifying payment signature for order ${orderId}`);
      const { data: verifyData, error: verifyError } = await apiVerifyPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      });

      if (verifyError || !verifyData?.success) {
        const errMsg = verifyError ?? "Signature verification failed";
        console.error("[checkout] Signature verification failed:", errMsg);

        // Log failed attempt
        await updateAttemptStatus(orderId, rzpOrderId, "failed", {
          errorMessage: errMsg,
        });

        toast.error("Payment could not be verified. Please contact support.");
        setPaymentAttemptError(
          `Payment signature verification failed. Please contact ${CONTACT_EMAIL} with your payment ID: ` +
          response.razorpay_payment_id
        );
        setPlacing(false);
        return;
      }

      // The backend apiVerifyPayment endpoint now handles marking the payment attempt
      // as success and the order as confirmed securely.

      trackPixel("Purchase", total, productIds, `order_${orderId}`);
      // The cart is kept on purpose. Remember the number so Track Order can show this customer's orders.
      try {
        localStorage.setItem(TRACK_PHONE_KEY, billing.phone);
      } catch { /* localStorage unavailable — they can type the number instead */ }

      toast.success("Payment successful! Your order is confirmed.");
      // Store confirmation data in sessionStorage instead of URL query params
      // Prevents leakage via browser history, server logs, and referrer headers
      try {
        sessionStorage.setItem(
          "cambay_kites_order_confirm",
          JSON.stringify({ orderId, firstName: billing.name, total, payMethod: "razorpay" })
        );
      } catch { /* sessionStorage unavailable — safe to ignore */ }
      navigate({ to: "/order-confirmation", search: { orderId: String(orderId) } });
    } catch (err) {
      console.error("Error confirming order:", err);
      toast.error("Payment received but order confirmation failed. Contact support with Order ID #" + orderId);
      // Still navigate — payment was received and verified
      try {
        sessionStorage.setItem(
          "cambay_kites_order_confirm",
          JSON.stringify({ orderId, firstName: billing.name, total, payMethod: "razorpay" })
        );
      } catch { /* sessionStorage unavailable — safe to ignore */ }
      navigate({ to: "/order-confirmation", search: { orderId: String(orderId) } });
    }
  };

  // ── Handle payment failure ──────────────────────────────────────────────────

  const handlePaymentFailure = async (
    orderId: number,
    rzpOrderId: string,
    errorMessage: string
  ) => {
    try {
      console.log(`[checkout] Recording payment failure: order=${orderId}, attempt=${rzpOrderId}`);
      await Promise.all([
        // Update payment_attempts row
        updateAttemptStatus(orderId, rzpOrderId, "failed", { errorMessage }),
        // Update order status
        updateOrderStatus(orderId, rzpOrderId, "payment_failed", { paymentError: errorMessage }),
      ]);

      setPaymentAttemptError(errorMessage);
      toast.error(`Payment failed: ${errorMessage}`);
      pendingOrderId.current = orderId;
    } catch (err) {
      console.error("Error recording payment failure:", err);
      toast.error("Payment failed and we couldn't record the error. Please contact support.");
    }
  };

  // ── Handle payment cancellation ────────────────────────────────────────────

  const handlePaymentCancelled = async (orderId: number, rzpOrderId: string) => {
    try {
      console.log(`[checkout] Recording payment cancellation: order=${orderId}`);
      await Promise.all([
        updateAttemptStatus(orderId, rzpOrderId, "cancelled", {
          errorMessage: "User cancelled the payment",
        }),
        updateOrderStatus(orderId, rzpOrderId, "payment_cancelled", {
          paymentError: "User cancelled the payment",
        }),
      ]);

      setPaymentAttemptError("You cancelled the payment. Your order is on hold. You can retry payment anytime.");
      toast.info("Payment cancelled. You can retry anytime.");
      pendingOrderId.current = orderId;
    } catch (err) {
      console.error("Error recording payment cancellation:", err);
      toast.error("Payment cancelled but we couldn't record it. Please contact support.");
    }
  };

  // ── Open Razorpay overlay ──────────────────────────────────────────────────

  const openRazorpay = async (
    orderId: number,
    rzpOrderId: string,
    amountPaise: number,
    billing: BillingFormData
  ) => {
    const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;

    if (!RAZORPAY_KEY) {
      toast.error("Payment gateway is not configured. Please contact support.");
      setPlacing(false);
      return;
    }

    const options: RazorpayOptions = {
      key: RAZORPAY_KEY,
      amount: amountPaise, // server-computed from DB prices, not the cart's cached prices
      currency: "INR",
      name: "Khambhati Kites",
      description: `Order #${orderId} — Kites & Manja`,
      // order_id ties this modal to the server-side Razorpay order
      // This is required for Standard Checkout signature verification
      order_id: rzpOrderId,
      handler: async (response: RazorpayResponse) => {
        await handlePaymentSuccess(orderId, rzpOrderId, billing, response);
      },
      prefill: {
        name: billing.name,
        email: billing.email || undefined,
        contact: billing.phone,
      },
      notes: {
        orderId: String(orderId),
      },
      theme: { color: "#3F5C45" },
      modal: {
        ondismiss: () => {
          handlePaymentCancelled(orderId, rzpOrderId);
          setPlacing(false);
        },
        confirm_close: true,
      },
    };

    try {
      const rzp = new window.Razorpay(options);

      // Handle errors during payment processing
      rzp.on("payment.failed", async (response) => {
        const errorMsg = response.error?.description || "Payment failed. Please try again.";
        await handlePaymentFailure(orderId, rzpOrderId, errorMsg);
        setPlacing(false);
      });

      rzp.open();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to open payment gateway";
      toast.error(errorMsg);
      await handlePaymentFailure(orderId, rzpOrderId, errorMsg);
      setPlacing(false);
    }
  };

  // ── Create order and initiate payment ───────────────────────────────────────

  const onSubmit = async (billing: BillingFormData) => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    if (kitesShort > 0) {
      toast.error(`Add ${kitesShort} more kites to reach the minimum order.`);
      return;
    }

    setPlacing(true);
    setPaymentAttemptError(null);
    setPriceNotice(null);

    const [firstName, ...lastNames] = DOMPurify.sanitize(billing.name).split(/\s+/);

    try {
      // ── Step 1: Create order row in Supabase via backend ─────────────────────
      console.log(`[checkout] Creating order via backend API, total=₹${total}`);
      const { data: orderData, error: createError, status } = await apiCreateOrder({
        billing: {
          firstName,
          lastName: lastNames.join(" "),
          email: billing.email.toLowerCase(),
          phone: DOMPurify.sanitize(billing.phone),
          address: DOMPurify.sanitize(billing.address),
          city: DOMPurify.sanitize(billing.city),
          state: DOMPurify.sanitize(billing.state),
          pin: DOMPurify.sanitize(billing.pin),
          country: DOMPurify.sanitize(billing.country),
          notes: billing.notes ? DOMPurify.sanitize(billing.notes) : null,
        },
        items: items.map((item) => {
          const product = getProduct(item.slug, item.size);
          return {
            productId: product?.id ?? null,
            qty: item.qty,
            size: item.size,
          };
        }),
        expectedTotal: total,
      });

      // 409: the total on screen was out of date. Not a failure, so no error styling.
      if (status === 409 && createError) {
        setPriceNotice(createError);
        toast.info(createError);
        setPlacing(false);
        queryClient.invalidateQueries();
        return;
      }

      if (createError || !orderData) {
        throw new Error(createError || "Failed to create order");
      }

      const orderId = orderData.orderId;
      console.log(`[checkout] Order created: id=${orderId}`);

      // ── Step 2: Create Razorpay order via backend ───────────────────────────
      console.log(`[checkout] Creating Razorpay order for db order ${orderId}`);
      const { data: rzpData, error: rzpError } = await createRazorpayOrder(`order_${orderId}`);

      if (rzpError || !rzpData) {
        throw new Error(rzpError ?? "Failed to create Razorpay order");
      }

      const rzpOrderId: string = rzpData.order_id;
      rzpOrderIdRef.current = rzpOrderId;
      console.log(`[checkout] Razorpay order created: ${rzpOrderId}`);

      // ── Step 3: Open Razorpay modal ─────────────────────────────────────────
      openRazorpay(orderId, rzpOrderId, rzpData.amount, billing);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      console.error("Checkout error:", err);
      toast.error(errorMsg);
      setPlacing(false);
      setPaymentAttemptError(`${errorMsg} If this keeps happening, contact ${CONTACT_EMAIL}`);
      queryClient.invalidateQueries(); // e.g. an item went out of stock: show the current catalog
    }
  };

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors";

  const payButton = (
    <button
      type="submit"
      disabled={placing || !razorpayReady}
      className="w-full bg-primary text-primary-foreground rounded-full py-3.5 text-base lg:text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
    >
        {placing ? (
          <>
            <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing…
          </>
        ) : !razorpayReady ? (
          "Loading payment gateway…"
        ) : (
          <>
            <Lock className="h-4 w-4" />
            <span><span lang="gu">ચૂકવો</span> · Pay ₹{total.toLocaleString()}</span>
          </>
        )}
    </button>
  );

  // ── Auth gate ─────────────────────────────────────────────────────────────

  if (AUTH_ENABLED && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full text-center">
            <div
              className="mx-auto h-20 w-20 rounded-full flex items-center justify-center mb-6 shadow-lg"
              style={{ backgroundColor: "#3F5C45" }}
            >
              <Lock className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-2xl font-semibold mb-2">Sign in to checkout</h1>
            <p className="text-muted-foreground text-sm mb-8">
              Please log in to your account to complete your purchase securely.
            </p>
            <button
              onClick={() => showLoginModal(() => navigate({ to: "/checkout" }))}
              className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-full px-8 py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Log In
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 px-4 py-8 md:py-12">
        <div className="mx-auto max-w-6xl">
          <nav className="text-sm text-muted-foreground mb-4 flex items-center gap-1">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span className="mx-1">/</span>
            <Link to="/cart" className="hover:text-primary transition-colors">
              Cart
            </Link>
            <span className="mx-1">/</span>
            <span>Checkout</span>
          </nav>
          <h1 className="text-3xl lg:text-4xl font-semibold mb-8">Checkout</h1>

          {items.length === 0 ? (
            <div className="text-center py-16 border border-border rounded-xl bg-card">
              <p className="text-lg font-semibold mb-1"><span lang="gu">તમારી ફિરકી ખાલી છે!</span></p>
              <p className="mb-4 text-muted-foreground">Your firki is empty — go pick some patang 🪁</p>
              <Link
                to="/"
                className="inline-flex bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Shop now
              </Link>
            </div>
          ) : items.some((item) => !getProduct(item.slug, item.size)) ? (
            <p role="status">
              {isLoading
                ? "Loading your order…"
                : "We couldn’t verify your cart. Please refresh the page to try again."}
            </p>
          ) : kitesShort > 0 ? (
            <div className="max-w-md mx-auto text-center py-12 space-y-5">
              <OrderProgress className="text-left" />
              <Link
                to="/"
                hash="kites"
                className="inline-flex bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Add more kites
              </Link>
              <Link to="/cart" className="block text-sm font-medium text-primary underline">
                Edit cart
              </Link>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit(onSubmit, (e) => e.email && setMoreOpen(true))} className="grid lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Phones: what they pay and when it comes, before the form */}
              <div className="lg:hidden space-y-3">
                <dl className="rounded-xl border border-border bg-card p-4 text-sm space-y-1">
                  <div className="flex justify-between"><dt>{kites ? `${kites} kites` : "Items"}</dt><dd>₹{subtotal.toLocaleString()}</dd></div>
                  <div className="flex justify-between"><dt><span lang="gu">ડિલિવરી</span> Delivery & packing</dt><dd>₹{deliveryCharge.toLocaleString()}</dd></div>
                  <div className="flex justify-between border-t border-border pt-1 text-base font-bold"><dt><span lang="gu">કુલ</span> Total</dt><dd>₹{total.toLocaleString()}</dd></div>
                </dl>
                <OrderByNote />
              </div>

              {/* ── Left: Billing details ───────────────────────────────────── */}
              <div className="lg:col-span-2 space-y-6">
                {priceNotice && (
                  <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-4 flex gap-3">
                    <Info className="h-5 w-5 text-sky-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-sky-900">Price updated</p>
                      <p className="text-sm text-sky-800 mt-1">{priceNotice} You have not been charged.</p>
                    </div>
                  </div>
                )}

                {/* Payment error alert */}
                {paymentAttemptError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-900">Payment Issue</p>
                      <p className="text-sm text-amber-800 mt-1">{paymentAttemptError}</p>
                      {pendingOrderId.current && (
                        <p className="text-xs text-amber-700 mt-2">Order ID: #{pendingOrderId.current}</p>
                      )}
                    </div>
                  </div>
                )}

                <section className="border border-border rounded-xl p-4 sm:p-6 bg-card">
                  <h2 className="text-lg font-semibold mb-5"><span lang="gu">ડિલિવરીનું સરનામું</span> <span className="text-sm font-normal text-muted-foreground">Delivery address</span></h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field gu="પૂરું નામ" label="Full name" required error={errors.name?.message} className="sm:col-span-2">
                      <input {...register("name")} autoComplete="name" aria-label="Full name" className={inputCls} placeholder="Raj Patel" />
                    </Field>
                    <Field gu="મોબાઇલ નંબર" label="Mobile number" required error={errors.phone?.message} className="sm:col-span-2">
                      <div className="flex">
                        <span className="border border-input border-r-0 rounded-l-lg px-3 py-2.5 bg-secondary text-sm text-muted-foreground select-none">
                          +91
                        </span>
                        <input
                          {...register("phone")}
                          autoComplete="tel-national"
                          type="tel"
                          aria-label="Mobile number, 10 digits"
                          aria-describedby="phone-check"
                          className={`${inputCls} rounded-l-none`}
                          placeholder="9876543210"
                          maxLength={10}
                        />
                      </div>
                      <p id="phone-check" className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                        <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        Please check this number again. You need it to track your order, and we call it for delivery.
                      </p>
                    </Field>
                    <Field gu="સરનામું" label="Address" required error={errors.address?.message} className="sm:col-span-2">
                      <input
                        {...register("address")}
                        autoComplete="street-address"
                        aria-label="Address"
                        className={inputCls}
                        placeholder="House no., street, area"
                      />
                    </Field>
                    <Field gu="ગામ / શહેર" label="Town / City" required error={errors.city?.message}>
                      <input {...register("city")} autoComplete="address-level2" aria-label="Town or city" className={inputCls} placeholder="Ahmedabad" />
                    </Field>
                    <Field gu="રાજ્ય" label="State" required error={errors.state?.message}>
                      <select {...register("state")} autoComplete="address-level1" aria-label="State" className={inputCls}>
                        <option value="">Select state</option>
                        {INDIAN_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field gu="પિન કોડ" label="PIN code" required error={errors.pin?.message}>
                      <input
                        {...register("pin")}
                        autoComplete="postal-code"
                        inputMode="numeric"
                        className={inputCls}
                        aria-label="PIN code"
                        placeholder="380001"
                        maxLength={6}
                      />
                    </Field>
                  </div>
                  {/* An email error must open this, or the buyer cannot see why Pay does nothing. */}
                  <details className="mt-4" open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)}>
                    <summary className="cursor-pointer py-1 text-sm font-medium text-primary">
                      <span lang="gu">ઈમેલ કે નોંધ ઉમેરો</span> Add email or order note (optional)
                    </summary>
                    <div className="mt-3 space-y-4">
                      <Field gu="ઈમેલ" label="Email" error={errors.email?.message}>
                        <input
                          {...register("email")}
                          autoComplete="email"
                          type="email"
                          aria-label="Email"
                          className={inputCls}
                          placeholder="raj@example.com"
                        />
                      </Field>
                      <Field gu="નોંધ" label="Order note">
                        <textarea
                          {...register("notes")}
                          rows={3}
                          aria-label="Order note"
                          placeholder="Preferred colour mix, delivery instructions, etc."
                          className={`${inputCls} resize-none`}
                        />
                      </Field>
                    </div>
                  </details>
                </section>

                {/* ── Payment info ─────────────────────────────────────────── */}
                <section className="border border-border rounded-xl p-4 sm:p-6 bg-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-11 w-11 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold leading-tight">Safe & secure payment</h2>
                      <p className="text-sm text-muted-foreground">Handled by Razorpay. Pay the way you like:</p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {PAYMENT_METHODS.map(({ icon: Icon, name, detail }) => (
                      <div key={name} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1.5 rounded-lg border border-border bg-background p-3">
                        <Icon className="h-6 w-6 text-emerald-700 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">{name}</p>
                          <p className="text-xs text-muted-foreground">{detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <ul className="mt-4 rounded-lg bg-emerald-50 border border-emerald-200 p-3 sm:p-4 space-y-2 text-sm text-emerald-900">
                    {[
                      "Your payment details are encrypted",
                      "We never see or save your card, UPI PIN or bank password",
                      "Your order number shows on screen as soon as you pay",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald-600 flex-shrink-0" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* ── Right: Order summary ────────────────────────────────────── */}
              <aside className="border border-border rounded-xl p-4 sm:p-6 bg-card h-fit space-y-4 lg:sticky lg:top-28">
                <h2 className="text-lg font-semibold">Your Order</h2>

                {/* Items */}
                <div className="space-y-3 max-h-72 overflow-auto pr-1">
                  {items.map((it) => {
                    const p = getProduct(it.slug, it.size);
                    if (!p) return null;
                    return (
                      <div key={`${it.slug}-${it.size ?? ""}`} className="flex gap-3 text-sm">
                        <img
                          src={p.img}
                          alt={p.name}
                          className="h-14 w-14 rounded-lg object-cover flex-shrink-0 bg-secondary"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium line-clamp-1">{DOMPurify.sanitize(p.name)}</div>
                          <div className="text-xs text-muted-foreground">
                            {isPack(p) ? `${it.qty} kites` : `Qty ${it.qty}`}
                            {it.size ? ` · ${it.size}` : ""}
                          </div>
                        </div>
                        <div className="font-medium">₹{linePrice(p, it.qty).toLocaleString()}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="border-t border-border pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{kites ? `Subtotal (${kites} kites)` : "Subtotal"}</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery & packing</span>
                    <span>₹{deliveryCharge.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                    <span>Total</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                </div>

                {/* CTA: phones get the fixed bar at the bottom of the screen instead */}
                <div className="hidden lg:block">{payButton}</div>
                <OrderByNote className="hidden lg:flex" />

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-1">
                  <span className="flex items-center gap-1">
                    <Truck className="h-3 w-3" /> All-India delivery
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Secure payment
                  </span>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Powered by <strong>Razorpay</strong> — India's most trusted payment gateway
                </p>
              </aside>

              {/* Phones: the Pay button never scrolls away */}
              <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-2xl">
                {payButton}
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
      {/* Keeps the end of the footer scrollable above the fixed Pay button */}
      {items.length > 0 && <div aria-hidden className="h-20 bg-[#2B1B17] lg:hidden" />}
    </div>
  );
}
