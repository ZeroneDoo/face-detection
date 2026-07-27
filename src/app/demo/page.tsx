"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import FaceRegistration from "@/components/demo/FaceRegistration";
import FaceVerification from "@/components/demo/FaceVerification";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const STORAGE_KEY = "facedetect_registered_face";

export default function DemoPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [registeredFace, setRegisteredFace] = useState<string | null>(null);

  // Check for existing registered face on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setRegisteredFace(stored);
      setStep(2);
    }
  }, []);

  const handleRegistrationComplete = (faceBase64: string) => {
    setRegisteredFace(faceBase64);
    setStep(2);
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setRegisteredFace(null);
    setStep(1);
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4">
        <div className="mx-auto max-w-2xl">
        {/* Progress indicator */}
        <div className="mb-8 flex items-center justify-between">
          <div
            className={`flex items-center gap-2 ${
              step === 1 ? "text-zinc-900 dark:text-white" : "text-zinc-400"
            }`}
          >
            <div
              className={`flex size-8 items-center justify-center rounded-full text-sm font-medium ${
                step === 1
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400"
              }`}
            >
              1
            </div>
            <span className="font-medium hidden sm:inline">Register</span>
          </div>
          <div
            className={`flex h-1 flex-1 max-w-xs ${
              step === 2 ? "bg-zinc-900 dark:bg-white" : "bg-zinc-200 dark:bg-zinc-700"
            }`}
          />
          <div
            className={`flex items-center gap-2 ${
              step === 2 ? "text-zinc-900 dark:text-white" : "text-zinc-400"
            }`}
          >
            <div
              className={`flex size-8 items-center justify-center rounded-full text-sm font-medium ${
                step === 2
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400"
              }`}
            >
              2
            </div>
            <span className="font-medium hidden sm:inline">Verify</span>
          </div>
        </div>

        {/* Step content */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {step === 1 && (
            <FaceRegistration onComplete={handleRegistrationComplete} />
          )}
          {step === 2 && <FaceVerification onClear={handleReset} />}
        </div>

        {/* Reset link */}
        {step === 2 && (
          <div className="mt-6 text-center">
            <button
              onClick={handleReset}
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              ← Start over (register a different face)
            </button>
          </div>
        )}

        {/* Info note */}
        <div className="mt-8 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h4 className="font-medium text-zinc-900 dark:text-white">How it works</h4>
          <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex size-1.5 shrink-0 rounded-full bg-zinc-400" />
              <span>
                <strong>Step 1:</strong> Your face photo is captured and stored locally in your browser
                (localStorage) as a base64-encoded image. No data leaves your device.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex size-1.5 shrink-0 rounded-full bg-zinc-400" />
              <span>
                <strong>Step 2:</strong> Live camera frames are sent to the verification API along with
                your stored face. The API compares both faces and returns a match score.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex size-1.5 shrink-0 rounded-full bg-zinc-400" />
              <span>
                <strong>Privacy:</strong> Your registered face never leaves your browser except during
                verification API calls. Click "Clear Registered Face" to delete it anytime.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </main>
    <Footer />
  </>
  );
}