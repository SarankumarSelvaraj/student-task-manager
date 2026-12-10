import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../services/api'
import { AuthFrame } from './LoginPage'

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Use at least 8 characters.').max(72),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

type RegisterValues = z.infer<typeof registerSchema>

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'

export function RegisterPage() {
  const { register: createAccount } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  const submit = handleSubmit(async ({ name, email, password }) => {
    try {
      await createAccount({ name, email, password })
      toast.success('Your account is ready.')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not create your account.'))
    }
  })

  return (
    <AuthFrame
      title="Create your account"
      subtitle="Keep your coursework, tasks, and deadlines in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/login">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(event) => void submit(event)}>
        <label className="block text-sm font-medium text-slate-700">
          Full name
          <input autoComplete="name" className={inputClass} placeholder="Your name" {...register('name')} />
          {errors.name ? <span className="mt-1 block text-xs text-rose-600">{errors.name.message}</span> : null}
        </label>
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
            autoComplete="new-password"
            className={inputClass}
            placeholder="At least 8 characters"
            type="password"
            {...register('password')}
          />
          {errors.password ? <span className="mt-1 block text-xs text-rose-600">{errors.password.message}</span> : null}
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Confirm password
          <input
            autoComplete="new-password"
            className={inputClass}
            placeholder="Enter your password again"
            type="password"
            {...register('confirmPassword')}
          />
          {errors.confirmPassword ? (
            <span className="mt-1 block text-xs text-rose-600">{errors.confirmPassword.message}</span>
          ) : null}
        </label>
        <button
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
          {!isSubmitting ? <ArrowRight size={17} /> : null}
        </button>
      </form>
    </AuthFrame>
  )
}
