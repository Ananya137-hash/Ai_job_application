import React, { useState, useEffect } from 'react'
import {
  AlertTriangle,
  Mail,
  ShieldAlert,
  Loader2,
  X,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { sendDeleteAccountOtp, confirmDeleteAccount } from '../../services/accountService'
import { toast } from 'sonner'

export default function DeleteAccountModal({ isOpen, onClose }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1 = Confirm Email, 2 = Enter OTP Code
  const [typedEmail, setTypedEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [resendTimer, setResendTimer] = useState(0)

  const registeredEmail = (user?.email || '').toLowerCase().trim()
  const isEmailMatched = typedEmail.toLowerCase().trim() === registeredEmail

  // Reset state whenever modal is opened/closed
  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setTypedEmail('')
      setOtpCode('')
      setIsSendingOtp(false)
      setIsDeleting(false)
      setResendTimer(0)
    }
  }, [isOpen])

  // Countdown timer for Resend Code
  useEffect(() => {
    if (resendTimer <= 0) return
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [resendTimer])

  if (!isOpen) return null

  // 1. Send OTP to registered Gmail
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault()
    if (!isEmailMatched) {
      toast.error('The email entered does not match your registered Gmail address.')
      return
    }

    try {
      setIsSendingOtp(true)
      const res = await sendDeleteAccountOtp(user.id, registeredEmail)
      toast.success(res.message || 'Confirmation code sent to your Gmail!')
      if (res.dev_code) {
        toast.info(`Development Mode: Confirmation code is ${res.dev_code}`, {
          duration: 10000,
        })
      }
      setStep(2)
      setResendTimer(30)
    } catch (err) {
      console.error('Error sending deletion OTP:', err)
      toast.error(err.message || 'Could not send confirmation code. Please try again.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  // 2. Validate OTP and execute permanent deletion
  const handleConfirmDelete = async (e) => {
    if (e) e.preventDefault()
    const cleanCode = otpCode.trim()
    if (cleanCode.length !== 6) {
      toast.error('Please enter the full 6-digit confirmation code.')
      return
    }

    try {
      setIsDeleting(true)
      const res = await confirmDeleteAccount(user.id, registeredEmail, cleanCode)
      toast.success(res.message || 'Account deleted successfully.')

      onClose()
      await signOut()
      navigate('/', { replace: true })
    } catch (err) {
      console.error('Error during account deletion:', err)
      toast.error(err.message || 'Failed to delete account. Check the verification code.')
      setIsDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-[#07172C]/80 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => {
          if (!isDeleting && !isSendingOtp) onClose()
        }}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0B2545] border border-rose-200 dark:border-rose-900/60 rounded-2xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Top Danger Accent Bar */}
        <div className="h-1.5 w-full bg-rose-500" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-[#D1DDEB]/60 dark:border-[#8DA9C4]/20 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0B2545] dark:text-white">
                Delete AppliBot Account
              </h3>
              <p className="text-xs text-[#50657B] dark:text-[#8DA9C4] mt-0.5">
                {step === 1 ? 'Step 1 of 2: Confirm Identity' : 'Step 2 of 2: Verify Gmail Code'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting || isSendingOtp}
            className="p-1.5 rounded-lg text-[#50657B] dark:text-[#8DA9C4] hover:text-[#0B2545] dark:hover:text-white hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* STEP 1: ALERT MESSAGE & GMAIL ADDRESS CONFIRMATION */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {/* Alert Warning Box */}
              <div className="p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-rose-900 dark:text-rose-200">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Permanent Action &ndash; This Cannot Be Undone</span>
                </div>
                <p className="leading-relaxed">
                  Deleting your account will permanently wipe your candidate profile, uploaded resumes, ATS field mappings, and all job application history from our databases.
                </p>
              </div>

              {/* Identity Confirmation Instruction */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#0B2545] dark:text-[#F7F9FC]">
                  Confirm your registered Gmail address:
                </label>
                <div className="text-xs font-mono px-3 py-1.5 rounded-lg bg-[#EEF2F7] dark:bg-[#13315C] border border-[#8DA9C4]/30 text-[#1D4ED8] dark:text-[#60A5FA]">
                  {registeredEmail}
                </div>

                <div className="relative mt-2">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#50657B] dark:text-[#8DA9C4]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={typedEmail}
                    onChange={(e) => setTypedEmail(e.target.value)}
                    placeholder="Type your Gmail address to confirm"
                    autoFocus
                    required
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#07172C] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/25 text-[#0B2545] dark:text-white placeholder:text-[#8DA9C4] focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500 transition-all"
                  />
                </div>
                {!isEmailMatched && typedEmail.length > 0 && (
                  <p className="text-[11px] text-rose-500 font-medium">
                    The email address doesn&apos;t match your account email.
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSendingOtp}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-[#50657B] dark:text-[#8DA9C4] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isEmailMatched || isSendingOtp}
                  className={`px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                    isEmailMatched && !isSendingOtp
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending Confirmation Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Confirmation on Gmail</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: ENTER CONFIRMATION CODE SENT TO GMAIL */}
          {step === 2 && (
            <form onSubmit={handleConfirmDelete} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-300 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Confirmation Code Dispatched</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  We sent a 6-digit confirmation code to <strong>{registeredEmail}</strong>. Please check your inbox or spam folder.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#0B2545] dark:text-[#F7F9FC]">
                  Enter 6-Digit Gmail Confirmation Code:
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#50657B] dark:text-[#8DA9C4]">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    autoFocus
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-center font-mono text-base tracking-widest font-bold rounded-xl bg-white dark:bg-[#07172C] border border-[#8DA9C4]/40 dark:border-[#8DA9C4]/25 text-[#0B2545] dark:text-white placeholder:text-[#8DA9C4] focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500 transition-all"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#50657B] dark:text-[#8DA9C4] pt-1">
                  <span>Code expires in 10 minutes</span>
                  {resendTimer > 0 ? (
                    <span>Resend in {resendTimer}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp}
                      className="text-[#1D4ED8] dark:text-[#60A5FA] hover:underline font-medium cursor-pointer"
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={isDeleting}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-[#50657B] dark:text-[#8DA9C4] hover:bg-[#EEF2F7] dark:hover:bg-[#13315C] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={otpCode.length !== 6 || isDeleting}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                    otpCode.length === 6 && !isDeleting
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/30'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Permanently Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Permanently Delete Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
