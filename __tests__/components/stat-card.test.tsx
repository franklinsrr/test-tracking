import { screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '../utils/test-utils'
import { StatCard } from '@/components/dashboard/stat-card'

describe('StatCard', () => {
  it('renders title and value correctly', () => {
    renderWithProviders(
      <StatCard title="Total Time" value="8h 30m" />
    )

    expect(screen.getByText('Total Time')).toBeInTheDocument()
    expect(screen.getByText('8h 30m')).toBeInTheDocument()
  })

  it('renders subtitle when provided', () => {
    renderWithProviders(
      <StatCard 
        title="Total Time" 
        value="8h 30m" 
        subtitle="Today's work"
      />
    )

    expect(screen.getByText("Today's work")).toBeInTheDocument()
  })

  it('renders avatar when provided', () => {
    renderWithProviders(
      <StatCard 
        title="Top Performer" 
        value="John Doe" 
        avatar="JD"
      />
    )

    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = renderWithProviders(
      <StatCard 
        title="Test" 
        value="123" 
        className="custom-class"
      />
    )

    expect(container.firstChild).toHaveClass('custom-class')
  })

  it('animates value changes when animate is true', async () => {
    const { rerender } = renderWithProviders(
      <StatCard 
        title="Counter" 
        value={100} 
        animate={true}
      />
    )

    expect(screen.getByText('100')).toBeInTheDocument()

    // Rerender with new value
    rerender(
      <StatCard 
        title="Counter" 
        value={200} 
        animate={true}
      />
    )

    // Should eventually show the new value
    await waitFor(() => {
      expect(screen.getByText('200')).toBeInTheDocument()
    }, { timeout: 1000 })
  })

  it('does not animate when animate is false', () => {
    const { rerender } = renderWithProviders(
      <StatCard 
        title="Counter" 
        value={100} 
        animate={false}
      />
    )

    expect(screen.getByText('100')).toBeInTheDocument()

    // Rerender with new value
    rerender(
      <StatCard 
        title="Counter" 
        value={200} 
        animate={false}
      />
    )

    // Should immediately show the new value
    expect(screen.getByText('200')).toBeInTheDocument()
  })

  it('handles string and number values', () => {
    const { rerender } = renderWithProviders(
      <StatCard title="String Value" value="Test String" />
    )

    expect(screen.getByText('Test String')).toBeInTheDocument()

    rerender(
      <StatCard title="Number Value" value={42} />
    )

    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('shows update animation flash', async () => {
    const { rerender } = renderWithProviders(
      <StatCard 
        title="Flashing Card" 
        value={100} 
        animate={true}
      />
    )

    // Change value to trigger animation
    rerender(
      <StatCard 
        title="Flashing Card" 
        value={200} 
        animate={true}
      />
    )

    // Check for animation class or style (this would depend on implementation)
    // Since we're using framer-motion which is mocked, we check for the value change
    await waitFor(() => {
      expect(screen.getByText('200')).toBeInTheDocument()
    })
  })

  it('maintains accessibility', () => {
    renderWithProviders(
      <StatCard 
        title="Accessible Card" 
        value="100" 
        subtitle="Additional info"
      />
    )

    // The card should be properly structured for screen readers
    expect(screen.getByText('Accessible Card')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('Additional info')).toBeInTheDocument()
  })

  it('handles empty or null values gracefully', () => {
    const { rerender } = renderWithProviders(
      <StatCard title="Empty Value" value="" />
    )

    expect(screen.getByText('Empty Value')).toBeInTheDocument()

    rerender(
      <StatCard title="Null Value" value={null as any} />
    )

    // Should not crash and should render the title
    expect(screen.getByText('Null Value')).toBeInTheDocument()
  })
})
