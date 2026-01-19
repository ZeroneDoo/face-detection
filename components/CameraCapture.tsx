'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

export default function CameraCapture() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [captured, setCaptured] = useState<string | null>(null)

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      })

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach(track => track.stop())
      }
    }
  }, [])

  const captureImage = () => {
    if (!canvasRef.current || !videoRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    ctx?.drawImage(video, 0, 0)

    const base64 = canvas
      .toDataURL('image/jpeg', 0.8)
      .split(',')[1]

    setCaptured(base64)
  }

  const saveToLocalStorage = (key: string) => {
    if (!captured) return
    localStorage.setItem(key, captured)
    alert('Image saved successfully!')
    location.href = '/face-match'
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow text-center">
      {!captured ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="rounded-lg mb-4 w-full"
          />

          <button
            onClick={captureImage}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Capture
          </button>
        </>
      ) : (
        <>
          <img
            alt='data:image/jpeg;base64'
            src={`data:image/jpeg;base64,${captured}`}
            className="rounded-lg mb-4 w-full"
          />

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setCaptured(null)}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg"
            >
              Retake
            </button>

            <button
              onClick={() => saveToLocalStorage('face_reference_image')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
            >
              Save as Reference
            </button>
          </div>
        </>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
