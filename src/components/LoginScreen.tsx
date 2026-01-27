import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Surface } from '@/components/ui/surface'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Bike } from 'lucide-react'

export function LoginScreen() {
  const { signInWithOtp, verifyOtp } = useAuth()
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await signInWithOtp(email)
    if (error) {
      setError(error.message)
    } else {
      setStep('otp')
    }
    setLoading(false)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await verifyOtp(email, otp)
    if (error) {
      setError(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 bg-background">
      <div className="absolute top-4 right-4 safe-top">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/90 to-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/25">
            <Bike className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="text-[28px] font-bold">V3 Bike Manager</h1>
          <p className="text-[15px] text-muted-foreground/70 mt-1">
            {step === 'email'
              ? 'Sign in to continue'
              : 'Enter verification code'}
          </p>
        </div>

        {/* Form */}
        <Surface className="p-5">
          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="section-label px-1">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-12 text-[17px]"
                />
              </div>
              {error && (
                <p className="text-[15px] text-destructive px-1">{error}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send Code'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="otp" className="section-label px-1">
                  Verification Code
                </label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  autoComplete="one-time-code"
                  className="h-12 text-[17px] text-center tracking-[0.5em] font-mono"
                />
                <p className="text-[13px] text-muted-foreground/60 px-1">
                  Code sent to {email}
                </p>
              </div>
              {error && (
                <p className="text-[15px] text-destructive px-1">{error}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep('email')
                  setOtp('')
                  setError(null)
                }}
              >
                Use different email
              </Button>
            </form>
          )}
        </Surface>
      </div>
    </div>
  )
}
