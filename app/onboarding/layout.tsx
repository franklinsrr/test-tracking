import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Onboarding - TimeFlows',
  description: 'Set up your organization with TimeFlows time tracking',
}

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
    </>
  )
}
