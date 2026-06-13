'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface Package {
  id: string
  title: string
  destination: string
  duration_days: number
  price: number
  category: string
  is_active: boolean
  created_at: string
  image_url?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '',
    destination: '',
    duration_days: '',
    price: '',
    category: 'ثقافي',
    description: '',
    whatsapp_number: '',
    available_seats: '',
    image_url: '',
  })

  useEffect(() => {
    // تحقق من الجلسة أول
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/admin/login')
      } else {
        fetchPackages()
      }
    })
  }, [])

  async function fetchPackages() {
    const { data } = await supabase.from('packages').select('*').order('created_at', { ascending: false })
    setPackages(data || [])
    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  function resetForm() {
    setForm({ title: '', destination: '', duration_days: '', price: '', category: 'ثقافي', description: '', whatsapp_number: '', available_seats: '', image_url: '' })
    setEditingId(null)
    setShowForm(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const data = {
      title: form.title,
      destination: form.destination,
      duration_days: parseInt(form.duration_days),
      price: parseFloat(form.price),
      category: form.category,
      description: form.description,
      whatsapp_number: form.whatsapp_number,
      available_seats: parseInt(form.available_seats) || 0,
      image_url: form.image_url || null,
    }

    if (editingId) {
      await supabase.from('packages').update(data).eq('id', editingId)
    } else {
      await supabase.from('packages').insert(data)
    }

    resetForm()
    fetchPackages()
  }

  async function handleDelete(id: string) {
    if (!confirm('هتمسح البرنامج ده؟')) return
    await supabase.from('packages').delete().eq('id', id)
    fetchPackages()
  }

  function handleEdit(pkg: Package) {
    setForm({
      title: pkg.title,
      destination: pkg.destination,
      duration_days: String(pkg.duration_days),
      price: String(pkg.price),
      category: pkg.category || 'ثقافي',
      description: '',
      whatsapp_number: '',
      available_seats: '',
      image_url: pkg.image_url || '',
    })
    setEditingId(pkg.id)
    setShowForm(true)
  }

  async function handleToggleActive(pkg: Package) {
    await supabase.from('packages').update({ is_active: !pkg.is_active }).eq('id', pkg.id)
    fetchPackages()
  }

  const categories = ['ثقافي', 'شهر عسل', 'جولات', 'مغامرة', 'شاطئ', 'ديني']

  return (
    <div className="min-h-screen bg-[#F0F4FA]" dir="rtl">
      {/* Header */}
      <header className="bg-[#0A2342] text-white px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">🧭 رحلاتي — لوحة التحكم</h1>
        <button onClick={handleLogout} className="text-sm bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition">
          خروج
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <div className="text-3xl font-bold text-[#0A2342]">{packages.length}</div>
            <div className="text-gray-500 mt-1">إجمالي البرامج</div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <div className="text-3xl font-bold text-green-600">{packages.filter(p => p.is_active).length}</div>
            <div className="text-gray-500 mt-1">برامج نشطة</div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm text-center">
            <div className="text-3xl font-bold text-[#E8A624]">{new Set(packages.map(p => p.destination)).size}</div>
            <div className="text-gray-500 mt-1">وجهات مختلفة</div>
          </div>
        </div>

        {/* Add Button */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-[#0A2342]">البرامج السياحية</h2>
          <button
            onClick={() => { resetForm(); setShowForm(true) }}
            className="bg-[#E8A624] text-white px-5 py-2 rounded-lg font-bold hover:bg-yellow-500 transition"
          >
            + إضافة برنامج
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h3 className="font-bold text-[#0A2342] mb-4">{editingId ? 'تعديل البرنامج' : 'برنامج جديد'}</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">اسم البرنامج *</label>
                <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="رحلة إسطنبول 7 أيام" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">الوجهة *</label>
                <input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="إسطنبول" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">المدة (أيام) *</label>
                <input required type="number" min="1" value={form.duration_days} onChange={e => setForm({ ...form, duration_days: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="7" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">السعر (جنيه) *</label>
                <input required type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="15000" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">التصنيف</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]">
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">رقم واتساب</label>
                <input value={form.whatsapp_number} onChange={e => setForm({ ...form, whatsapp_number: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="201000000000" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">المقاعد المتاحة</label>
                <input type="number" min="0" value={form.available_seats} onChange={e => setForm({ ...form, available_seats: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="20" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-gray-600 mb-1">رابط الصورة</label>
                <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  placeholder="https://example.com/image.jpg" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">وصف البرنامج</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0A2342]"
                  rows={2} placeholder="وصف مختصر للبرنامج..." />
              </div>
              <div className="col-span-2 flex gap-3">
                <button type="submit" className="bg-[#0A2342] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#0d2d57] transition">
                  {editingId ? 'حفظ التعديل' : 'إضافة البرنامج'}
                </button>
                <button type="button" onClick={resetForm} className="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50 transition">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-12 text-gray-400">جاري التحميل...</div>
          ) : packages.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">🗺️</div>
              <p>لا توجد برامج بعد — اضغط "إضافة برنامج" للبدء</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#0A2342] text-white">
                <tr>
                  <th className="px-4 py-3 text-right">الصورة</th>
                  <th className="px-4 py-3 text-right">البرنامج</th>
                  <th className="px-4 py-3 text-right">الوجهة</th>
                  <th className="px-4 py-3 text-right">المدة</th>
                  <th className="px-4 py-3 text-right">السعر</th>
                  <th className="px-4 py-3 text-right">التصنيف</th>
                  <th className="px-4 py-3 text-right">الحالة</th>
                  <th className="px-4 py-3 text-right">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg, i) => (
                  <tr key={pkg.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3">
                      {pkg.image_url ? (
                        <img src={pkg.image_url} alt={pkg.title} width={40} height={40}
                          className="rounded-lg object-cover" style={{ width: 40, height: 40 }} />
                      ) : (
                        <span className="text-2xl">🏖️</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{pkg.title}</td>
                    <td className="px-4 py-3 text-gray-600">{pkg.destination}</td>
                    <td className="px-4 py-3 text-gray-600">{pkg.duration_days} أيام</td>
                    <td className="px-4 py-3 text-[#0A2342] font-bold">{Number(pkg.price).toLocaleString()} ج</td>
                    <td className="px-4 py-3">
                      <span className="bg-[#F0F4FA] text-[#0A2342] px-2 py-1 rounded-full text-xs">{pkg.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {pkg.is_active ? 'نشط' : 'مخفي'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(pkg)} className="text-[#0A2342] hover:underline text-xs">تعديل</button>
                        <button
                          onClick={() => handleToggleActive(pkg)}
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${pkg.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                        >
                          {pkg.is_active ? 'إخفاء' : 'تفعيل'}
                        </button>
                        <button onClick={() => handleDelete(pkg.id)} className="text-red-500 hover:underline text-xs">حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}
