export interface Credit {
  text: string
  url: string | null
}

export type Colour = "green" | "blue" | "gold" | "navy"
export type Icon = "heart" | "mind" | "people" | "hand"

export interface SiteInfo {
  name: string
  registration_number: string
  registration_date: string | null
  tagline: string
  contact: { email: string | null; phone: string | null; whatsapp: string | null; address: string | null; hours: string | null }
  social: Partial<Record<"facebook" | "instagram" | "x" | "tiktok", string>>
  giving: { amounts: number[]; usd_rate: number; mpesa: boolean; card: boolean; paypal: boolean; tax_deductible: boolean }
  impact: { label: string; value: string }[]
  analytics_id: string | null
}

export interface ProgramSummary {
  slug: string
  title: string
  number: number
  colour: Colour
  icon: Icon
  summary: string
  image: string | null
  credit: Credit | null
  clause: string | null
}

export interface StorySummary {
  slug: string
  title: string
  category: string
  excerpt: string
  cover_image: string | null
  published_on: string | null
  county: string | null
  program: { slug: string; title: string; colour: Colour } | null
  featured: boolean
  credit: Credit | null
}

export interface Role {
  name: string
  title: string
  county: string | null
  commitment: string | null
  is_internship: 0 | 1
  description: string | null
}

export interface ProgramDetail extends ProgramSummary {
  overview: string | null
  ways_to_help: string | null
  activities: { title: string; description: string | null }[]
  counties: string[]
  stories: StorySummary[]
  roles: Role[]
}

export interface County {
  name: string
  slug: string
  head_office: boolean
  summary: string | null
  image: string | null
  credit: Credit | null
  programs: { slug: string; title: string; colour: Colour }[]
  lead: { name: string; email: string | null; phone: string | null } | null
}

export interface StoryPage {
  rows: StorySummary[]
  total: number
  start: number
  limit: number
}

export interface StoryDetail extends StorySummary {
  content: string | null
  author: string | null
  cover_caption: string | null
  related: { slug: string; title: string }[]
}

export interface Person {
  full_name: string
  position: string
  group: "Board" | "Staff"
  photo: string | null
  bio: string | null
}

export interface Team {
  board: Person[]
  staff: Person[]
}

export interface Doc {
  title: string
  category: string
  year: number | null
  file: string
}

export interface HomeData {
  site: SiteInfo
  programs: ProgramSummary[]
  counties: County[]
  stories: StorySummary[]
}

export interface DonationStatus {
  reference: string
  status: "Pending" | "Successful" | "Failed" | "Abandoned" | "Refunded"
  amount: number
  currency: "KES" | "USD"
  method: "M-Pesa" | "Card" | "PayPal"
  frequency: "One-time" | "Monthly"
  first_name: string | null
  designation: string
  receipt_reference: string | null
  message: string | null
}

export interface MonthlyGift {
  status: string
  amount: number
  currency: string
  method: string
  next_due: string | null
  first_name: string
  designation: string
  county: string | null
  program: string | null
  email_hint: string | null
  phone_hint: string | null
}

export interface ActionResult {
  ok: boolean
  error?: string
}

// ---------------------------------------------------------------- admin

export interface Me {
  email: string
  full_name: string
  first_name: string | null
  user_image: string | null
  roles: string[]
  can: Record<"donations" | "volunteers" | "enquiries" | "content" | "roles" | "subscribers" | "settings" | "team", boolean>
  two_step: { enabled: boolean; required: boolean }
}

export interface Paged<T> {
  rows: T[]
  total: number
  start?: number
  limit?: number
  summary?: { paid_total_kes: number; paid_count: number } | null
}

export interface Options {
  counties: string[]
  programs: { name: string; title: string; slug: string }[]
  roles: { name: string; title: string }[]
}
