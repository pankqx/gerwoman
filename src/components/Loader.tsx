/** Bauhaus loader: circle, square and triangle take turns. Static when reduced motion is on (via CSS). */
export function Loader({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[40vh] flex-col items-center justify-center gap-5">
      <div className="flex items-end gap-2.5" aria-hidden="true">
        <span className="k-bounce block h-5 w-5 rounded-full bg-red" />
        <span className="k-bounce block h-5 w-5 bg-yellow [animation-delay:0.15s]" />
        <span className="k-bounce block h-0 w-0 border-x-[11px] border-b-[19px] border-x-transparent border-b-blue [animation-delay:0.3s]" />
      </div>
      <p className="eyebrow">{label}</p>
    </div>
  )
}
