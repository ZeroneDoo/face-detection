"use client";

import { useState, useRef, useEffect } from "react";

const STORAGE_KEY = "facedetect_registered_face";

type CameraDevice = {
  deviceId: string;
  label: string;
};

export default function FaceRegistration({ onComplete }: { onComplete: (faceBase64: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [activeTab, setActiveTab] = useState<"camera" | "upload">("camera");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [hasRegisteredFace, setHasRegisteredFace] = useState(() => {
    if (typeof window !== "undefined") {
      return !!localStorage.getItem(STORAGE_KEY);
    }
    return false;
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Enumerate cameras
  useEffect(() => {
    const enumerate = async () => {
      try {
        // Request permission first to get device labels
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

  // Start / stop camera when activeTab or selectedCameraId changes
  useEffect(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    if (activeTab !== "camera" || !selectedCameraId) return;

    navigator.mediaDevices
      .getUserMedia({ video: { deviceId: { exact: selectedCameraId } }, audio: false })
      .then((newStream) => {
        streamRef.current = newStream;
        if (videoRef.current) videoRef.current.srcObject = newStream;
      })
      .catch(() => setError("Camera access denied. Please allow camera permission or use file upload."));

    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [activeTab, selectedCameraId]);

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight">Step 1: Register Your Face</h2>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            Capture or upload a clear photo of your face. This will be stored locally for verification.
          </p>
        </div>
        <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <div className="flex h-full items-center justify-center text-zinc-500 dark:text-zinc-400">
            Loading...
          </div>
        </div>
      </div>
    );
  }

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Ensure video is ready (has dimensions)
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError("Video not ready yet. Please wait a moment and try again.");
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setPreview(dataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const saveFace = () => {
    if (!preview) return;
    setIsLoading(true);

    const base64 = preview.split(",")[1];
    localStorage.setItem(STORAGE_KEY, base64);

    setTimeout(() => {
      setIsLoading(false);
      onComplete(base64);
    }, 500);
  };

  const switchCamera = (deviceId: string) => {
    setSelectedCameraId(deviceId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight">Step 1: Register Your Face</h2>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">
          Capture or upload a clear photo of your face. This will be stored locally for verification.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-900/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Camera selector */}
      {activeTab === "camera" && cameras.length > 1 && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Camera:</label>
          <select
            value={selectedCameraId}
            onChange={(e) => switchCamera(e.target.value)}
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          >
            {cameras.map((cam) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab("camera")}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "camera"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }`}
        >
          Camera
        </button>
        <button
          onClick={() => setActiveTab("upload")}
          className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "upload"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }`}
        >
          Upload File
        </button>
      </div>

      {/* Camera view / Upload */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {activeTab === "camera" ? (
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
            <button
              onClick={captureFrame}
              disabled={isLoading}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-white/90 px-6 py-2.5 text-sm font-medium text-zinc-900 backdrop-blur-sm transition-colors hover:bg-white dark:bg-zinc-100/90 dark:text-zinc-900 disabled:opacity-50"
            >
              {isLoading ? "Saving..." : "Capture Photo"}
            </button>
          </>
        ) : activeTab === "upload" ? (
          <label className="flex h-full w-full flex-col items-center justify-center gap-4 cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="face-upload"
            />
            <svg className="size-12 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-zinc-500 dark:text-zinc-400">Click or drag to upload</span>
          </label>
        ) : null}

        {/* Preview overlay */}
        {preview && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <img src={preview} alt="Captured face" className="max-h-[80%] max-w-[80%] rounded-lg shadow-xl" />
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-4 justify-center">
        {preview && (
          <button
            onClick={saveFace}
            disabled={isLoading}
            className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50"
          >
            {isLoading ? "Saving..." : "Save Face"}
          </button>
        )}
        {hasRegisteredFace && (
          <button
            onClick={() => {
              localStorage.removeItem(STORAGE_KEY);
              setPreview(null);
              setError(null);
            }}
            className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Clear & Retake
          </button>
        )}
      </div>

      {hasRegisteredFace && !preview && (
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          Face already registered. <span className="font-medium">Proceed to verification</span> or retake.
        </p>
      )}
    </div>
  );
}