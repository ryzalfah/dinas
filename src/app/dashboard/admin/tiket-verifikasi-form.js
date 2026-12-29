"use client";

import { useEffect, useRef, useState } from "react";

const FIELD_CLASS =
  "mt-1 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-sm text-[#101828] outline-none focus:border-[#0092B8]";

function getErrorMessage(error) {
  if (error instanceof Error && error.name === "NotAllowedError") {
    return "Browser menolak akses kamera. Izinkan kamera untuk situs ini dari ikon gembok/pengaturan situs, lalu muat ulang halaman.";
  }
  if (error instanceof Error && error.name === "NotFoundError") {
    return "Tidak ada kamera yang tersedia. Sambungkan kamera atau pilih kamera lain.";
  }
  if (error instanceof Error && error.name === "NotReadableError") {
    return "Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.";
  }
  if (error instanceof Error && error.name === "OverconstrainedError") {
    return "Browser tidak dapat membuka kamera dengan setelan yang diminta. Muat ulang halaman, lalu coba kamera lain.";
  }
  if (error instanceof Error && error.name === "AbortError") {
    return "Browser membatalkan pembukaan kamera. Tutup aplikasi lain yang menggunakan kamera lalu coba lagi.";
  }
  if (error instanceof Error && error.name === "SecurityError") {
    return "Akses kamera memerlukan HTTPS atau localhost.";
  }
  if (error instanceof Error && error.name === "NotSupportedError") {
    return "Browser tidak mendukung pemutaran pratinjau kamera. Coba browser terbaru.";
  }
  return error instanceof Error
    ? `Kamera gagal dibuka (${error.name}): ${error.message}`
    : "Kamera gagal dibuka. Periksa izin kamera browser dan coba lagi.";
}

function extractCode(value) {
  const input = value.trim();
  if (!input) return "";

  try {
    const url = new URL(input);
    return url.searchParams.get("code") || input;
  } catch {
    return input;
  }
}

