import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Save, ToggleLeft, ToggleRight, Star, Globe, Instagram, Facebook, Twitter, Linkedin } from 'lucide-react'
import { useVendorProfile } from '../hooks'
import { SkeletonCard } from '../components/shared/index.jsx'
import toast from 'react-hot-toast'

const CATEGORIES = ['Photography','Videography','Catering','Decoration','Music & DJ','Venue','Makeup & Beauty','Wedding Planning','Floral Design','Transportation','Other']
const PRICING_MODELS = ['hourly', 'per_event', 'package', 'custom']

export default function ProfilePage() {
  const { profile, loading, updateProfile, toggleAvailability } = useVendorProfile()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(null)

  useEffect(() => {
    if (profile) setForm({
      companyName: profile.companyName || '',
      category: profile.category || 'Photography',
      bio: profile.bio || '',
      phone: profile.phone || '',
      website: profile.website || '',
      'pricing.startingPrice': profile.pricing?.startingPrice || 0,
      'pricing.pricingModel': profile.pricing?.pricingModel || 'per_event',
      'experience.years': profile.experience?.years || 0,
      'experience.eventsCompleted': profile.experience?.eventsCompleted || 0,
      serviceAreas: profile.serviceAreas?.join(', ') || '',
      tags: profile.tags?.join(', ') || '',
      'socialLinks.instagram': profile.socialLinks?.instagram || '',
      'socialLinks.facebook': profile.socialLinks?.facebook || '',
      'socialLinks.twitter': profile.socialLinks?.twitter || '',
      'socialLinks.linkedin': profile.socialLinks?.linkedin || '',
    })
  }, [profile])

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        companyName: form.companyName,
        category: form.category,
        bio: form.bio,
        phone: form.phone,
        website: form.website,
        pricing: { startingPrice: Number(form['pricing.startingPrice']), pricingModel: form['pricing.pricingModel'] },
        experience: { years: Number(form['experience.years']), eventsCompleted: Number(form['experience.eventsCompleted']) },
        serviceAreas: form.serviceAreas.split(',').map((s) => s.trim()).filter(Boolean),
        tags: form.tags.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
        socialLinks: {
          instagram: form['socialLinks.instagram'],
          facebook: form['socialLinks.facebook'],
          twitter: form['socialLinks.twitter'],
          linkedin: form['socialLinks.linkedin'],
        },
      }
      await updateProfile(payload)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="space-y-4">{Array(4).fill(0).map((_, i) => <SkeletonCard key={i} rows={4} />)}</div>
  if (!profile || !form) return <div className="text-center py-12 text-gray-400">Profile not found. Please contact support.</div>

  const Section = ({ title, children }) => (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
      {children}
    </motion.div>
  )

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Vendor Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your public business information</p>
        </div>
        <div className="flex items-center gap-3">
          {profile.isVerified && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1.5 rounded-xl">
              <Star className="w-3.5 h-3.5" /> Verified
            </span>
          )}
          <button onClick={toggleAvailability} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all
            ${profile.isAvailable ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
            {profile.isAvailable ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
            {profile.isAvailable ? 'Available' : 'Unavailable'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Business Info */}
        <Section title="Business Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Company Name</label>
              <input name="companyName" value={form.companyName} onChange={onChange} className="input" required />
            </div>
            <div>
              <label className="label">Category</label>
              <select name="category" value={form.category} onChange={onChange} className="input">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Bio</label>
              <textarea name="bio" value={form.bio} onChange={onChange} className="input h-24 resize-none" placeholder="Describe your services..." maxLength={500} />
              <p className="text-xs text-gray-400 mt-1">{form.bio.length}/500</p>
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={onChange} className="input" placeholder="+1 555 000 0000" />
            </div>
            <div>
              <label className="label">Website</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input name="website" value={form.website} onChange={onChange} className="input pl-10" placeholder="https://yoursite.com" />
              </div>
            </div>
          </div>
        </Section>

        {/* Pricing & Experience */}
        <Section title="Pricing & Experience">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'pricing.startingPrice', label: 'Starting Price ($)', type: 'number' },
              { name: 'experience.years', label: 'Years Experience', type: 'number' },
              { name: 'experience.eventsCompleted', label: 'Events Completed', type: 'number' },
            ].map(({ name, label, type }) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input name={name} type={type} value={form[name]} onChange={onChange} className="input" min={0} />
              </div>
            ))}
            <div>
              <label className="label">Pricing Model</label>
              <select name="pricing.pricingModel" value={form['pricing.pricingModel']} onChange={onChange} className="input capitalize">
                {PRICING_MODELS.map((m) => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
        </Section>

        {/* Service Areas & Tags */}
        <Section title="Service Areas & Tags">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Service Areas <span className="text-gray-400 font-normal">(comma separated)</span></label>
              <input name="serviceAreas" value={form.serviceAreas} onChange={onChange} className="input" placeholder="New York, New Jersey, Connecticut" />
            </div>
            <div>
              <label className="label">Tags <span className="text-gray-400 font-normal">(comma separated)</span></label>
              <input name="tags" value={form.tags} onChange={onChange} className="input" placeholder="wedding, outdoor, luxury" />
            </div>
          </div>
        </Section>

        {/* Social Links */}
        <Section title="Social Links">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'socialLinks.instagram', icon: Instagram, placeholder: 'https://instagram.com/yourprofile' },
              { name: 'socialLinks.facebook', icon: Facebook, placeholder: 'https://facebook.com/yourpage' },
              { name: 'socialLinks.twitter', icon: Twitter, placeholder: 'https://twitter.com/yourhandle' },
              { name: 'socialLinks.linkedin', icon: Linkedin, placeholder: 'https://linkedin.com/in/yourprofile' },
            ].map(({ name, icon: Icon, placeholder }) => (
              <div key={name} className="relative">
                <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input name={name} value={form[name]} onChange={onChange} className="input pl-10" placeholder={placeholder} />
              </div>
            ))}
          </div>
        </Section>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </span>
          ) : (
            <><Save className="w-4 h-4" /> Save Profile</>
          )}
        </button>
      </form>
    </div>
  )
}
