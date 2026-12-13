export type FieldType = "text" | "textarea" | "rich" | "select" | "program" | "county" | "number" | "date" | "check" | "image" | "file" | "activities" | "programs"

export interface Field {
  name: string
  label: string
  type: FieldType
  options?: string[]
  required?: boolean
  help?: string
  wide?: boolean
}

export interface ContentKind {
  title: string
  singular: string
  titleField: string
  description: string
  columns: { name: string; label: string }[]
  /** Image field shown as a thumbnail in the list, if this kind has one. */
  thumb?: string
  fields: Field[]
  publicPath?: (row: Record<string, unknown>) => string | null
}

export const CONTENT: Record<string, ContentKind> = {
  stories: {
    title: "News & stories",
    singular: "story",
    titleField: "title",
    description: "Stories, updates and health education articles. A story can be published only once consent is confirmed.",
    thumb: "cover_image",
    columns: [{ name: "category", label: "Category" }, { name: "county", label: "County" }, { name: "published_on", label: "Date" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "excerpt", label: "Short summary", type: "textarea", required: true, wide: true, help: "One or two sentences, shown on cards and in search results." },
      { name: "category", label: "Category", type: "select", options: ["Story", "Update", "Health education", "Impact report", "Announcement"] },
      { name: "author", label: "Author", type: "text" },
      { name: "program", label: "Program", type: "program" },
      { name: "county", label: "County", type: "county" },
      { name: "cover_image", label: "Cover photo", type: "image", wide: true },
      { name: "cover_caption", label: "Photo caption", type: "text", wide: true },
      { name: "image_credit", label: "Photo credit", type: "text", help: "Photographer and licence, if the photo isn't the Foundation's own. Shown under the photo." },
      { name: "image_credit_url", label: "Photo credit link", type: "text" },
      { name: "content", label: "Story", type: "rich", wide: true },
      { name: "slug", label: "Web address", type: "text", help: "Leave blank to make one from the title." },
      { name: "published_on", label: "Publish date", type: "date", help: "Leave as today, or pick a later date to schedule it: a published story with a future date appears on the website that day." },
      { name: "consent_confirmed", label: "Written consent is held for everyone named or pictured", type: "check", wide: true },
      { name: "featured", label: "Feature at the top of News", type: "check" },
      { name: "published", label: "Published on the website", type: "check" },
    ],
    publicPath: (r) => (r.published ? `/news/${r.slug}` : null),
  },
  programs: {
    title: "Programs",
    singular: "program",
    titleField: "title",
    description: "The four health programs from the constitution.",
    thumb: "image",
    columns: [{ name: "number", label: "No." }, { name: "colour", label: "Colour" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "summary", label: "Summary", type: "textarea", required: true, wide: true },
      { name: "number", label: "Display number", type: "number" },
      { name: "constitution_clause", label: "Constitution clause", type: "text" },
      { name: "colour", label: "Colour", type: "select", options: ["Green", "Blue", "Gold", "Navy"] },
      { name: "icon", label: "Icon", type: "select", options: ["Heart", "Mind", "People", "Hand"] },
      { name: "image", label: "Photo", type: "image", wide: true },
      { name: "image_credit", label: "Photo credit", type: "text", help: "Photographer and licence, if the photo isn't the Foundation's own. Shown under the photo." },
      { name: "image_credit_url", label: "Photo credit link", type: "text" },
      { name: "overview", label: "Overview", type: "rich", wide: true },
      { name: "activities", label: "Activities", type: "activities", wide: true },
      { name: "ways_to_help", label: "Ways to help", type: "textarea", wide: true },
      { name: "slug", label: "Web address", type: "text" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "published", label: "Published on the website", type: "check" },
    ],
    publicPath: (r) => (r.published ? `/our-work/${r.slug}` : null),
  },
  counties: {
    title: "Counties",
    singular: "county",
    titleField: "county_name",
    description: "Where the Foundation works. A local contact is shown publicly only with their agreement.",
    thumb: "image",
    columns: [{ name: "lead_name", label: "Local lead" }],
    fields: [
      { name: "county_name", label: "County", type: "text", required: true },
      { name: "slug", label: "Web address", type: "text" },
      { name: "summary", label: "Summary", type: "textarea", wide: true },
      { name: "image", label: "Photo", type: "image", wide: true },
      { name: "image_credit", label: "Photo credit", type: "text", help: "Photographer and licence, if the photo isn't the Foundation's own. Shown under the photo." },
      { name: "image_credit_url", label: "Photo credit link", type: "text" },
      { name: "programs", label: "Programs running here", type: "programs", wide: true },
      { name: "lead_name", label: "Local lead's name", type: "text" },
      { name: "lead_phone", label: "Lead's phone", type: "text" },
      { name: "lead_email", label: "Lead's email", type: "text" },
      { name: "lead_public", label: "The lead agreed to be shown publicly", type: "check" },
      { name: "is_head_office", label: "Head office", type: "check" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "published", label: "Published on the website", type: "check" },
    ],
  },
  team: {
    title: "Board & team",
    singular: "person",
    titleField: "full_name",
    description: "Names, roles and photos only. Never publish ID numbers or personal phone numbers.",
    thumb: "photo",
    columns: [{ name: "position", label: "Role" }, { name: "group", label: "Group" }],
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "position", label: "Role", type: "text", required: true, help: "e.g. Chairperson, Secretary, Executive Director" },
      { name: "group", label: "Group", type: "select", options: ["Board", "Staff"] },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "photo", label: "Photo", type: "image", wide: true },
      { name: "bio", label: "Short bio (50–80 words)", type: "textarea", wide: true },
      { name: "consent_confirmed", label: "Agreed to appear on the website", type: "check", wide: true },
      { name: "published", label: "Published on the website", type: "check" },
    ],
  },
  documents: {
    title: "Reports & documents",
    singular: "document",
    titleField: "title",
    description: "Annual reports, audited accounts and policies, published on the About page.",
    columns: [{ name: "category", label: "Category" }, { name: "year", label: "Year" }],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "category", label: "Category", type: "select", options: ["Registration", "Annual report", "Audited accounts", "Policy", "Other"] },
      { name: "year", label: "Year", type: "number" },
      { name: "file", label: "File (PDF)", type: "file", required: true, wide: true },
      { name: "published", label: "Published on the website", type: "check" },
    ],
  },
  roles: {
    title: "Volunteer roles",
    singular: "role",
    titleField: "title",
    description: "Open roles shown on the Get Involved page.",
    columns: [{ name: "county", label: "County" }, { name: "commitment", label: "Commitment" }],
    fields: [
      { name: "title", label: "Role", type: "text", required: true, wide: true },
      { name: "county", label: "County", type: "county" },
      { name: "program", label: "Program", type: "program" },
      { name: "commitment", label: "Commitment", type: "text", help: "e.g. Weekends, 3 months" },
      { name: "description", label: "Description", type: "textarea", wide: true },
      { name: "is_internship", label: "Internship", type: "check" },
      { name: "is_open", label: "Open for applications", type: "check" },
    ],
  },
}

/** New records start with these values. */
export const DEFAULTS: Record<string, Record<string, unknown>> = {
  stories: { category: "Story", published: 0 },
  programs: { colour: "Green", icon: "Heart", published: 1 },
  counties: { published: 1 },
  team: { group: "Board", published: 0 },
  documents: { category: "Annual report", published: 1 },
  roles: { is_open: 1 },
}
