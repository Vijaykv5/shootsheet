import type { FormErrors, ShootDetails } from '../types/callSheet'

type ShootDetailsSectionProps = {
  details: ShootDetails
  errors: FormErrors
  onChange: (field: keyof ShootDetails, value: string) => void
}

const inputClass =
  'min-h-11 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

function ShootDetailsSection({
  details,
  errors,
  onChange,
}: ShootDetailsSectionProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
      aria-labelledby="shoot-details-heading"
    >
      <div className="mb-6 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground">
          01
        </span>
        <div>
          <h2
            id="shoot-details-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Shoot details
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set the information everyone needs at the top of the call sheet.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="shoot-date">
            Shoot date <span aria-hidden="true">*</span>
          </label>
          <input
            className={inputClass}
            id="shoot-date"
            type="date"
            value={details.date}
            onChange={(event) => onChange('date', event.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'shoot-date-error' : undefined}
          />
          {errors.date && (
            <p id="shoot-date-error" className="text-xs text-destructive">
              {errors.date}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="general-call-time">
            General call time <span aria-hidden="true">*</span>
          </label>
          <input
            className={`${inputClass} font-mono tabular-nums`}
            id="general-call-time"
            type="time"
            value={details.generalCallTime}
            onChange={(event) =>
              onChange('generalCallTime', event.target.value)
            }
            aria-invalid={Boolean(errors.generalCallTime)}
            aria-describedby={
              errors.generalCallTime ? 'general-call-time-error' : undefined
            }
          />
          {errors.generalCallTime && (
            <p
              id="general-call-time-error"
              className="text-xs text-destructive"
            >
              {errors.generalCallTime}
            </p>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-sm font-medium" htmlFor="shoot-location">
            Location <span aria-hidden="true">*</span>
          </label>
          <input
            className={inputClass}
            id="shoot-location"
            type="text"
            autoComplete="street-address"
            placeholder="Studio 4, Film City"
            value={details.location}
            onChange={(event) => onChange('location', event.target.value)}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? 'shoot-location-error' : undefined}
          />
          {errors.location && (
            <p id="shoot-location-error" className="text-xs text-destructive">
              {errors.location}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default ShootDetailsSection
