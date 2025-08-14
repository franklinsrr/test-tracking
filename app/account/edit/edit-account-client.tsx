'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Camera, Trash2, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

interface EditAccountClientProps {
  user: User
  profile: {
    id: string
    full_name: string | null
    phone: string | null
    skype: string | null
    timezone: string | null
    avatar_url: string | null
  } | null
}

/**
 * Edit Account Client Component
 * 
 * Features:
 * - Edit user profile information
 * - Change password modal
 * - Change/delete profile picture modal
 * - Form validation and submission
 * - File upload to Supabase storage
 */
export function EditAccountClient({ user, profile }: EditAccountClientProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: profile?.full_name?.split(' ')[0] || '',
    lastName: profile?.full_name?.split(' ').slice(1).join(' ') || '',
    email: user.email || '',
    timezone: profile?.timezone || '',
    phone: profile?.phone || '',
    skype: profile?.skype || ''
  })
  
  // Modal states
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showPictureModal, setShowPictureModal] = useState(false)
  
  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false)
  const [isUploadingPicture, setIsUploadingPicture] = useState(false)
  
  /**
   * Generate user initials from full name or email
   */
  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    
    if (user?.email) {
      return user.email.charAt(0).toUpperCase()
    }
    
    return 'U'
  }

  /**
   * Handle form input changes
   */
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  /**
   * Handle password form changes
   */
  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  /**
   * Detect user's timezone
   */
  const detectTimezone = () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    setFormData(prev => ({
      ...prev,
      timezone
    }))
  }

  /**
   * Handle main form submission
   */
  const handleSaveProfile = async () => {
    try {
      setIsLoading(true)
      const supabase = createClient()
      
      // Update profile in database
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: `${formData.firstName} ${formData.lastName}`.trim(),
          phone: formData.phone || null,
          skype: formData.skype || null,
          timezone: formData.timezone || null
        })
        .eq('id', user.id)

      if (error) {
        throw error
      }

      // Show success message (you can implement toast here)
      alert('Profile updated successfully!')
      router.push('/account')
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Error updating profile. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Handle password change
   */
  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match')
      return
    }

    try {
      setIsLoading(true)
      const supabase = createClient()
      
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) {
        throw error
      }

      alert('Password updated successfully!')
      setShowPasswordModal(false)
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error) {
      console.error('Error updating password:', error)
      alert('Error updating password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Handle file selection for avatar upload
   */
  const handleFileSelect = () => {
    fileInputRef.current?.click()
  }

  /**
   * Handle avatar file upload
   */
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      alert('File must be JPEG, PNG, GIF, or WebP format')
      return
    }

    try {
      setIsUploadingPicture(true)
      const supabase = createClient()
      
      // Create unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      
      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file)

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)

      if (updateError) {
        throw updateError
      }

      alert('Profile picture updated successfully!')
      setShowPictureModal(false)
      // Refresh the page to show new avatar
      router.refresh()
    } catch (error) {
      console.error('Error uploading picture:', error)
      alert('Error uploading picture. Please try again.')
    } finally {
      setIsUploadingPicture(false)
    }
  }

  /**
   * Handle avatar deletion
   */
  const handleDeletePicture = async () => {
    try {
      setIsLoading(true)
      const supabase = createClient()
      
      // Remove avatar URL from profile
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null })
        .eq('id', user.id)

      if (error) {
        throw error
      }

      alert('Profile picture deleted successfully!')
      router.refresh()
    } catch (error) {
      console.error('Error deleting picture:', error)
      alert('Error deleting picture. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.push('/account')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-2xl font-semibold text-gray-900">My Account</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side - Avatar and Actions */}
        <div className="lg:col-span-1">
          <div className="flex flex-col items-center">
            {/* Avatar */}
            <Avatar className="w-32 h-32 mb-6">
              {profile?.avatar_url ? (
                <AvatarImage src={profile.avatar_url} alt="Profile picture" />
              ) : (
                <AvatarFallback 
                  className="text-white font-semibold text-3xl"
                  style={{ backgroundColor: '#8B5CF6' }}
                >
                  {getInitials()}
                </AvatarFallback>
              )}
            </Avatar>

            {/* Picture Actions */}
            <div className="space-y-3 w-full max-w-xs">
              <Button
                variant="outline"
                onClick={() => setShowPictureModal(true)}
                className="w-full flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                Change picture
              </Button>
              
              {profile?.avatar_url && (
                <Button
                  variant="outline"
                  onClick={handleDeletePicture}
                  disabled={isLoading}
                  className="w-full flex items-center gap-2 text-gray-600"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete picture
                </Button>
              )}
            </div>

            {/* Other Actions */}
            <div className="mt-8 space-y-3 w-full max-w-xs">
              <Button
                variant="outline"
                onClick={() => setShowPasswordModal(true)}
                className="w-full"
              >
                Change password
              </Button>
              
              <Button
                variant="destructive"
                onClick={() => router.push('/account/delete')}
                className="w-full"
              >
                Delete account
              </Button>
            </div>
          </div>
        </div>

        {/* Right Side - Edit Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Edit account</h2>
            
            <div className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-gray-50"
                />
              </div>

              {/* Timezone */}
              <div>
                <Label htmlFor="timezone">Time zone *</Label>
                <div className="flex gap-2">
                  <Input
                    id="timezone"
                    value={formData.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    placeholder="Select timezone..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={detectTimezone}
                  >
                    Detect
                  </Button>
                </div>
              </div>

              {/* Phone */}
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              {/* Skype */}
              <div>
                <Label htmlFor="skype">Skype</Label>
                <Input
                  id="skype"
                  value={formData.skype}
                  onChange={(e) => handleInputChange('skype', e.target.value)}
                  placeholder="your.skype.username"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-6">
                <Button
                  variant="outline"
                  onClick={() => router.push('/account')}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveProfile}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isLoading ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div>
              <Label htmlFor="currentPassword">CURRENT PASSWORD</Label>
              <Input
                id="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="newPassword">NEW PASSWORD</Label>
              <Input
                id="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="confirmPassword">CONFIRM PASSWORD</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
              />
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleChangePassword}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change Picture Modal */}
      <Dialog open={showPictureModal} onOpenChange={setShowPictureModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change picture</DialogTitle>
            <button
              onClick={() => setShowPictureModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </DialogHeader>
          
          <div className="space-y-6 pt-4">
            {/* Current Avatar */}
            <div className="flex justify-center">
              <Avatar className="w-20 h-20">
                {profile?.avatar_url ? (
                  <AvatarImage src={profile.avatar_url} alt="Profile picture" />
                ) : (
                  <AvatarFallback 
                    className="text-white font-semibold text-lg"
                    style={{ backgroundColor: '#8B5CF6' }}
                  >
                    {getInitials()}
                  </AvatarFallback>
                )}
              </Avatar>
            </div>

            {/* File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            
            <Button
              onClick={handleFileSelect}
              disabled={isUploadingPicture}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {isUploadingPicture ? 'Uploading...' : 'Select file...'}
            </Button>

            {/* File Info */}
            <div className="text-center text-sm text-gray-500 space-y-1">
              <p>Maximum file size: 5MB</p>
              <p>Supported formats: JPEG, PNG, GIF, WebP</p>
            </div>
            
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPictureModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => setShowPictureModal(false)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
