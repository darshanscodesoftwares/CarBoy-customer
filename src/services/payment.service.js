/**
 * Payment Service - Razorpay Payment Integration
 * Handles payment order creation and Razorpay checkout
 */

import api from "./api";

/**
 * Create a payment order on the backend
 * @param {string} requestId - The inspection request number (e.g. REQ-000020)
 * @returns {Promise<{orderId, amount, key}>} Order details from backend
 */
export async function createPaymentOrder(requestId, paymentType = "FULL", couponCode) {
  const body = { requestNumber: requestId, paymentType };
  if (couponCode) body.couponCode = couponCode;
  const res = await api.post("/api/customer/payments/create-order", body);
  return res.data.data;
}

/**
 * Release a Coimbatore slot hold (best-effort). Called when the customer closes
 * the Razorpay window without paying, so the slot frees for the next customer
 * immediately instead of waiting for the 5-minute hold to expire.
 */
export async function releaseSlotHold(requestNumber) {
  if (!requestNumber) return;
  try {
    await api.post("/api/customer/payments/release-hold", { requestNumber });
  } catch {
    /* best-effort — the hold will still auto-expire via TTL */
  }
}

/**
 * Initiate Razorpay checkout
 * @param {Object} options - Payment options
 * @param {string} options.orderId - Razorpay order ID
 * @param {number} options.amount - Amount in paise
 * @param {string} options.key - Razorpay public key
 * @param {string} options.customerName - Customer name
 * @param {string} options.customerEmail - Customer email
 * @param {string} options.customerPhone - Customer phone
 * @returns {Promise} Resolves with payment details on success
 */
export function initiateRazorpayCheckout({
  orderId,
  amount,
  key,
  requestNumber,
  customerName,
  customerEmail,
  customerPhone,
}) {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("Razorpay script not loaded"));
      return;
    }

    // Auto-close after the slot hold (5 min) expires. This prevents the
    // "stale Razorpay window" double booking: if the customer keeps Razorpay
    // open past the hold, the slot may have been booked by someone else — so we
    // force-close the window before they can pay on a lapsed reservation.
    const HOLD_TIMEOUT_MS = 5 * 60 * 1000;
    let expiryTimer = null;
    const clearExpiry = () => {
      if (expiryTimer) clearTimeout(expiryTimer);
      expiryTimer = null;
    };

    // Force the Razorpay window shut. rzp.close() is the official method, but it
    // doesn't reliably dismiss the iframe on every screen (e.g. the UPI QR
    // screen), so we also strip Razorpay's container/iframe from the DOM and
    // restore page scroll as a fallback.
    //
    // When torn down this way Razorpay fires a native "browser is not supported"
    // alert() — a false error, since WE closed it on purpose. That blocking
    // alert also freezes the page (the Pay Now button gets stuck on
    // "Processing…"). We temporarily swallow window.alert so neither happens.
    const forceCloseRazorpay = (instance) => {
      const originalAlert = window.alert;
      window.alert = () => {};
      try { instance?.close(); } catch { /* ignore */ }
      try {
        document
          .querySelectorAll('.razorpay-container, iframe.razorpay-checkout-frame')
          .forEach((el) => el.remove());
        document.body.style.overflow = '';
      } catch { /* ignore */ }
      // Restore the real alert shortly after (Razorpay may alert asynchronously).
      setTimeout(() => { window.alert = originalAlert; }, 1500);
    };

    const options = {
      key,
      order_id: orderId,
      amount, // in paise
      currency: "INR",
      name: "MYCARBOY",
      description: "Inspection Service",
      prefill: {
        name: customerName,
        email: customerEmail,
        contact: customerPhone,
      },
      handler: function (response) {
        clearExpiry();
        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
          status: 'PAID',
        });
      },
      modal: {
        ondismiss: function () {
          clearExpiry();
          // Customer closed Razorpay without paying → free the held slot right
          // away so the next customer isn't stuck waiting for the 5-min hold.
          releaseSlotHold(requestNumber);
          reject(new Error("Payment cancelled by user"));
        },
      },
      theme: {
        color: "#3399cc",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();

    expiryTimer = setTimeout(() => {
      forceCloseRazorpay(rzp);
      releaseSlotHold(requestNumber);
      reject(new Error("Your slot reservation expired. Please select the slot again."));
    }, HOLD_TIMEOUT_MS);
  });
}

/**
 * Complete payment flow: create order + initiate checkout
 * @param {Object} paymentOptions - Payment options
 * @returns {Promise<{paymentId, orderId, signature}>}
 */
export async function processPayment(paymentOptions) {
  try {
    // Step 1: Create order on backend
    const orderData = await createPaymentOrder(paymentOptions.requestId, paymentOptions.paymentType, paymentOptions.couponCode);

    // Step 2: Initiate Razorpay checkout
    const paymentResult = await initiateRazorpayCheckout({
      orderId: orderData.orderId,
      amount: orderData.amount,
      key: orderData.key,
      requestNumber: paymentOptions.requestId,
      customerName: paymentOptions.customerName,
      customerEmail: paymentOptions.customerEmail,
      customerPhone: paymentOptions.customerPhone,
    });

    return paymentResult;
  } catch (err) {
    throw err;
  }
}
