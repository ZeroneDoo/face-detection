"use client";

import { useState, useRef, useEffect, useCallback } from "react";

const STORAGE_KEY = "facedetect_registered_face";
const API_URL = "/api/face";

type VerificationResult = {
  score: number;
  code: string;
  message: string;
} | null;

type CameraDevice = {
  deviceId: string;
  label: string;
};

export default function FaceVerification({ onClear }: { onClear?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [result, setResult] = useState<VerificationResult>(null);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [registeredFace, setRegisteredFace] = useState<string | null>(null);
  const [hasRegisteredFace, setHasRegisteredFace] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const intervalRef = useRef<number | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);
  const [mounted, setMounted] = useState(false);
  const [shouldContinueAutoVerify, setShouldContinueAutoVerify] = useState(true);
  const [isCancelled, setIsCancelled] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Enumerate cameras
  useEffect(() => {
    const enumerate = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(s => s.getTracks().forEach(t => t.stop()));
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices
          .filter((d): d is MediaDeviceInfo => d.kind === "videoinput")
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `Camera ${d.deviceId.slice(0, 8)}` }));
        setCameras(videoDevices);
        if (videoDevices.length > 0 && !selectedCameraId) {
          setSelectedCameraId(videoDevices[0].deviceId);
        }
      } catch {
        setError("Could not enumerate cameras. Please allow camera permission.");
      }
    };
    enumerate();
  }, []);

  // Get registered face from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setRegisteredFace(stored);
      setHasRegisteredFace(true);
    }
  }, []);

  // Start camera with selected device
  useEffect(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setIsCameraActive(false);

    if (!hasRegisteredFace || !selectedCameraId) return;

    navigator.mediaDevices
      .getUserMedia({ video: { deviceId: { exact: selectedCameraId } }, audio: false })
      .then((newStream) => {
        streamRef.current = newStream;
        console.log(newStream)
        setIsCameraActive(true);
      })
      .catch(() => {
        console.log("errir")
        setError("Camera access denied. Please allow camera permission.");
        setIsCameraActive(false);
      });

    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setIsCameraActive(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [hasRegisteredFace, selectedCameraId]);

  // Attach stream to video element when it mounts
  useEffect(() => {
    if (isCameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraActive]);

  // Capture and send frame for verification
  const verifyFrame = useCallback(async (): Promise<boolean> => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !registeredFace || isVerifying) return true;

    // Check camera availability: stream exists, tracks are live, video has dimensions
    const stream = streamRef.current;
    const hasActiveStream = stream && stream.getTracks().some((t) => t.readyState === "live");
    if (!hasActiveStream || video.videoWidth === 0 || video.videoHeight === 0) {
      setError("Camera not available. Please check camera permission or try switching cameras.");
      return true; // Continue retrying
    }

    // Ensure video is ready (has dimensions)
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError("Video not ready yet. Please wait a moment and try again.");
      return true; // Continue retrying
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return true;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Convert to base64
    const currentFaceBase64 = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];

    setIsVerifying(true);
    setError(null);

    try {
      abortRef.current = new AbortController();
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ref: registeredFace,
          real: currentFaceBase64,
        }),
        signal: abortRef.current.signal,
      });

      const data = await response.json();
      setResult(data as VerificationResult);

      // Determine if we should continue auto-verifying
      // Stop if: successful match with score >= 85
      // Continue if: error (400), network error, or confidence < 0.85
      const score = data?.score ?? 0;
      // const isMatch = data?.message === "FACE MATCH";
      const shouldContinue = !response.ok || score < 0.85;

      return shouldContinue;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return false;
      setError("Verification failed. Please check your connection.");
      return true; // Continue retrying on network error
    } finally {
      abortRef.current = null;
      setIsVerifying(false);
    }
  }, [registeredFace, isVerifying]);

  // Auto-verify every 2 seconds (only continues on failure conditions)
  useEffect(() => {
    if (!hasRegisteredFace || !shouldContinueAutoVerify || isCancelled) return;

    const runVerification = async () => {
      const shouldContinue = await verifyFrame();
      setFrameCount((c) => c + 1);

      if (!shouldContinue) {
        setShouldContinueAutoVerify(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    intervalRef.current = window.setInterval(runVerification, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [hasRegisteredFace, verifyFrame, shouldContinueAutoVerify, isCancelled]);

  // Reset auto-verify state when face registration changes
    useEffect(() => {
      setShouldContinueAutoVerify(true);
    }, [hasRegisteredFace]);

    // Manual verify button
  const handleManualVerify = async () => {
    const shouldContinue = await verifyFrame();
    setFrameCount((c) => c + 1);

    if (!shouldContinue) {
      setShouldContinueAutoVerify(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  };

  const switchCamera = (deviceId: string) => {
    setSelectedCameraId(deviceId);
  };

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight">Step 2: Verify Your Face</h2>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            Position your face in the frame. Verification runs automatically every 2 seconds.
          </p>
        </div>
        <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <div className="flex h-full items-center justify-center text-zinc-500 dark:text-zinc-400">
            Starting camera...
          </div>
        </div>
      </div>
    );
  }

  if (!hasRegisteredFace) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
          <svg className="size-8 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold">No Face Registered</h3>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          Please complete Step 1 to register your face first.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight">Step 2: Verify Your Face</h2>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          Position your face in the frame. Verification runs automatically every 2 seconds.
        </p>
      </div>

      {/* Camera selector */}
      {cameras.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Camera:</label>
          <select
            value={selectedCameraId}
            onChange={(e) => switchCamera(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          >
            {cameras.map((cam) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Camera view */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {isCameraActive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
            <canvas ref={canvasRef} className="hidden" />
            {/* Face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg className="size-48 text-white/50" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2">
                <ellipse cx="100" cy="100" rx="60" ry="75" />
                <circle cx="75" cy="85" r="4" />
                <circle cx="125" cy="85" r="4" />
                <path d="M70 125 Q100 145 130 125" strokeWidth="2" />
              </svg>
            </div>

            {/* Status indicator */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <div className="flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                <span className={`size-2 rounded-full ${isVerifying ? "bg-yellow-400 animate-pulse" : "bg-emerald-400"}`} />
                {isVerifying ? "Verifying..." : "Live"}
              </div>
              <button
                onClick={handleManualVerify}
                disabled={isVerifying}
                className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-zinc-900 backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-50 dark:bg-zinc-100/90 dark:text-zinc-900"
              >
                Verify Now
              </button>
            </div>

            {/* Frame counter */}
            <div className="absolute bottom-4 left-4 text-xs text-white/80">
              Frames checked: {frameCount}
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-500 dark:text-zinc-400">
            Starting camera...
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div
          className={`rounded-xl p-6 text-center ${
            result.message === "FACE MATCH"
              ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/30 dark:bg-emerald-900/20"
              : "border-red-200 bg-red-50 dark:border-red-900/30 dark:bg-red-900/20"
          }`}
        >
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full">
            {result.message === "FACE MATCH" ? (
              <svg className="size-6 text-emerald-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg className="size-6 text-red-600 dark:text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            )}
          </div>
          <h3 className="text-xl font-semibold capitalize">
            {result.message?.toLowerCase().replace(/_/g, " ") ?? 'no result'}
          </h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Confidence score: <span className="font-mono font-semibold">{result.score}</span>
          </p>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500">
            API code: {result.code}
          </p>
        </div>
      )}

      {/* Cancel button */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            if (isCancelled) {
              setError(null);
              setIsCancelled(false);
              setShouldContinueAutoVerify(true);
              return;
            }

            abortRef.current?.abort();
            if (intervalRef.current) clearInterval(intervalRef.current);
            setShouldContinueAutoVerify(false);
            setIsCancelled(true);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {isCancelled ? (
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          ) : (
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          )}
          {isCancelled ? "Verify Again" : "Cancel"}
        </button>
      </div>
    </div>
  );
}
