'use client'

import { useEffect, useState } from 'react'
import { UserPlus, UserCheck, Shield, Fingerprint } from 'lucide-react'

export default function HomePage() {
  const [hasRegistered, setHasRegistered] = useState(false)

  useEffect(() => {
    // Check if user has registered face
    const savedImage = localStorage.getItem('face_reference_image')
    // setHasRegistered(!!savedImage)
  }, [])

  const navigateTo = (path: string) => {
    // Untuk demo, kita akan menampilkan alert
    // Ganti dengan router navigation di Next.js: router.push(path)
    // alert(`Navigasi ke: ${path}`)
    window.location.href = path
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      {/* Header */}
      <div className="pt-12 pb-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl mb-6 shadow-lg">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Face Recognition System
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Sistem pengenalan wajah yang aman dan mudah digunakan untuk verifikasi identitas Anda
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 pb-12">
        {/* Status Badge */}
        {hasRegistered && (
          <div className="mb-8 flex justify-center">
            <div className="bg-green-100 border-2 border-green-300 text-green-800 px-6 py-3 rounded-full flex items-center gap-2 shadow-sm">
              <Fingerprint className="w-5 h-5" />
              <span className="font-semibold">Wajah Anda sudah terdaftar</span>
            </div>
          </div>
        )}

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Card 1: Register Face */}
          <div 
            onClick={() => navigateTo('/capture')}
            className="group bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
          >
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-8 text-white">
              <div className="bg-white/20 backdrop-blur-sm w-16 h-16 rounded-xl flex items-center justify-center mb-4 group-hover:bg-white/30 transition-colors">
                <UserPlus className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">
                Daftar Wajah
              </h2>
              <p className="text-blue-100">
                Daftarkan wajah Anda untuk pertama kali
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Gunakan webcam atau upload foto</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Data tersimpan dengan aman</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Proses cepat dan mudah</span>
                </li>
              </ul>
              <div className="mt-6 flex items-center justify-between text-blue-600 font-semibold group-hover:text-blue-700">
                <span>Mulai Pendaftaran</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Card 2: Face Match */}
          <div 
            onClick={() => navigateTo('/face-match')}
            className="group bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
          >
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-8 text-white">
              <div className="bg-white/20 backdrop-blur-sm w-16 h-16 rounded-xl flex items-center justify-center mb-4 group-hover:bg-white/30 transition-colors">
                <UserCheck className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">
                Cocokkan Wajah
              </h2>
              <p className="text-purple-100">
                Verifikasi identitas dengan pencocokan wajah
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Verifikasi identitas real-time</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Hasil instan dan akurat</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">Teknologi pengenalan tingkat tinggi</span>
                </li>
              </ul>
              <div className="mt-6 flex items-center justify-between text-purple-600 font-semibold group-hover:text-purple-700">
                <span>Mulai Verifikasi</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/80">
          <div className="flex items-start gap-4">
            <div className="bg-blue-100 p-3 rounded-lg flex-shrink-0">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                Keamanan & Privasi Terjamin
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Data wajah Anda disimpan secara lokal di perangkat Anda dan tidak dikirim ke server eksternal. 
                Kami menggunakan teknologi enkripsi untuk memastikan keamanan data biometrik Anda.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}