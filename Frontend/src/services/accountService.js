/**
 * accountService.js
 * =================
 * Handles account-level settings, security confirmation workflows,
 * and permanent account deletion requests with email OTP verification.
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

/**
 * Requests a 6-digit confirmation code sent to the user's registered Gmail address.
 *
 * @param {string} userId - User's unique ID
 * @param {string} email - Registered Gmail address
 * @returns {Promise<{status: string, message: string, dev_code?: string}>}
 */
export async function sendDeleteAccountOtp(userId, email) {
  if (!userId || !email) {
    throw new Error('User ID and email address are required.')
  }

  const response = await fetch(`${BACKEND_URL}/api/profile/account/send-delete-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: userId.trim(),
      email: email.trim().toLowerCase(),
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Failed to send confirmation code.')
  }

  return data
}

/**
 * Validates the confirmation code and permanently deletes the user account,
 * candidate profile, resumes, and tracked applications.
 *
 * @param {string} userId - User's unique ID
 * @param {string} email - Registered Gmail address
 * @param {string} confirmationCode - 6-digit verification code received on Gmail
 * @returns {Promise<{status: string, message: string}>}
 */
export async function confirmDeleteAccount(userId, email, confirmationCode) {
  if (!userId || !email || !confirmationCode) {
    throw new Error('User ID, email, and confirmation code are all required.')
  }

  const response = await fetch(`${BACKEND_URL}/api/profile/account/delete-account`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: userId.trim(),
      email: email.trim().toLowerCase(),
      confirmation_code: confirmationCode.trim(),
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Account deletion failed.')
  }

  return data
}
