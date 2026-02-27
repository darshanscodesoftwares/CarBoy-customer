/**
 * Payment Service - Placeholder for future payment gateway integration
 * Currently serves as a dummy service for the booking flow
 */

const CUSTOMER_API_URL =
  import.meta.env.VITE_CUSTOMER_API_BASE_URL || "http://localhost:5005";

export async function initiatePayment(requestId) {
  // Placeholder function - payment gateway not implemented yet
  console.log("Payment initiated for requestId:", requestId);

  // Future implementation will call the actual payment gateway here:
  // const res = await axios.post(
  //   `${CUSTOMER_API_URL}/api/customer/create-payment`,
  //   { requestId }
  // );
  // return res.data;

  return { success: true, requestId };
}
