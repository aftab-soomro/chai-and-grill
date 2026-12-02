// Payment gateway adapter.
//
// The rest of the app only ever calls `paymentGateway.charge({ amount, orderNumber })`
// and expects `{ success, transactionId, message }` back. To accept real money later,
// write another object with the same `charge` method (for example one that calls the
// JazzCash, Easypaisa or Stripe API) and export it here instead — nothing else changes.

const DEMO_PROCESSING_DELAY_MS = 1800;

// DEMO ONLY — no real money moves. It waits a moment to feel like a real gateway,
// then approves the payment and returns a fake transaction id.
const simulatedGateway = {
  name: "Demo gateway (no real money)",
  async charge({ amount, orderNumber }) {
    await new Promise((resolve) => setTimeout(resolve, DEMO_PROCESSING_DELAY_MS));
    return {
      success: true,
      transactionId: `DEMO-${orderNumber}-${Date.now().toString(36).toUpperCase()}`,
      amount,
      message: "Demo payment approved",
    };
  },
};

export const paymentGateway = simulatedGateway;
