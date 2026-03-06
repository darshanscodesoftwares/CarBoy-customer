/**
 * Payment Service - Razorpay Payment Integration
 * Handles payment order creation and Razorpay checkout
 */

const CUSTOMER_API_URL =
  import.meta.env.VITE_CUSTOMER_API_BASE_URL || "http://localhost:5005";

/**
 * Create a payment order on the backend
 * @param {string} requestId - The inspection request number (e.g. REQ-000020)
 * @returns {Promise<{orderId, amount, key}>} Order details from backend
 */
export async function createPaymentOrder(requestId) {
  const res = await fetch(`${CUSTOMER_API_URL}/api/customer/payments/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestNumber: requestId }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to create payment order");
  }

  const result = await res.json();
  return result.data;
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
  customerName,
  customerEmail,
  customerPhone,
}) {
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("Razorpay script not loaded"));
      return;
    }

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
        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
          status: 'PAID',
        });
      },
      modal: {
        ondismiss: function () {
          reject(new Error("Payment cancelled by user"));
        },
      },
      theme: {
        color: "#3399cc",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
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
    const orderData = await createPaymentOrder(paymentOptions.requestId);

    // Step 2: Initiate Razorpay checkout
    const paymentResult = await initiateRazorpayCheckout({
      orderId: orderData.orderId,
      amount: orderData.amount,
      key: orderData.key,
      customerName: paymentOptions.customerName,
      customerEmail: paymentOptions.customerEmail,
      customerPhone: paymentOptions.customerPhone,
    });

    return paymentResult;
  } catch (err) {
    console.error("Payment error:", err);
    throw err;
  }
}
