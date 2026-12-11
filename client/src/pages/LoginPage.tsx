import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, BookOpenCheck, Compass, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../services/api'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

type LoginValues = z.infer<typeof loginSchema>

const inputClass = 'auth-input mt-1.5 text-sm placeholder:text-slate-400'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const submit = handleSubmit(async (values) => {
    try {
      await login(values)
      toast.success('Welcome back!')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not sign in. Please try again.'))
    }
  })

  return (
    <AuthFrame
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={
        <>
          New to Taskora?{' '}
          <Link className="font-semibold text-teal-700 hover:text-teal-800" to="/register">
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={(event) => void submit(event)}>
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            autoComplete="email"
            className={inputClass}
            placeholder="you@college.edu"
            type="email"
            {...register('email')}
          />
          {errors.email ? <span className="mt-1 block text-xs text-rose-600">{errors.email.message}</span> : null}
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password
          <input
            autoComplete="current-password"
            className={inputClass}
            placeholder="Your password"
            type="password"
            {...register('password')}
          />
          {errors.password ? <span className="mt-1 block text-xs text-rose-600">{errors.password.message}</span> : null}
        </label>
        <button
          className="primary-button flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
          {!isSubmitting ? <ArrowRight size={17} /> : null}
        </button>
      </form>
    </AuthFrame>
  )
}

export function AuthFrame({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string
  subtitle: string
  footer: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link aria-label="Taskora home" className="auth-brand flex w-fit items-center gap-3" to="/">
          <span className="app-brand-mark"><Compass size={21} /></span>
          <span>
            <span className="block text-base font-bold tracking-[-0.04em] text-white">Taskora</span>
            <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.14em] text-[#9daf9f]">STUDENT PLANNER</span>
          </span>
        </Link>
        <div className="auth-aside-content">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-[#d5e89f]">
            <Sparkles size={15} /> Study with intention
          </p>
          <h2 className="auth-aside-title">Make room for what matters.</h2>
          <p className="auth-aside-copy">Bring your coursework, deadlines, and daily plans into one thoughtful space. Take it one clear step at a time.</p>
          <div className="auth-stat">
            <span className="grid size-9 place-items-center rounded-xl bg-[#d5e89f]/15 text-[#d5e89f]"><BookOpenCheck size={18} /></span>
            <span>
              <span className="block text-sm font-semibold text-[#f1f6ec]">Your study plan, in one place</span>
              <span className="mt-0.5 block text-[11px] text-[#a9bcae]">Tasks · assignments · progress</span>
            </span>
          </div>
        </div>
        <p className="auth-note text-[10px] font-medium tracking-[.13em] text-[#819588]">A LITTLE PROGRESS, EVERY DAY</p>
      </aside>
      <section className="auth-form-panel">
        <div className="auth-card">
          <Link aria-label="Taskora home" className="auth-mobile-brand" to="/">
            <span className="app-brand-mark"><Compass size={21} /></span>
            <span className="text-base font-bold tracking-[-0.04em] text-slate-900">Taskora</span>
          </Link>
          <p className="eyebrow">Your study space</p>
          <h1 className="auth-heading mt-3">{title}</h1>
          <p className="auth-subheading">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">{footer}</p>
          <p className="mt-7 text-center text-[11px] text-slate-400">Built to make student life a little more organized.</p>
        </div>
      </section>
    </main>
  )
}
