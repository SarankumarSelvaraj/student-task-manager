import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, GraduationCap } from 'lucide-react'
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

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'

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
          New to Studyspace?{' '}
          <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/register">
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
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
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
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link aria-label="Studyspace home" className="flex items-center gap-3" to="/">
            <span className="flex size-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap size={23} />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">Studyspace</span>
          </Link>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">{footer}</p>
        </section>
        <p className="mt-6 text-center text-xs text-slate-400">
          Built to make student life a little more organized.
        </p>
      </div>
    </main>
  )
}