export default function TicketVerificationForm({ initialCode = "" }) {
  const [code, setCode] = useState(initialCode);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanHint, setScanHint] = useState("");
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const videoRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const scannerControlsRef = useRef(null);
  const scanHandledRef = useRef(false);
  const scanSessionRef = useRef(0);
  const scanHintTimeoutRef = useRef(null);

  async function requestCameraStream(cameraId) {
    if (cameraId) {
      try {
        return await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { deviceId: { exact: cameraId } },
        });
      } catch (error) {
        if (!(error instanceof Error) || !["OverconstrainedError", "NotFoundError"].includes(error.name)) {
          throw error;
        }
      }
    }

    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
    } catch (error) {
      if (!(error instanceof Error) || !["OverconstrainedError", "NotFoundError"].includes(error.name)) {
        throw error;
      }
      return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    }
  }

  function stopScanner() {
    scanSessionRef.current += 1;
    scannerControlsRef.current?.stop();
    scannerControlsRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    clearTimeout(scanHintTimeoutRef.current);
    scanHintTimeoutRef.current = null;
    setIsScanning(false);
    setScanHint("");
  }

  useEffect(() => () => {
    scanSessionRef.current += 1;
    scannerControlsRef.current?.stop();
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    clearTimeout(scanHintTimeoutRef.current);
  }, []);

  async function verifyCode(value) {
    setTicket(null);
    setError("");
    setIsVerifying(true);

    try {
      const response = await fetch("/api/admin/tickets/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: extractCode(value) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Tiket gagal diverifikasi.");
      setTicket(result.ticket);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Tiket gagal diverifikasi.");
    } finally {
      setIsVerifying(false);
    }
  }

  async function startScanner(cameraId = selectedCameraId) {
    setError("");
    setScanHint("");
    setTicket(null);
    scanHandledRef.current = false;
    const scanSession = ++scanSessionRef.current;

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError("Browser memblokir kamera karena halaman tidak aman. Buka situs melalui HTTPS atau localhost.");
      return;
    }

    setIsScanning(true);
    setScanHint("Meminta izin kamera...");
    try {
      const stream = await requestCameraStream(cameraId);
      if (scanSession !== scanSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      mediaStreamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        throw new Error("Elemen pratinjau kamera tidak tersedia.");
      }
      video.srcObject = stream;
      await video.play();
      if (scanSession !== scanSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      setScanHint("Kamera aktif. Arahkan QR ke tengah pratinjau.");

      const availableCameras = await navigator.mediaDevices.enumerateDevices();
      if (scanSession !== scanSessionRef.current) return;
      const videoDevices = availableCameras.filter((device) => device.kind === "videoinput");
      setCameras(videoDevices.map((device, index) => ({
        id: device.deviceId,
        label: device.label || `Kamera ${index + 1}`,
      })));
      const activeDeviceId = stream.getVideoTracks()[0]?.getSettings().deviceId;
      if (activeDeviceId) setSelectedCameraId(activeDeviceId);

      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (scanSession !== scanSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const reader = new BrowserQRCodeReader();
      const controls = await reader.decodeFromVideoElement(
        video,
        (result, _scanError, scanControls) => {
          if (!result || scanHandledRef.current || scanSession !== scanSessionRef.current) return;

          scanHandledRef.current = true;
          scanControls?.stop();
          scannerControlsRef.current?.stop();
          scannerControlsRef.current = null;
          mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
          clearTimeout(scanHintTimeoutRef.current);
          scanHintTimeoutRef.current = null;
          setIsScanning(false);
          setScanHint("");

          const scannedCode = result.getText();
          setCode(scannedCode);
          void verifyCode(scannedCode);
        }
      );
      if (scanSession !== scanSessionRef.current) {
        controls.stop();
        return;
      }
      scannerControlsRef.current = controls;
      if (scanHandledRef.current) {
        controls.stop();
        scannerControlsRef.current = null;
      }
      if (scanSession === scanSessionRef.current) {
        setScanHint("Kamera aktif. Arahkan QR ke tengah pratinjau dan pastikan QR cukup terang.");
        scanHintTimeoutRef.current = setTimeout(() => {
          if (scanSession === scanSessionRef.current && !scanHandledRef.current) {
            setScanHint("QR belum terbaca. Coba pilih kamera lain, dekatkan QR, atau naikkan kecerahan layar tiket.");
          }
        }, 10000);
      }
    } catch (caughtError) {
      if (scanSession !== scanSessionRef.current) return;
      scannerControlsRef.current?.stop();
      scannerControlsRef.current = null;
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setIsScanning(false);
      clearTimeout(scanHintTimeoutRef.current);
      scanHintTimeoutRef.current = null;
      setError(getErrorMessage(caughtError));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    stopScanner();
    await verifyCode(code);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-bold text-[#101828]">Pindai atau masukkan QR tiket</h2>
        <p className="mt-2 text-sm leading-6 text-[#667085]">
          Pindai QR tiket dari halaman riwayat pembelian, atau masukkan kode/tautan secara manual. Setiap verifikasi dicatat; tiket tetap dapat diverifikasi berulang pada tanggal kunjungannya.
        </p>
        <div className="mt-5 space-y-3">
          <div className={`${isScanning ? "block" : "hidden"} overflow-hidden rounded-xl bg-black`}>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="aspect-video w-full object-cover"
              aria-label="Pratinjau kamera pemindai QR"
            />
          </div>
          <button
            type="button"
            onClick={isScanning ? stopScanner : startScanner}
            disabled={isVerifying}
            className="rounded-lg border border-[#0092B8] px-5 py-2.5 text-sm font-semibold text-[#007595] hover:bg-[#F0FBFD] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isScanning ? "Tutup kamera" : "Pindai dengan kamera"}
          </button>
          {isScanning && cameras.length > 1 && (
            <label className="block text-sm font-medium text-[#344054]">
              Pilih kamera
              <select
                value={selectedCameraId}
                onChange={(event) => {
                  const cameraId = event.target.value;
                  stopScanner();
                  setSelectedCameraId(cameraId);
                  void startScanner(cameraId);
                }}
                className={FIELD_CLASS}
              >
                <option value="">Kamera belakang (otomatis)</option>
                {cameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>{camera.label}</option>
                ))}
              </select>
            </label>
          )}
          {isScanning && (
            <p role="status" className="text-sm text-[#667085]">
              {scanHint || "Mengaktifkan kamera..."}
            </p>
          )}
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-[#344054]">
            Kode atau tautan tiket
            <input
              type="text"
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Tempel kode tiket atau tautan QR"
              autoComplete="off"
              className={FIELD_CLASS}
              disabled={isVerifying}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isVerifying}
            className="rounded-lg bg-[#0092B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007ea3] disabled:cursor-wait disabled:opacity-60"
          >
            {isVerifying ? "Memverifikasi..." : "Verifikasi tiket"}
          </button>
        </form>
      </section>

      {ticket && (
        <section role="status" className="rounded-2xl border border-[#ABEFC6] bg-[#ECFDF3] p-5 sm:p-7">
          <p className="text-sm font-bold uppercase tracking-wide text-[#027A48]">Tiket asli dan pembayaran terkonfirmasi</p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-[#667085]">Destinasi</dt><dd className="font-semibold text-[#101828]">{ticket.destination}</dd></div>
            <div><dt className="text-[#667085]">Pemesan</dt><dd className="font-semibold text-[#101828]">{ticket.buyer}</dd></div>
            <div><dt className="text-[#667085]">Tanggal kunjungan</dt><dd className="font-semibold text-[#101828]">{ticket.visitDate}</dd></div>
            <div><dt className="text-[#667085]">Jumlah tiket</dt><dd className="font-semibold text-[#101828]">{ticket.adultCount} dewasa, {ticket.childCount} anak</dd></div>
            <div><dt className="text-[#667085]">Kendaraan</dt><dd className="font-semibold text-[#101828]">{ticket.vehicle}</dd></div>
            <div><dt className="text-[#667085]">Total pembayaran</dt><dd className="font-semibold text-[#101828]">Rp {Number(ticket.totalAmount).toLocaleString("id-ID")}</dd></div>
          </dl>
          <p className="mt-4 border-t border-[#ABEFC6] pt-4 text-sm font-semibold text-[#027A48]">
            Verifikasi ke-{ticket.verificationCount} berhasil dicatat. Tiket dapat digunakan maksimal 2 kali.
          </p>
        </section>
      )}
    </div>
  );
}
