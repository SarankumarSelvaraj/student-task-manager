import { LoaderCircle } from 'lucide-react'

export function LoadingState({ label = 'Loading your workspace…' }: { label?: string }) {
  return (
    <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-slate-500">
      <LoaderCircle aria-hidden="true" className="animate-spin text-indigo-600" size={20} />
      {label}
    </div>
  )
}
