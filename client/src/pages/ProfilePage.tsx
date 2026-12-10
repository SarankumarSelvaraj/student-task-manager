import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, Save, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../services/api'
import { changePassword, updateProfile } from '../services/authService'
import { initials } from '../utils/format'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Enter a valid email address.'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'Use at least 8 characters.').max(72),
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

type ProfileValues = z.infer<typeof profileSchema>
type PasswordValues = z.infer<typeof passwordSchema>

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const {
    register: registerProfileField,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: isSavingProfile },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema) })
  const {
    register: registerPasswordField,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isChangingPassword },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) })

  useEffect(() => {
    if (user) resetProfile({ name: user.name, email: user.email })
  }, [resetProfile, user])

  const saveProfile = handleProfileSubmit(async (values) => {
    try {
      updateUser(await updateProfile(values))
      toast.success('Profile updated.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update your profile.'))
    }
  })

  const savePassword = handlePasswordSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await changePassword({ currentPassword, newPassword })
      resetPassword()
      toast.success('Password changed successfully.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not change your password.'))
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-700">Account settings</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Manage your personal information and sign-in security.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-5">
          <div className="flex size-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
            {user ? initials(user.name) : <UserRound size={23} />}
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">{user?.name}</h2>
            <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <form className="max-w-2xl space-y-4" onSubmit={(event) => void saveProfile(event)}>
          <h3 className="font-semibold text-slate-900">Personal details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <input autoComplete="name" className={inputClass} {...registerProfileField('name')} />
              {profileErrors.name ? (
                <span className="mt-1 block text-xs text-rose-600">{profileErrors.name.message}</span>
              ) : null}
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Email address
              <input autoComplete="email" className={inputClass} type="email" {...registerProfileField('email')} />
              {profileErrors.email ? (
                <span className="mt-1 block text-xs text-rose-600">{profileErrors.email.message}</span>
              ) : null}
            </label>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            disabled={isSavingProfile}
            type="submit"
          >
            <Save size={16} /> {isSavingProfile ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <KeyRound size={19} />
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">Change password</h2>
            <p className="mt-0.5 text-xs text-slate-500">Choose a strong password you don’t use elsewhere.</p>
          </div>
        </div>
        <form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={(event) => void savePassword(event)}>
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Current password
            <input autoComplete="current-password" className={inputClass} type="password" {...registerPasswordField('currentPassword')} />
            {passwordErrors.currentPassword ? (
              <span className="mt-1 block text-xs text-rose-600">{passwordErrors.currentPassword.message}</span>
            ) : null}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input autoComplete="new-password" className={inputClass} type="password" {...registerPasswordField('newPassword')} />
            {passwordErrors.newPassword ? (
              <span className="mt-1 block text-xs text-rose-600">{passwordErrors.newPassword.message}</span>
            ) : null}
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm new password
            <input autoComplete="new-password" className={inputClass} type="password" {...registerPasswordField('confirmPassword')} />
            {passwordErrors.confirmPassword ? (
              <span className="mt-1 block text-xs text-rose-600">{passwordErrors.confirmPassword.message}</span>
            ) : null}
          </label>
          <div className="sm:col-span-2">
            <button
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              disabled={isChangingPassword}
              type="submit"
            >
              {isChangingPassword ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
