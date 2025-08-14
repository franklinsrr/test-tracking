import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
  display: 'swap',
});

/**
 * Metadata configuration for TimeFlows application
 * Includes SEO optimization, social media tags, and progressive web app settings
 */
export const metadata: Metadata = {
  title: {
    default: "TimeFlows - Smart Time Tracking for Teams",
    template: "%s | TimeFlows"
  },
  description: "Boost your team's productivity with intelligent time tracking, automated insights, and seamless integrations. Track time effortlessly across projects and applications.",
  keywords: [
    "time tracking",
    "productivity",
    "team management",
    "project tracking",
    "automatic time tracking",
    "productivity analytics",
    "timeflows"
  ],
  authors: [{ name: "TimeFlows" }],
  creator: "TimeFlows",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://timeflows.com",
    title: "TimeFlows - Smart Time Tracking for Teams",
    description: "Boost your team's productivity with intelligent time tracking, automated insights, and seamless integrations.",
    siteName: "TimeFlows",
    images: [
      {
        url: "https://timeflows.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "TimeFlows Dashboard"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "TimeFlows - Smart Time Tracking for Teams",
    description: "Boost your team's productivity with intelligent time tracking, automated insights, and seamless integrations.",
    images: ["https://timeflows.com/og-image.png"],
    creator: "@timeflows"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      { url: "/favicon.png" },
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [
      { url: "/favicon.png", sizes: "180x180", type: "image/png" }
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/favicon.png",
        color: "#8B5CF6"
      }
    ]
  },
  manifest: "/site.webmanifest",
};

/**
 * Viewport configuration for responsive design and PWA
 */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#8B5CF6" },
    { media: "(prefers-color-scheme: dark)", color: "#7C3AED" }
  ],
}

/**
 * Root Layout Component for TimeFlows Application
 * 
 * Features:
 * - Inter font optimization with display swap
 * - Authentication provider wrapper for Supabase auth
 * - Toast notifications with custom purple theme styling
 * - Progressive web app support
 * - SEO optimization with comprehensive metadata
 * 
 * Layout Structure:
 * - HTML wrapper with language and hydration settings
 * - Body with font classes and theme support
 * - Authentication context provider
 * - Global toast notification system
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          {children}
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--background)',
                color: 'var(--foreground)',
                border: '1px solid var(--border)',
              },
              className: 'sonner-toast',
              descriptionClassName: 'sonner-description',
              actionButtonStyle: {
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-foreground)',
              },
              cancelButtonStyle: {
                backgroundColor: 'var(--secondary)',
                color: 'var(--secondary-foreground)',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}