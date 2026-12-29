import "server-only";

import { createDynamicQrisPayload } from "./qris";

export function getGoPayPaymentMode() {
  const mode = process.env.GOPAY_PAYMENT_MODE || "static-notification";
  if (mode !== "static-notification") {
    throw configurationError("GOPAY_PAYMENT_MODE harus berupa static-notification.");
  }
  return mode;
}

function configurationError(message = "Integrasi pembayaran GoPay Merchant belum dikonfigurasi.") {
  const error = new Error(message);
  error.code = "GOPAY_NOT_CONFIGURED";
  return error;
}

export function createStaticGoPayPayment(amount, staticPayload) {
  if (!staticPayload) {
    throw configurationError("QRIS statis untuk destinasi ini belum dikonfigurasi.");
  }
  return {
    transactionId: null,
    qrPayload: createDynamicQrisPayload(staticPayload, amount),
    paymentUrl: null,
  };
}
