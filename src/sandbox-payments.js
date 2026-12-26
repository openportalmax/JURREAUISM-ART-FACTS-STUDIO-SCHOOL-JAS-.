// This adapter never sends a network request or accepts a payment credential.
// Deterministic references let a repeated operation reconcile with its ledger row.
export const sandboxPayments = Object.freeze({
  capture(orderId, amount, outcome) {
    if (outcome === 'decline') return { status: 'declined' };
    return { status: 'paid', reference: `sandbox_capture_${orderId}`, amount, fee: Math.floor(amount / 50) };
  },
  refund(orderId, amount) {
    return { reference: `sandbox_refund_${orderId}`, amount, fee: 0 };
  }
});
