import type { Track } from '@/lib/store'

export const trackOptions: { id: Track; label: string; body: string }[] = [
  { id: 'it', label: 'IT & software', body: 'Developers, testers, data, support, product' },
  { id: 'nursing', label: 'Nursing & care', body: 'Nurses, carers, medical staff' },
  { id: 'engineering', label: 'Engineering', body: 'Mechanical, electrical, automotive, civil' },
  { id: 'hospitality', label: 'Hospitality', body: 'Chefs, hotels, restaurants, tourism' },
  { id: 'office', label: 'Office & business', body: 'Finance, sales, HR, admin' },
  { id: 'student', label: 'Student or Ausbildung', body: 'University, vocational training' },
  { id: 'other', label: 'Something else', body: 'General German for work and life' },
]
