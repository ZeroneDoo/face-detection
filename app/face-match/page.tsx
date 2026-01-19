'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Upload, RotateCcw, CheckCircle, XCircle } from 'lucide-react'

export default function FaceMatching() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [mode, setMode] = useState<'select' | 'webcam' | 'upload'>('select')
  const [captured, setCaptured] = useState<string | null>(null)
  const [referenceImage, setReferenceImage] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [matchResult, setMatchResult] = useState<{ isMatch: boolean; confidence?: number, message?: string} | null>(null)

  useEffect(() => {
    // Load reference image from localStorage
    const savedImage = localStorage.getItem('face_reference_image')
    setReferenceImage(savedImage)
  }, [])

  useEffect(() => {
    if (mode === 'webcam' && !captured) {
      navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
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

  const checkFaceMatch = async () => {
    if (!captured || !referenceImage) {
      alert('Gambar tidak tersedia untuk pengecekan')
      return
    }

    setIsChecking(true)
    setMatchResult(null)

    try {
      // Di sini Anda bisa panggil sistem pengecekan Anda
      // Contoh:
      // const result = await yourFaceMatchingFunction(referenceImage, captured)
      // setMatchResult(result)

      // Simulasi untuk demo (hapus ini dan ganti dengan sistem Anda)
        const bodyJson =  JSON.stringify({
            ref: referenceImage,
            real: captured
        })

        const res = await fetch('/api/face-match', {
            method: 'post',
            headers : {
                'Content-Type' : 'application/json '
            },
            body: bodyJson
        })
        if (res.ok) {
            const json = await res.json()
            setMatchResult({ 
                isMatch : json.code == '200', 
                confidence: json.score ?? 0.0,
                message: json.message
            })
        }else{
            setMatchResult({ 
                isMatch : false, 
                confidence: 0.0,
            })
            throw res.text()
        }
    } catch (error) {
      console.error('Error checking face match:', error)
      alert('Terjadi kesalahan saat mencocokkan wajah')
    } finally {
      setIsChecking(false)
    }
  }

  const reset = () => {
    setCaptured(null)
    setMatchResult(null)
    if (mode === 'upload' && fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const changeMode = () => {
    reset()
    setMode('select')
  }

  if (!referenceImage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Wajah Referensi Tidak Ditemukan
          </h1>
          <p className="text-gray-600 mb-6">
            Anda perlu mendaftarkan wajah terlebih dahulu sebelum melakukan pencocokan.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Daftar Wajah
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">
            Pencocokan Wajah
          </h1>
          <p className="text-gray-600 mb-8 text-center">
            Pilih metode untuk mencocokkan wajah Anda
          </p>

          <div className="space-y-4">
            <button
              onClick={() => setMode('webcam')}
              className="w-full flex items-center gap-4 p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all group"
            >
              <div className="bg-purple-100 p-3 rounded-lg group-hover:bg-purple-200 transition-colors">
                <Camera className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-800">Gunakan Webcam</h3>
                <p className="text-sm text-gray-600">Ambil foto langsung dari kamera</p>
              </div>
            </button>

            <button
              onClick={() => setMode('upload')}
              className="w-full flex items-center gap-4 p-6 border-2 border-gray-200 rounded-xl hover:border-pink-500 hover:bg-pink-50 transition-all group"
            >
              <div className="bg-pink-100 p-3 rounded-lg group-hover:bg-pink-200 transition-colors">
                <Upload className="w-6 h-6 text-pink-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-800">Upload Gambar</h3>
                <p className="text-sm text-gray-600">Pilih foto dari perangkat Anda</p>
              </div>
            </button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Wajah referensi sudah terdaftar ✓
            </p>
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 flex items-center justify-center p-4">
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
                    className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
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
                    className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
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
              {matchResult && (
                <div className={`absolute top-4 right-4 px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg ${
                  matchResult.isMatch 
                    ? 'bg-green-500 text-white' 
                    : 'bg-red-500 text-white'
                }`}>
                  {matchResult.isMatch ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Cocok {matchResult.confidence ? `(${(matchResult.confidence * 100).toFixed(1)}%)` : ''}
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" />
                      Tidak Cocok
                    </>
                  )}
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
                onClick={checkFaceMatch}
                disabled={isChecking}
                className={`px-8 py-3 rounded-lg transition-colors flex items-center gap-2 ${
                  isChecking
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                }`}
              >
                {isChecking ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Memeriksa...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Cocokkan Wajah
                  </>
                )}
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