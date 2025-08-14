'use client'

import { useState } from 'react'
import { ChevronRight, ChevronDown, Download, Eye, FileText, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'

interface InvoicesClientProps {
  organization: {
    id: string
    name: string
    subscription_status: string | null
    subscription_plan: string | null
    subscription_end_date: string | null
    stripe_customer_id: string | null
    stripe_subscription_id: string | null
  }
  currentUserRole: string
}

interface Invoice {
  id: string
  amount: number
  currency: string
  invoiceNumber: string
  transactionDate: string
  description: string
  dueDate: string
  createdDate: string
  status: 'paid' | 'upcoming' | 'unpaid'
}

export default function InvoicesClient({ organization, currentUserRole }: InvoicesClientProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'paid' | 'unpaid'>('all')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  // Mock invoice data based on your design
  const mockInvoices: Invoice[] = [
    {
      id: '1',
      amount: 84.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0007',
      transactionDate: 'Aug 9, 2025',
      description: 'Team — Monthly',
      dueDate: 'Sep 9, 2025',
      createdDate: 'Sep 9, 2025',
      status: 'upcoming'
    },
    {
      id: '2',
      amount: 96.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0006',
      transactionDate: 'Aug 9, 2025',
      description: 'Team — Monthly',
      dueDate: 'Aug 9, 2025',
      createdDate: 'Aug 9, 2025',
      status: 'paid'
    },
    {
      id: '3',
      amount: 96.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0005',
      transactionDate: 'Jul 13, 2025',
      description: 'Team — Monthly',
      dueDate: 'Jul 9, 2025',
      createdDate: 'Jul 9, 2025',
      status: 'paid'
    },
    {
      id: '4',
      amount: 0.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0004',
      transactionDate: 'Jul 1, 2025',
      description: 'Team — Monthly',
      dueDate: 'Jul 1, 2025',
      createdDate: 'Jul 1, 2025',
      status: 'paid'
    },
    {
      id: '5',
      amount: 3.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0003',
      transactionDate: 'Jun 11, 2025',
      description: 'Insights Addon Monthly',
      dueDate: 'Jun 11, 2025',
      createdDate: 'Jun 11, 2025',
      status: 'paid'
    },
    {
      id: '6',
      amount: 18.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0002',
      transactionDate: 'Jun 9, 2025',
      description: 'Grow — Monthly',
      dueDate: 'Jun 9, 2025',
      createdDate: 'Jun 9, 2025',
      status: 'paid'
    },
    {
      id: '7',
      amount: 0.00,
      currency: 'USD',
      invoiceNumber: 'QLIT2OFJ-0001',
      transactionDate: 'May 27, 2025',
      description: 'Grow — Monthly',
      dueDate: 'May 27, 2025',
      createdDate: 'May 27, 2025',
      status: 'paid'
    }
  ]

  const filteredInvoices = mockInvoices.filter(invoice => {
    if (activeTab === 'all') return true
    if (activeTab === 'paid') return invoice.status === 'paid'
    if (activeTab === 'unpaid') return invoice.status === 'unpaid'
    return true
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            Paid
          </span>
        )
      case 'upcoming':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            Upcoming
          </span>
        )
      case 'unpaid':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
            Unpaid
          </span>
        )
      default:
        return null
    }
  }

  const getTabCount = (status: 'all' | 'paid' | 'unpaid') => {
    if (status === 'all') return mockInvoices.length
    if (status === 'paid') return mockInvoices.filter(i => i.status === 'paid').length
    if (status === 'unpaid') return mockInvoices.filter(i => i.status === 'unpaid').length
    return 0
  }

  const handleDownload = (invoiceId: string) => {
    toast.success('Invoice download started')
    // TODO: Implement actual download functionality
  }

  const handleViewSummary = (invoiceId: string) => {
    const invoice = mockInvoices.find(inv => inv.id === invoiceId)
    if (invoice) {
      setSelectedInvoice(invoice)
    }
  }

  const handleViewPDF = (invoiceId: string) => {
    toast.info('Opening PDF viewer...')
    // TODO: Implement PDF viewing functionality
  }

  return (
    <div className="relative">
      <div className="w-full">
        <div className="space-y-6">
          {/* Breadcrumbs */}
          <nav className="text-sm text-gray-500" aria-label="Breadcrumb">
            <ol className="list-none p-0 inline-flex">
              <li className="flex items-center">
                <span className="text-gray-700">Settings</span>
                <ChevronRight className="h-3 w-3 mx-2" />
              </li>
              <li className="flex items-center">
                <span className="text-gray-700">Billing</span>
                <ChevronRight className="h-3 w-3 mx-2" />
              </li>
              <li>
                <span className="text-purple-600 font-medium">Billing information</span>
              </li>
            </ol>
          </nav>

          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <h1 className="text-3xl font-semibold text-gray-900">Billing</h1>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex space-x-8">
              <button className="py-2 px-1 border-b-2 border-transparent text-gray-500 text-sm font-medium">
                BILLING INFORMATION
              </button>
              <button className="py-2 px-1 border-b-2 border-purple-500 text-purple-600 text-sm font-medium">
                SUBSCRIPTION INVOICES
              </button>
              <button className="py-2 px-1 border-b-2 border-transparent text-gray-500 text-sm font-medium">
                SUBSCRIPTION SETTINGS
              </button>
            </div>
          </div>

          {/* Invoice Content */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Subscription invoices</h2>
              <p className="text-gray-600 mt-1">{organization.name}</p>
            </div>

            {/* Invoice Tabs */}
            <div className="flex space-x-8 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('all')}
                className={`py-2 px-1 border-b-2 text-sm font-medium ${
                  activeTab === 'all'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                ALL INVOICES ({getTabCount('all')})
              </button>
              <button
                onClick={() => setActiveTab('paid')}
                className={`py-2 px-1 border-b-2 text-sm font-medium ${
                  activeTab === 'paid'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                PAID ({getTabCount('paid')})
              </button>
              <button
                onClick={() => setActiveTab('unpaid')}
                className={`py-2 px-1 border-b-2 text-sm font-medium ${
                  activeTab === 'unpaid'
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                UNPAID ({getTabCount('unpaid')})
              </button>
            </div>

            {/* Invoices Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Amount</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Invoice number</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Transaction</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Description</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Due</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Created on</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-700"></th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice, index) => (
                <tr key={invoice.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">
                        ${invoice.amount.toFixed(2)}
                      </span>
                      <span className="text-sm text-gray-500">{invoice.currency}</span>
                      {invoice.status === 'upcoming' && (
                        <span className="inline-flex items-center text-xs text-blue-600">
                          ⓘ
                        </span>
                      )}
                      {getStatusBadge(invoice.status)}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-900">{invoice.invoiceNumber}</td>
                  <td className="py-4 px-6 text-sm text-gray-900">{invoice.transactionDate}</td>
                  <td className="py-4 px-6 text-sm text-gray-900">{invoice.description}</td>
                  <td className="py-4 px-6 text-sm text-gray-900">{invoice.dueDate}</td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-900">{invoice.createdDate}</span>
                  </td>
                                      <td className="py-4 px-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          {activeTab === 'all' ? (
                            // Only show "View summary" for ALL INVOICES tab
                            <DropdownMenuItem onClick={() => handleViewSummary(invoice.id)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View summary
                            </DropdownMenuItem>
                          ) : invoice.status === 'paid' ? (
                            // Show all options for PAID tab
                            <>
                              <DropdownMenuItem onClick={() => handleDownload(invoice.id)}>
                                <Download className="mr-2 h-4 w-4" />
                                Download
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleViewSummary(invoice.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View summary
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleViewPDF(invoice.id)}>
                                <FileText className="mr-2 h-4 w-4" />
                                View PDF
                              </DropdownMenuItem>
                            </>
                          ) : (
                            // For unpaid invoices, just show view summary
                            <DropdownMenuItem onClick={() => handleViewSummary(invoice.id)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View summary
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

            {/* Footer */}
            <div className="text-sm text-gray-500">
              Showing {filteredInvoices.length} invoices
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Summary Sidebar */}
      {selectedInvoice && (
        <div className="w-96 bg-white border-l border-gray-200 p-6 h-screen overflow-y-auto fixed right-0 top-0 shadow-lg z-50">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900">
                INVOICE #{selectedInvoice.invoiceNumber}
              </h2>
            </div>
            <button
              onClick={() => setSelectedInvoice(null)}
              className="p-1 hover:bg-gray-100 rounded-md"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Amount and Status */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl font-semibold text-gray-900">
                ${selectedInvoice.amount.toFixed(2)}
              </span>
              {getStatusBadge(selectedInvoice.status)}
            </div>
            <p className="text-sm text-gray-600">
              {selectedInvoice.transactionDate} - {selectedInvoice.dueDate}
            </p>
          </div>

          {/* Items Section */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">ITEMS</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">Plan</p>
                  <p className="text-sm text-gray-600">{selectedInvoice.description}</p>
                  <p className="text-sm text-gray-500">$12.00/user</p>
                  <p className="text-sm text-gray-500">7 seats</p>
                </div>
                <span className="font-medium text-gray-900">
                  ${selectedInvoice.amount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Billing Summary */}
          <div className="space-y-3 border-t border-gray-200 pt-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Subtotal</span>
              <span className="text-sm text-gray-900">
                ${selectedInvoice.amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total excluding tax</span>
              <span className="text-sm text-gray-900">
                ${selectedInvoice.amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Tax</span>
              <span className="text-sm text-gray-900">$0.00</span>
            </div>
            <div className="flex justify-between font-medium border-t border-gray-200 pt-3">
              <span className="text-gray-900">Total</span>
              <span className="text-gray-900">
                ${selectedInvoice.amount.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Status */}
          <div className="mt-6 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Amount paid</span>
              <span className="text-sm text-gray-900">
                {selectedInvoice.status === 'paid' ? `$${selectedInvoice.amount.toFixed(2)}` : '$0.00'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Amount remaining</span>
              <span className="text-sm text-gray-900">
                {selectedInvoice.status === 'paid' ? '$0.00' : `$${selectedInvoice.amount.toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
