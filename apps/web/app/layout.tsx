import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { LayoutSwitch } from "@/components/layout-switch"
import { lookScript } from "@/lib/look-script"
import { SITE } from "@/lib/site"
import "./globals.css"

const headline = localFont({
  src: "../fonts/ShipconsDisplay-Variable.woff2",
  variable: "--font-headline",
  weight: "300 800",
  display: "swap",
})
const text = localFont({
  src: "../fonts/ShipconsText-Web.woff2",
  variable: "--font-text",
  weight: "400 700",
  display: "swap",
})

// Only code uses it, so it waits until the page needs it.
const mono = localFont({
  src: "../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { type: "website", siteName: SITE.name, title: SITE.title, description: SITE.description },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0b" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-align="center" suppressHydrationWarning className={`${headline.variable} ${text.variable} ${mono.variable}`}>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: lookScript }} />
        <a href="#main" className="fixed top-2 left-2 z-50 -translate-y-20 rounded-control bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {process.env.NODE_ENV === "development" ? <LayoutSwitch /> : null}
      </body>
    </html>
  )
}
