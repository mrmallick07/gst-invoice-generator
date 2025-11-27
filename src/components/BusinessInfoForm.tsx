import { useState, useEffect } from 'react'
import { BusinessInfo } from '../types'
import { validationService } from '../services/ValidationService'
import { storageService } from '../services/StorageService'

interface BusinessInfoFormProps {
  onBusinessInfoChange: (info: BusinessInfo) => void
}

interface ValidationErrors {
  name?: string
  gstin?: string
  address?: string
  email?: string
  phone?: string
}

export function BusinessInfoForm({ onBusinessInfoChange }: BusinessInfoFormProps) {
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    name: '',
    gstin: '',
    address: '',
    email: '',
    phone: '',
  })

  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // Load saved business info on mount
  useEffect(() => {
    const saved = storageService.loadBusinessInfo()
    if (saved) {
      setBusinessInfo(saved)
      onBusinessInfoChange(saved)
    }
  }, [onBusinessInfoChange])

  // Auto-save when business info changes
  useEffect(() => {
    if (businessInfo.name || businessInfo.gstin) {
      storageService.saveBusinessInfo(businessInfo)
    }
  }, [businessInfo])

  const validateField = (name: keyof BusinessInfo, value: string): string | undefined => {
    switch (name) {
      case 'name':
        return value.trim() ? undefined : 'Business name is required'
      case 'gstin':
        return validationService.validateGSTIN(value)
          ? undefined
          : 'GSTIN must be exactly 15 alphanumeric characters'
      case 'address':
        return value.trim() ? undefined : 'Address is required'
      case 'email':
        return validationService.validateEmail(value)
          ? undefined
          : 'Please enter a valid email address'
      case 'phone':
        return validationService.validatePhone(value)
          ? undefined
          : 'Phone number must contain exactly 10 digits'
      default:
        return undefined
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    const fieldName = name as keyof BusinessInfo

    setBusinessInfo((prev) => {
      const updated = { ...prev, [fieldName]: value }
      onBusinessInfoChange(updated)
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
    const fieldName = name as keyof BusinessInfo

    setTouched((prev) => ({ ...prev, [fieldName]: true }))

    const error = validateField(fieldName, value)
    setErrors((prev) => ({ ...prev, [fieldName]: error }))
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Business Information</h2>

      <div className="space-y-4">
        {/* Business Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Business Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={businessInfo.name}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.name && touched.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your business name"
          />
          {errors.name && touched.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* GSTIN */}
        <div>
          <label htmlFor="gstin" className="block text-sm font-medium text-gray-700 mb-1">
            GSTIN <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="gstin"
            name="gstin"
            value={businessInfo.gstin}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={15}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.gstin && touched.gstin ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="15-character GSTIN"
          />
          {errors.gstin && touched.gstin && (
            <p className="mt-1 text-sm text-red-600">{errors.gstin}</p>
          )}
        </div>

        {/* Address */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
            Address <span className="text-red-500">*</span>
          </label>
          <textarea
            id="address"
            name="address"
            value={businessInfo.address}
            onChange={handleChange}
            onBlur={handleBlur}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.address && touched.address ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your business address"
          />
          {errors.address && touched.address && (
            <p className="mt-1 text-sm text-red-600">{errors.address}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={businessInfo.email}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.email && touched.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="your@email.com"
          />
          {errors.email && touched.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={businessInfo.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors.phone && touched.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="10-digit phone number"
          />
          {errors.phone && touched.phone && (
            <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
          )}
        </div>
      </div>
    </div>
  )
}
