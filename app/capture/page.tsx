'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Upload, RotateCcw, Save, Check } from 'lucide-react'

export default function FaceRegistration() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [mode, setMode] = useState<'select' | 'webcam' | 'upload'>('select')
  const [captured, setCaptured] = useState<string | null>(null)
  const [streamActive, setStreamActive] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (mode === 'webcam' && !captured) {
      navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            setStreamActive(true)
          }
        })
        .catch(err => {
          console.error('Error accessing camera:', err)
          alert('Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan.')
        })
    }

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach(track => track.stop())
        setStreamActive(false)
      }
    }
  }, [mode, captured])

  const captureImage = () => {
    if (!canvasRef.current || !videoRef.current) return

    const canvas = canvasRef.current
    const video = videoRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext('2d')
    ctx?.drawImage(video, 0, 0)

    const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
    setCaptured(base64)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Harap pilih file gambar')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current
        if (!canvas) return

        canvas.width = img.width
        canvas.height = img.height

        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0)

        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
        setCaptured(base64)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const saveToLocalStorage = () => {
    if (!captured) return
    
    try {
      localStorage.setItem('face_reference_image', captured)
      setSaved(true)
      setTimeout(() => {
        alert('Wajah berhasil didaftarkan!')
        // Redirect ke halaman face-match jika diperlukan
        // window.location.href = '/face-match'
      }, 500)
    } catch (error) {
      alert('Gagal menyimpan gambar. Ukuran file mungkin terlalu besar.')
      console.error(error)
    }
  }

  const reset = () => {
    setCaptured(null)
    setSaved(false)
    if (mode === 'upload' && fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const changeMode = () => {
    reset()
    setMode('select')
  }

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
            Pendaftaran Wajah
          </h1>
          <p className="text-gray-600 mb-8 text-center">
            Pilih metode untuk mendaftarkan wajah Anda
          </p>

          <div className="space-y-4">
            <button
              onClick={() => setMode('webcam')}
              className="w-full flex items-center gap-4 p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="bg-blue-100 p-3 rounded-lg group-hover:bg-blue-200 transition-colors">
                <Camera className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-800">Gunakan Webcam</h3>
                <p className="text-sm text-gray-600">Ambil foto langsung dari kamera</p>
              </div>
            </button>

            <button
              onClick={() => setMode('upload')}
              className="w-full flex items-center gap-4 p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all group"
            >
              <div className="bg-green-100 p-3 rounded-lg group-hover:bg-green-200 transition-colors">
                <Upload className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-800">Upload Gambar</h3>
                <p className="text-sm text-gray-600">Pilih foto dari perangkat Anda</p>
              </div>
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => window.location.href = '/'}
              className="w-full px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ← Kembali ke Halaman Utama
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          {mode === 'webcam' ? 'Ambil Foto dengan Webcam' : 'Upload Foto Wajah'}
        </h1>

        {!captured ? (
          <div className="space-y-4">
            {mode === 'webcam' ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="rounded-xl w-full bg-gray-900"
                />
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={changeMode}
                    className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Kembali
                  </button>
                  <button
                    onClick={captureImage}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    Ambil Foto
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">
                    Klik tombol di bawah untuk memilih gambar
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Pilih Gambar
                  </button>
                </div>
                <button
                  onClick={changeMode}
                  className="w-full px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Kembali
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img
                alt="Captured face"
                src={`data:image/jpeg;base64,${captured}`}
                className="rounded-xl w-full"
              />
              {saved && (
                <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg">
                  <Check className="w-5 h-5" />
                  Tersimpan
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={reset}
                className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Ulangi
              </button>
              <button
                onClick={changeMode}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Ganti Metode
              </button>
              <button
                onClick={saveToLocalStorage}
                disabled={saved}
                className={`px-8 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                  saved 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <Save className="w-5 h-5" />
                Simpan Wajah
              </button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        <div className="mt-6 pt-6 border-t cursor-pointer border-gray-200">
          <button
            onClick={() => window.location.href = '/'}
            className="w-full px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← Kembali ke Halaman Utama
          </button>
        </div>
      </div>
    </div>
  )
}