/**
 * Helper to format salaries cleanly into LPA in Indian Rupees (₹).
 * Handles numbers, lakh conversions, ranges, and string values.
 * 
 * @param {string|number|object} salary
 * @returns {string} Formatted salary string, e.g. "₹10 - 16 LPA" or "₹12 LPA"
 */
export function formatSalary(salary) {
  if (!salary) return '₹6 - 12 LPA (Est.)'

  // If already contains LPA / Lakhs
  if (typeof salary === 'string') {
    const trimmed = salary.trim()
    if (trimmed.toLowerCase().includes('lpa') || trimmed.toLowerCase().includes('lakh')) {
      // Ensure leading ₹ symbol
      return trimmed.startsWith('₹') ? trimmed : `₹${trimmed}`
    }

    // If string is a numeric range like "800000-1400000" or "800000 - 1400000"
    if (trimmed.includes('-')) {
      const parts = trimmed.split('-').map((p) => p.replace(/[^\d.]/g, ''))
      const min = parseFloat(parts[0])
      const max = parseFloat(parts[1])
      if (!isNaN(min) && !isNaN(max)) {
        const minLpa = min >= 100000 ? (min / 100000).toFixed(min % 100000 === 0 ? 0 : 1) : min
        const maxLpa = max >= 100000 ? (max / 100000).toFixed(max % 100000 === 0 ? 0 : 1) : max
        return `₹${minLpa} - ${maxLpa} LPA`
      }
    }

    // If pure number in string
    const num = parseFloat(trimmed.replace(/[^\d.]/g, ''))
    if (!isNaN(num)) {
      if (num >= 100000) {
        const lpa = (num / 100000).toFixed(num % 100000 === 0 ? 0 : 1)
        return `₹${lpa} LPA`
      }
      return `₹${num} LPA`
    }

    return `₹${trimmed}`
  }

  // If numeric number
  if (typeof salary === 'number') {
    if (salary >= 100000) {
      const lpa = (salary / 100000).toFixed(salary % 100000 === 0 ? 0 : 1)
      return `₹${lpa} LPA`
    }
    return `₹${salary} LPA`
  }

  return '₹8 - 15 LPA'
}
