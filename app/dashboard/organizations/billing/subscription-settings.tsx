'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SubscriptionSettingsProps {
  organization: {
    id: string
    name: string
  }
}

interface BillingAddress {
  country: string
  address1: string
  address2: string
  city: string
  state: string
  province: string
  zip: string
}

interface InvoiceData {
  phoneNumber: string
  taxIdType: string
  taxId: string
  notes: string
  emailNotifications: 'off' | 'all' | 'custom'
  billingAddress: BillingAddress
}

export default function SubscriptionSettings({ organization }: SubscriptionSettingsProps) {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    phoneNumber: '',
    taxIdType: 'Select',
    taxId: '',
    notes: '',
    emailNotifications: 'off',
    billingAddress: {
      country: 'Mexico',
      address1: 'Calle 18 298',
      address2: '',
      city: 'Monterreal',
      state: 'Mérida',
      province: 'Yuc',
      zip: '97133'
    }
  })

  // Current date for invoice preview
  const currentDate = new Date()
  const invoiceDate = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  const handleInputChange = (field: keyof InvoiceData | string, value: string) => {
    if (field.includes('.')) {
      // Handle nested fields (billingAddress)
      const [parent, child] = field.split('.')
      setInvoiceData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof InvoiceData] as any),
          [child]: value
        }
      }))
    } else {
      setInvoiceData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Subscription settings</h2>
        <p className="text-gray-600 mt-1">{organization.name}</p>
      </div>

      {/* Customize Invoice Section */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Customize invoice</h3>
          <p className="text-sm text-gray-600">Customize the invoice sent from TimeFlows to your organization</p>
        </div>

        {/* Bill to Address */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              BILL TO ADDRESS
            </label>
            <div className="space-y-3">
              <select
                value={invoiceData.billingAddress.country}
                onChange={(e) => handleInputChange('billingAddress.country', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
              >
                <option>Mexico</option>
                <option>United States</option>
                <option>Canada</option>
              </select>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={invoiceData.billingAddress.address1}
                  onChange={(e) => handleInputChange('billingAddress.address1', e.target.value)}
                  placeholder="Address line 1"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                />
                <input
                  type="text"
                  value={invoiceData.billingAddress.city}
                  onChange={(e) => handleInputChange('billingAddress.city', e.target.value)}
                  placeholder="City"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  value={invoiceData.billingAddress.state}
                  onChange={(e) => handleInputChange('billingAddress.state', e.target.value)}
                  placeholder="State"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                />
                <input
                  type="text"
                  value={invoiceData.billingAddress.province}
                  onChange={(e) => handleInputChange('billingAddress.province', e.target.value)}
                  placeholder="Province"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                />
                <input
                  type="text"
                  value={invoiceData.billingAddress.zip}
                  onChange={(e) => handleInputChange('billingAddress.zip', e.target.value)}
                  placeholder="ZIP"
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PHONE NUMBER
            </label>
            <input
              type="tel"
              value={invoiceData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              placeholder="Phone number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          {/* Tax ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              TAX ID
            </label>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={invoiceData.taxIdType}
                onChange={(e) => handleInputChange('taxIdType', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
              >
                <option>Select</option>
                <option>RFC</option>
                <option>EIN</option>
                <option>VAT</option>
              </select>
              <input
                type="text"
                value={invoiceData.taxId}
                onChange={(e) => handleInputChange('taxId', e.target.value)}
                placeholder="Your Tax ID"
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              NOTES
            </label>
            <textarea
              value={invoiceData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add any other info you would like to see on your invoice"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Email Notification Settings */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Email notification settings</h3>
          <p className="text-sm text-gray-600">Choose to receive subscription invoices from TimeFlows</p>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="emailNotifications"
              value="off"
              checked={invoiceData.emailNotifications === 'off'}
              onChange={(e) => handleInputChange('emailNotifications', e.target.value)}
              className="mr-2 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm">Off</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="emailNotifications"
              value="all"
              checked={invoiceData.emailNotifications === 'all'}
              onChange={(e) => handleInputChange('emailNotifications', e.target.value)}
              className="mr-2 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm">All owners</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="emailNotifications"
              value="custom"
              checked={invoiceData.emailNotifications === 'custom'}
              onChange={(e) => handleInputChange('emailNotifications', e.target.value)}
              className="mr-2 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm">Custom</span>
          </label>
        </div>

        <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2">
          Save
        </Button>
      </div>

      {/* Invoice Preview */}
      <div className="mt-12 border-t pt-8">
        <div className="flex justify-end mb-4">
          <span className="text-sm text-blue-600 cursor-pointer hover:underline">Example</span>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8 space-y-6">
          {/* Invoice Header */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold mb-4">Invoice preview</h3>
              <div className="space-y-1 text-sm">
                <div className="flex gap-24">
                  <span className="text-gray-600">Invoice number</span>
                  <span className="font-medium">A1B2C3D4-0001</span>
                </div>
                <div className="flex gap-24">
                  <span className="text-gray-600">Date of issue</span>
                  <span className="font-medium">{invoiceDate}</span>
                </div>
                <div className="flex gap-32">
                  <span className="text-gray-600">Date due</span>
                  <span className="font-medium">{invoiceDate}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <span className="text-lg font-semibold text-purple-600">TimeFlows</span>
            </div>
          </div>

          {/* Billing Details */}
          <div className="grid grid-cols-2 gap-8 pt-6">
            <div>
              <h4 className="font-medium mb-2">TimeFlows Holdings, LLC</h4>
              <p className="text-sm text-gray-600">
                11650 Olio Rd. Suite #1000 - 193<br />
                Fishers, Indiana 46037<br />
                United States<br />
                +1-800-932-5330<br />
                support@timeflows.com
              </p>
            </div>
            <div>
              <h4 className="text-sm text-gray-600 mb-2">Bill to</h4>
              <p className="text-sm">
                <span className="font-medium">{organization.name} (ID: 671603)</span><br />
                {invoiceData.billingAddress.address1}<br />
                {invoiceData.billingAddress.city}<br />
                {invoiceData.billingAddress.state}, {invoiceData.billingAddress.province}. {invoiceData.billingAddress.zip}<br />
                {invoiceData.billingAddress.country}<br />
                {invoiceData.phoneNumber && `${invoiceData.phoneNumber}`}<br />
                andres@mailvibes.io
              </p>
            </div>
          </div>

          {/* Invoice Amount */}
          <div className="border-t pt-6">
            <h4 className="text-2xl font-semibold mb-6">$30.00 due {invoiceDate}</h4>

            {/* Invoice Items */}
            <table className="w-full">
              <thead>
                <tr className="border-b text-sm text-gray-600">
                  <th className="text-left pb-2">Description</th>
                  <th className="text-right pb-2">Quantity</th>
                  <th className="text-right pb-2">Unit price</th>
                  <th className="text-right pb-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-4">
                    <div className="font-medium">Starter — Monthly</div>
                    <div className="text-sm text-gray-600">Nov 30, 2025 - Dec 31, 2025</div>
                  </td>
                  <td className="text-right py-4">3</td>
                  <td className="text-right py-4">$10.00</td>
                  <td className="text-right py-4 font-medium">$30.00</td>
                </tr>
              </tbody>
            </table>

            {/* Invoice Totals */}
            <div className="flex justify-end mt-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-24">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-right font-medium">$30.00</span>
                </div>
                <div className="flex justify-between gap-24 border-b pb-2">
                  <span className="text-gray-600">Total</span>
                  <span className="text-right font-medium">$30.00</span>
                </div>
                <div className="flex justify-between gap-24 pt-2">
                  <span className="font-medium">Amount due</span>
                  <span className="text-right font-semibold">$30.00</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {invoiceData.notes && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-600">{invoiceData.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
