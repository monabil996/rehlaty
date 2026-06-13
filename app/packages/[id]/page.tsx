'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface Package {
  id: string
  title: string
  description: string
  destination: string
  duration_days: number
  price: number
  category: string
  includes: string[]
  image_url: string | null
  whatsapp_number: string
  available_seats: number
  is_active: boolean
  created_at: string
}

export default function PackageDetailPage() {
  const params = useParams()
  const id = params?.id as string

  const [pkg, setPkg] = useState<Package | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    supabase
      .from('packages')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setNotFound(true)
        } else {
          setPkg(data)
        }
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex items-center justify-center" dir="rtl">
        <div className="text-center text-gray-400">
          <div className="text-6xl mb-4">✈️</div>
          <p className="text-lg">جاري تحميل تفاصيل البرنامج...</p>
        </div>
      </div>
    )
  }

  if (notFound || !pkg) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex items-center justify-center" dir="rtl">
        <div className="text-center text-gray-400 px-6">
          <div className="text-6xl mb-4">🗺️</div>
          <h2 className="text-2xl font-bold text-[#0A2342] mb-2">البرنامج غير موجود</h2>
          <p className="text-gray-500 mb-6">عذراً، لم نتمكن من العثور على هذا البرنامج السياحي.</p>
          <Link
            href="/"
            className="bg-[#0A2342] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#0A2342]/90 transition"
          >
            ← العودة للرئيسية
          </Link>
        </div>
      </div>
    )
  }

  const whatsapp = pkg.whatsapp_number || '201000000000'
  const waMessage = encodeURIComponent(
    `مرحباً، أريد الاستفسار والحجز في برنامج: ${pkg.title} — الوجهة: ${pkg.destination} — المدة: ${pkg.duration_days} أيام — السعر: ${Number(pkg.price).toLocaleString()} جنيه`
  )
  const waLink = `https://wa.me/${whatsapp}?text=${waMessage}`

  const includesList = Array.isArray(pkg.includes) ? pkg.includes : []

  return (
    <div className="min-h-screen bg-[#F0F4FA]" dir="rtl">
      {/* Header */}
      <header className="bg-[#0A2342] text-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">🧭 رحلاتي</h1>
          <Link
            href="/"
            className="text-white/80 hover:text-white text-sm flex items-center gap-1 transition"
          >
            ← الرئيسية
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Package Hero Card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
          {/* Top banner */}
          <div className="bg-[#0A2342] px-6 py-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-white text-2xl font-bold leading-tight mb-1">{pkg.title}</h2>
                <p className="text-white/70 text-sm">✈️ {pkg.destination}</p>
              </div>
              <span className="bg-[#E8A624] text-white text-sm px-3 py-1 rounded-full font-medium shrink-0">
                {pkg.category}
              </span>
            </div>
          </div>

          {/* Image (if available) */}
          {pkg.image_url && (
            <div className="w-full h-64 overflow-hidden">
              <img
                src={pkg.image_url}
                alt={pkg.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Key stats */}
          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-gray-100 border-b border-gray-100">
            <div className="text-center py-5 px-4">
              <div className="text-3xl font-bold text-[#0A2342]">{pkg.duration_days}</div>
              <div className="text-xs text-gray-400 mt-1">⏱️ عدد الأيام</div>
            </div>
            <div className="text-center py-5 px-4">
              <div className="text-3xl font-bold text-[#E8A624]">{Number(pkg.price).toLocaleString()}</div>
              <div className="text-xs text-gray-400 mt-1">💰 جنيه / للفرد</div>
            </div>
            <div className="text-center py-5 px-4">
              <div className={`text-3xl font-bold ${pkg.available_seats > 5 ? 'text-green-600' : pkg.available_seats > 0 ? 'text-orange-500' : 'text-red-500'}`}>
                {pkg.available_seats > 0 ? pkg.available_seats : '0'}
              </div>
              <div className="text-xs text-gray-400 mt-1">💺 مقعد متاح</div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Description */}
            {pkg.description && (
              <div>
                <h3 className="font-bold text-[#0A2342] text-lg mb-3 flex items-center gap-2">
                  <span className="w-1 h-5 bg-[#E8A624] rounded-full inline-block" />
                  عن البرنامج
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">{pkg.description}</p>
              </div>
            )}

            {/* Includes */}
            {includesList.length > 0 && (
              <div>
                <h3 className="font-bold text-[#0A2342] text-lg mb-3 flex items-center gap-2">
                  <span className="w-1 h-5 bg-[#E8A624] rounded-full inline-block" />
                  ماذا يشمل البرنامج؟
                </h3>
                <ul className="space-y-2">
                  {includesList.map((item, index) => (
                    <li key={index} className="flex items-center gap-3 text-sm text-gray-700">
                      <span className="text-green-500 text-base shrink-0">✅</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Dashed divider */}
            <div className="flex items-center gap-2">
              <div className="flex-1 border-t-2 border-dashed border-gray-200" />
              <div className="w-3 h-3 rounded-full bg-[#F0F4FA] border border-gray-200" />
            </div>

            {/* Availability notice */}
            {pkg.available_seats === 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                <p className="text-red-600 font-medium text-sm">⚠️ عذراً، المقاعد مكتملة حالياً</p>
                <p className="text-red-400 text-xs mt-1">تواصل معنا للاستفسار عن مواعيد قادمة</p>
              </div>
            )}

            {/* WhatsApp CTA */}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full bg-green-500 hover:bg-green-600 active:bg-green-700 text-white py-4 rounded-2xl text-lg font-bold transition shadow-md shadow-green-200"
            >
              <span>📱</span>
              <span>احجز الآن عبر واتساب</span>
            </a>

            <p className="text-center text-xs text-gray-400">
              سيتم توجيهك لواتساب الشركة لإتمام الحجز
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center">
          <Link
            href="/"
            className="text-[#0A2342] hover:text-[#0A2342]/70 text-sm font-medium transition"
          >
            ← العودة لجميع البرامج
          </Link>
        </div>
      </div>
    </div>
  )
}
