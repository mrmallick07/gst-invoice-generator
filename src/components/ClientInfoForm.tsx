import { useState } from 'react'
import { ClientInfo } from '../types'
import { validationService } from '../services/ValidationService'

interface ClientInfoFormProps {
  onClientInfoChange: (info: ClientInfo) => void
}

interface ValidationErrors {
  name?: string
  gstin?: string
  address?: string
  email?: string
}

export function ClientInfoForm({ onClientInfoChange }: ClientInfoFormProps) {
  const [clientInfo, setClientInfo] = useState<ClientInfo>({
    name: '',
    gstin: '',
    address: '',
    email: '',
  })

  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const validateField = (name: keyof ClientInfo, value: string): string | undefined => {
    switch (name) {
      case 'name':
        return value.trim() ? undefined : 'Client name is required'
      case 'gstin':
        // GSTIN is optional, but if provided must be valid
        if (!value.trim()) return undefined
        return validationService.validateGSTIN(value)
          ? undefined
          : 'GSTIN must be exactly 15 alphanumeric characters'
      case 'address':
        return value.trim() ? undefined : 'Address is required'
      case 'email':
        // Email is optional, but if provided must be valid
        if (!value.trim()) return undefined
        return validationService.validateEmail(value)
          ? undefined
          : 'Please enter a valid email address'
      default:
        return undefined
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    const fieldName = name as keyof ClientInfo

    setClientInfo((prev) => {
      const updated = { ...prev, [fieldName]: value || undefined }
      onClientInfoChange(updated)
      return updated
    })

    // Validate on change if field has been touched
    if (touched[fieldName]) {
      const error = validateField(fieldName, value)
      setErrors((prev) => ({ ...prev, [fieldName]: error }))
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    const fieldName = name as keyof ClientInfo

    setTouched((prev) => ({ ...prev, [fieldName]: true }))

    const error = validateField(fieldName, value)
    setErrors((prev) => ({ ...prev, [fieldName]: error }))
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Client Information</h2>

      <div className="space-y-4">
        {/* Client Name */}
        <div>
          <label htmlFor="client-name" className="block text-sm font-medium text-gray-700 mb-1">
            Client Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="client-name"
            name="name"
            value={clientInfo.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.name && touched.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter client name"
          />
          {errors.name && touched.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Client GSTIN (Optional) */}
        <div>
          <label htmlFor="client-gstin" className="block text-sm font-medium text-gray-700 mb-1">
            Client GSTIN <span className="text-gray-500 text-xs">(Optional)</span>
          </label>
          <input
            type="text"
            id="client-gstin"
            name="gstin"
            value={clientInfo.gstin || ''}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={15}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.gstin && touched.gstin ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="15-character GSTIN (optional)"
          />
          {errors.gstin && touched.gstin && (
            <p className="mt-1 text-sm text-red-600">{errors.gstin}</p>
          )}
        </div>

        {/* Client Address */}
        <div>
          <label htmlFor="client-address" className="block text-sm font-medium text-gray-700 mb-1">
            Client Address <span className="text-red-500">*</span>
          </label>
          <textarea
            id="client-address"
            name="address"
            value={clientInfo.address}
            onChange={handleChange}
            onBlur={handleBlur}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.address && touched.address ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter client address"
          />
          {errors.address && touched.address && (
            <p className="mt-1 text-sm text-red-600">{errors.address}</p>
          )}
        </div>

        {/* Client Email (Optional) */}
        <div>
          <label htmlFor="client-email" className="block text-sm font-medium text-gray-700 mb-1">
            Client Email <span className="text-gray-500 text-xs">(Optional)</span>
          </label>
          <input
            type="email"
            id="client-email"
            name="email"
            value={clientInfo.email || ''}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.email && touched.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="client@email.com (optional)"
          />
          {errors.email && touched.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>
      </div>
    </div>
  )
}
