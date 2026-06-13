'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface Package {
  id: string
  title: string
  destination: string
  duration_days: number
  price: number
  category: string
  description: string
  whatsapp_number: string
  available_seats: number
  is_active: boolean
}

const categories = ['الكل', 'ثقافي', 'شهر عسل', 'جولات', 'مغامرة', 'شاطئ', 'ديني']

export default function HomePage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [filtered, setFiltered] = useState<Package[]>([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('الكل')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setPackages(data || [])
        setFiltered(data || [])
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    let result = packages
    if (activeCategory !== 'الكل') {
      result = result.filter(p => p.category === activeCategory)
    }
    if (search.trim()) {
      result = result.filter(p =>
        p.title.includes(search) ||
        p.destination.includes(search) ||
        p.description?.includes(search)
      )
    }
    setFiltered(result)
  }, [search, activeCategory, packages])

  return (
    <div className="min-h-screen bg-[#F0F4FA]" dir="rtl">
      {/* Header */}
      <header className="bg-[#0A2342] text-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">🧭 رحلاتي</h1>
          <p className="text-white/70 text-sm">أفضل البرامج السياحية في مصر</p>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-[#0A2342] text-white pb-10 pt-4">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-2">اكتشف رحلتك القادمة ✈️</h2>
          <p className="text-white/70 mb-6">برامج سياحية متنوعة من أفضل شركات السياحة</p>
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ابحث عن وجهة أو برنامج..."
              className="w-full px-5 py-4 rounded-xl text-gray-800 text-right text-lg focus:outline-none shadow-lg"
            />
            <span className="absolute left-4 top-4 text-gray-400 text-xl">🔍</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Category Filters */}
        <div className="flex gap-2 flex-wrap mb-8 justify-center">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                activeCategory === cat
                  ? 'bg-[#0A2342] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-gray-500 text-sm mb-4">
            {filtered.length} برنامج متاح
            {search && ` — نتائج البحث عن "${search}"`}
          </p>
        )}

        {/* Cards */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">✈️</div>
            <p>جاري تحميل البرامج...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🗺️</div>
            <p>لا توجد برامج مطابقة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(pkg => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PackageCard({ pkg }: { pkg: Package }) {
  const whatsapp = pkg.whatsapp_number || '201000000000'
  const message = encodeURIComponent(`مرحباً، أريد الاستفسار عن برنامج: ${pkg.title}`)
  const waLink = `https://wa.me/${whatsapp}?text=${message}`

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition">
      {/* Category badge */}
      <div className="bg-[#0A2342] px-4 py-3 flex justify-between items-center">
        <span className="text-white font-bold text-sm">{pkg.destination} ✈️</span>
        <span className="bg-[#E8A624] text-white text-xs px-2 py-1 rounded-full">{pkg.category}</span>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-[#0A2342] text-lg mb-2 leading-tight">{pkg.title}</h3>

        {pkg.description && (
          <p className="text-gray-500 text-sm mb-3 line-clamp-2">{pkg.description}</p>
        )}

        {/* Details */}
        <div className="flex gap-4 text-sm text-gray-600 mb-4">
          <span>⏱️ {pkg.duration_days} أيام</span>
          {pkg.available_seats > 0 && (
            <span>💺 {pkg.available_seats} مقعد</span>
          )}
        </div>

        {/* Boarding pass divider */}
        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 border-t-2 border-dashed border-gray-200" />
          <div className="w-3 h-3 rounded-full bg-[#F0F4FA] border border-gray-200" />
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-[#0A2342]">{Number(pkg.price).toLocaleString()}</div>
            <div className="text-xs text-gray-400">جنيه / للفرد</div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/packages/${pkg.id}`}
              className="border border-[#0A2342] text-[#0A2342] hover:bg-[#0A2342] hover:text-white px-3 py-2 rounded-xl text-sm font-bold transition"
            >
              التفاصيل
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"
            >
              <span>احجز</span>
              <span>📱</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
