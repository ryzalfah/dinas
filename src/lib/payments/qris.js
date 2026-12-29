import "server-only";

const QRIS_TAG_PATTERN = /^\d{2}$/;
const MAX_AMOUNT = 9999999999999;

function parseEmvFields(payload) {
  const fields = [];
  let offset = 0;

  while (offset < payload.length) {
    if (offset + 4 > payload.length) {
      throw new Error("Payload QRIS tidak valid.");
    }

    const tag = payload.slice(offset, offset + 2);
    const lengthText = payload.slice(offset + 2, offset + 4);
    if (!QRIS_TAG_PATTERN.test(tag) || !/^\d{2}$/.test(lengthText)) {
      throw new Error("Payload QRIS tidak valid.");
    }

    const length = Number(lengthText);
    const valueStart = offset + 4;
    const valueEnd = valueStart + length;
    if (valueEnd > payload.length) {
      throw new Error("Payload QRIS tidak valid.");
    }

    fields.push({ tag, value: payload.slice(valueStart, valueEnd) });
    offset = valueEnd;
  }

  return fields;
}

function crc16Ccitt(payload) {
  let crc = 0xffff;
  for (let index = 0; index < payload.length; index += 1) {
    crc ^= payload.charCodeAt(index) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function encodeEmvField({ tag, value }) {
  if (value.length > 99) throw new Error(`Nilai QRIS untuk tag ${tag} terlalu panjang.`);
  return `${tag}${String(value.length).padStart(2, "0")}${value}`;
}

export function createDynamicQrisPayload(staticPayload, amount) {
  if (
    typeof staticPayload !== "string"
    || !staticPayload
    || /[^\x20-\x7e]/.test(staticPayload)
    || !Number.isSafeInteger(amount)
    || amount <= 0
    || amount > MAX_AMOUNT
  ) {
    throw new Error("Konfigurasi QRIS statis atau nominal pembayaran tidak valid.");
  }

  const fields = parseEmvFields(staticPayload);
  if (new Set(fields.map(({ tag }) => tag)).size !== fields.length) {
    throw new Error("Payload QRIS memiliki tag yang berulang.");
  }
  const crcIndex = fields.findIndex(({ tag }) => tag === "63");
  if (
    crcIndex !== fields.length - 1
    || fields[crcIndex].value.length !== 4
    || fields.filter(({ tag }) => tag === "63").length !== 1
  ) {
    throw new Error("Payload QRIS statis tidak memiliki checksum yang valid.");
  }

  const crcFieldStart = staticPayload.lastIndexOf("6304");
  if (
    crcFieldStart < 0
    || crc16Ccitt(staticPayload.slice(0, crcFieldStart + 4)) !== fields[crcIndex].value
  ) {
    throw new Error("Checksum payload QRIS statis tidak valid.");
  }

  const initiationMethod = fields.find(({ tag }) => tag === "01");
  if (
    !fields.some(({ tag }) => tag === "00")
    || !fields.some(({ tag }) => tag === "53")
    || !fields.some(({ tag }) => tag === "58")
    || initiationMethod?.value !== "11"
    || fields.some(({ tag }) => tag === "54")
  ) {
    throw new Error("Payload harus berupa QRIS statis tanpa nominal.");
  }

  const dynamicFields = [];
  for (const field of fields.slice(0, crcIndex)) {
    if (field.tag === "01") {
      dynamicFields.push({ ...field, value: "12" });
    } else {
      dynamicFields.push(field);
    }
    if (field.tag === "53") {
      dynamicFields.push({ tag: "54", value: String(amount) });
    }
  }

  const body = dynamicFields.map(encodeEmvField).join("");
  const crcInput = `${body}6304`;
  return `${crcInput}${crc16Ccitt(crcInput)}`;
}

export function parseQrisNotificationAmount(notificationText) {
  if (typeof notificationText !== "string" || notificationText.length > 500) return null;
  const match = notificationText.match(/\bRp\.?\s*([\d][\d.,]*)/i);
  if (!match) return null;

  const digits = match[1].replace(/[.,]/g, "");
  const amount = Number(digits);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

export function parseQrisNotificationAmounts(notificationText) {
  if (typeof notificationText !== "string" || notificationText.length > 500) return [];
  const matches = notificationText.matchAll(/\bRp\.?\s*([\d][\d.,]*)/gi);
  const amounts = [];
  for (const match of matches) {
    const digits = match[1].replace(/[.,]/g, "");
    const amount = Number(digits);
    if (Number.isSafeInteger(amount) && amount > 0 && !amounts.includes(amount)) {
      amounts.push(amount);
    }
  }
  return amounts;
}
