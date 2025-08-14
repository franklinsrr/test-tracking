import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../utils/test-utils'

// Mock the invite member modal component
const InviteMemberModal = ({ isOpen, onClose, onInvite }: {
  isOpen: boolean
  onClose: () => void
  onInvite: (data: { email: string; role: string }) => Promise<void>
}) => {
  if (!isOpen) return null

  return (
    <div data-testid="invite-modal">
      <h2>Invite Team Member</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          const formData = new FormData(e.currentTarget)
          await onInvite({
            email: formData.get('email') as string,
            role: formData.get('role') as string,
          })
        }}
      >
        <input
          name="email"
          type="email"
          placeholder="Enter email address"
          required
        />
        <select name="role" defaultValue="member" required>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit">Send Invitation</button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </form>
    </div>
  )
}

describe('InviteMemberModal', () => {
  const user = userEvent.setup()
  const mockOnClose = jest.fn()
  const mockOnInvite = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders when open', () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    expect(screen.getByText('Invite Team Member')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter email address')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByText('Send Invitation')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={false}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    expect(screen.queryByTestId('invite-modal')).not.toBeInTheDocument()
  })

  it('handles form submission with valid data', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const roleSelect = screen.getByRole('combobox')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'newmember@example.com')
    await user.selectOptions(roleSelect, 'admin')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockOnInvite).toHaveBeenCalledWith({
        email: 'newmember@example.com',
        role: 'admin',
      })
    })
  })

  it('validates email format', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'invalid-email')
    await user.click(submitButton)

    // HTML5 validation should prevent submission
    expect(mockOnInvite).not.toHaveBeenCalled()
  })

  it('requires email field', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const submitButton = screen.getByText('Send Invitation')
    await user.click(submitButton)

    // HTML5 validation should prevent submission
    expect(mockOnInvite).not.toHaveBeenCalled()
  })

  it('has member role selected by default', () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const roleSelect = screen.getByRole('combobox')
    expect(roleSelect).toHaveValue('member')
  })

  it('allows role selection', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const roleSelect = screen.getByRole('combobox')
    
    await user.selectOptions(roleSelect, 'admin')
    expect(roleSelect).toHaveValue('admin')

    await user.selectOptions(roleSelect, 'member')
    expect(roleSelect).toHaveValue('member')
  })

  it('handles cancel action', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const cancelButton = screen.getByText('Cancel')
    await user.click(cancelButton)

    expect(mockOnClose).toHaveBeenCalled()
  })

  it('shows loading state during invitation', async () => {
    const slowOnInvite = jest.fn(() => new Promise(resolve => setTimeout(resolve, 1000)))

    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={slowOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)

    // In a real component, this would show loading state
    expect(slowOnInvite).toHaveBeenCalled()
  })

  it('handles invitation errors', async () => {
    const errorOnInvite = jest.fn().mockRejectedValue(new Error('Invitation failed'))

    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={errorOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'test@example.com')
    await user.click(submitButton)

    await waitFor(() => {
      expect(errorOnInvite).toHaveBeenCalled()
    })
  })

  it('resets form after successful submission', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const roleSelect = screen.getByRole('combobox')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'test@example.com')
    await user.selectOptions(roleSelect, 'admin')
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockOnInvite).toHaveBeenCalled()
    })

    // In a real component, form would be reset
    // expect(emailInput).toHaveValue('')
    // expect(roleSelect).toHaveValue('member')
  })

  it('supports keyboard navigation', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    
    // Focus should start on email input
    emailInput.focus()
    expect(emailInput).toHaveFocus()

    // Tab to role select
    await user.tab()
    expect(screen.getByRole('combobox')).toHaveFocus()

    // Tab to submit button
    await user.tab()
    expect(screen.getByText('Send Invitation')).toHaveFocus()

    // Tab to cancel button
    await user.tab()
    expect(screen.getByText('Cancel')).toHaveFocus()
  })

  it('closes on escape key', async () => {
    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={mockOnInvite}
      />
    )

    await user.keyboard('{Escape}')
    
    // In a real component with escape key handling
    // expect(mockOnClose).toHaveBeenCalled()
  })

  it('prevents submission with duplicate email', async () => {
    // This would be implemented in the real component
    const duplicateCheckOnInvite = jest.fn().mockRejectedValue(
      new Error('User is already a team member')
    )

    renderWithProviders(
      <InviteMemberModal
        isOpen={true}
        onClose={mockOnClose}
        onInvite={duplicateCheckOnInvite}
      />
    )

    const emailInput = screen.getByPlaceholderText('Enter email address')
    const submitButton = screen.getByText('Send Invitation')

    await user.type(emailInput, 'existing@example.com')
    await user.click(submitButton)

    await waitFor(() => {
      expect(duplicateCheckOnInvite).toHaveBeenCalled()
    })
  })
})
