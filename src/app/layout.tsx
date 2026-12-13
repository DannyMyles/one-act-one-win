import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { SITE_URL } from "@/lib/config"
import "./globals.css"

// Bundled with the app (SIL Open Font License), so builds don't depend on reaching Google Fonts.
// Inter is for the admin portal, where dense tables and forms need a plainer face.
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../fonts/Inter-Regular.woff2", weight: "400" },
    { path: "../fonts/Inter-Medium.woff2", weight: "500" },
    { path: "../fonts/Inter-SemiBold.woff2", weight: "600" },
    { path: "../fonts/Inter-Bold.woff2", weight: "700" },
  ],
})
// Headings: Fredoka, rounded and friendly as in the reference design. Website text: Nunito, also rounded but built for reading.
const fredoka = localFont({ variable: "--font-fredoka", display: "swap", src: [{ path: "../fonts/Fredoka.woff2", weight: "300 700" }] })
const nunito = localFont({ variable: "--font-nunito", display: "swap", src: [{ path: "../fonts/Nunito.woff2", weight: "200 1000" }] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "One Act One Win Foundation", template: "%s · One Act One Win Foundation" },
  description:
    "Healthier lives for vulnerable communities across Kenya. A registered NGO working in Nairobi, Homa Bay, Kisii, Migori and Mombasa.",
  icons: { icon: "/logo.png" },
  openGraph: { siteName: "One Act One Win Foundation", type: "website", locale: "en_KE", images: ["/logo.png"] },
}

export const viewport: Viewport = { themeColor: "#0f2f57" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fredoka.variable} ${nunito.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  )
}
