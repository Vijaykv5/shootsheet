import type { CastMember, FormErrors } from '../types/callSheet'

type CastSectionProps = {
  cast: CastMember[]
  errors: FormErrors
  onAdd: () => void
  onChange: (
    id: string,
    field: keyof Omit<CastMember, 'id'>,
    value: string,
  ) => void
  onRemove: (id: string) => void
}

const inputClass =
  'min-h-11 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

function CastSection({
  cast,
  errors,
  onAdd,
  onChange,
  onRemove,
}: CastSectionProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
      aria-labelledby="cast-heading"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground">
            03
          </span>
          <div>
            <h2 id="cast-heading" className="text-lg font-semibold tracking-tight">
              Cast
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add each cast member, character, and individual call time.
            </p>
          </div>
        </div>
        {cast.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="min-h-10 shrink-0 rounded-lg border border-border bg-background px-3 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            + Add cast
          </button>
        )}
      </div>

      {cast.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 px-5 py-8 text-center">
          <p className="text-sm font-medium">No cast members added</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add the first person who needs a call time.
          </p>
          <button
            type="button"
            onClick={onAdd}
            aria-describedby={errors.cast ? 'cast-error' : undefined}
            data-invalid={errors.cast ? 'true' : undefined}
            className="mt-4 min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Add first cast member
          </button>
          {errors.cast && (
            <p id="cast-error" className="mt-2 text-xs text-destructive">
              {errors.cast}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {cast.map((member, index) => (
            <fieldset
              key={member.id}
              className="rounded-lg border border-border bg-background p-4"
            >
              <legend className="sr-only">Cast member {index + 1}</legend>
              <div className="mb-4 flex items-center justify-between gap-4">
                <p className="px-1 text-sm font-semibold">
                  Cast member {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => onRemove(member.id)}
                  className="min-h-10 rounded-lg px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2"
                  aria-label={`Remove cast member ${index + 1}`}
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`cast-${member.id}-name`}>
                    Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={inputClass}
                    id={`cast-${member.id}-name`}
                    type="text"
                    autoComplete="name"
                    spellCheck={false}
                    placeholder="Ananya Rao"
                    value={member.name}
                    onChange={(event) => onChange(member.id, 'name', event.target.value)}
                    aria-invalid={Boolean(errors[`cast-${member.id}-name`])}
                    aria-describedby={
                      errors[`cast-${member.id}-name`]
                        ? `cast-${member.id}-name-error`
                        : undefined
                    }
                  />
                  {errors[`cast-${member.id}-name`] && (
                    <p id={`cast-${member.id}-name-error`} className="text-xs text-destructive">
                      {errors[`cast-${member.id}-name`]}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`cast-${member.id}-character`}>
                    Character <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={inputClass}
                    id={`cast-${member.id}-character`}
                    type="text"
                    placeholder="Maya"
                    value={member.character}
                    onChange={(event) =>
                      onChange(member.id, 'character', event.target.value)
                    }
                    aria-invalid={Boolean(errors[`cast-${member.id}-character`])}
                    aria-describedby={
                      errors[`cast-${member.id}-character`]
                        ? `cast-${member.id}-character-error`
                        : undefined
                    }
                  />
                  {errors[`cast-${member.id}-character`] && (
                    <p id={`cast-${member.id}-character-error`} className="text-xs text-destructive">
                      {errors[`cast-${member.id}-character`]}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`cast-${member.id}-call-time`}>
                    Call time <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={`${inputClass} font-mono tabular-nums`}
                    id={`cast-${member.id}-call-time`}
                    type="time"
                    value={member.callTime}
                    onChange={(event) =>
                      onChange(member.id, 'callTime', event.target.value)
                    }
                    aria-invalid={Boolean(errors[`cast-${member.id}-callTime`])}
                    aria-describedby={
                      errors[`cast-${member.id}-callTime`]
                        ? `cast-${member.id}-call-time-error`
                        : undefined
                    }
                  />
                  {errors[`cast-${member.id}-callTime`] && (
                    <p id={`cast-${member.id}-call-time-error`} className="text-xs text-destructive">
                      {errors[`cast-${member.id}-callTime`]}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>
          ))}
        </div>
      )}
    </section>
  )
}

export default CastSection
