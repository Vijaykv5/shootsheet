import type { FormErrors, Scene } from '../types/callSheet'

type ScenesSectionProps = {
  scenes: Scene[]
  errors: FormErrors
  onAdd: () => void
  onChange: (id: string, field: keyof Omit<Scene, 'id'>, value: string) => void
  onRemove: (id: string) => void
}

const inputClass =
  'min-h-11 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground hover:border-foreground/30 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

function ScenesSection({
  scenes,
  errors,
  onAdd,
  onChange,
  onRemove,
}: ScenesSectionProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 sm:p-6"
      aria-labelledby="scenes-heading"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground">
            02
          </span>
          <div>
            <h2 id="scenes-heading" className="text-lg font-semibold tracking-tight">
              Scenes
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add each scene with its planned start time.
            </p>
          </div>
        </div>
        {scenes.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="min-h-10 shrink-0 rounded-lg border border-border bg-background px-3 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            + Add scene
          </button>
        )}
      </div>

      {scenes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 px-5 py-8 text-center">
          <p className="text-sm font-medium">No scenes added</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Start with the first scene planned for the day.
          </p>
          <button
            type="button"
            onClick={onAdd}
            aria-describedby={errors.scenes ? 'scenes-error' : undefined}
            data-invalid={errors.scenes ? 'true' : undefined}
            className="mt-4 min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Add first scene
          </button>
          {errors.scenes && (
            <p id="scenes-error" className="mt-2 text-xs text-destructive">
              {errors.scenes}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {scenes.map((scene, index) => (
            <fieldset
              key={scene.id}
              className="rounded-lg border border-border bg-background p-4"
            >
              <legend className="sr-only">Scene {index + 1}</legend>
              <div className="mb-4 flex items-center justify-between gap-4">
                <p className="px-1 text-sm font-semibold">Scene {index + 1}</p>
                <button
                  type="button"
                  onClick={() => onRemove(scene.id)}
                  className="min-h-10 rounded-lg px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2"
                  aria-label={`Remove scene ${index + 1}`}
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.8fr)_minmax(0,0.8fr)]">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`scene-${scene.id}-number`}>
                    Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={inputClass}
                    id={`scene-${scene.id}-number`}
                    type="text"
                    inputMode="numeric"
                    placeholder="12A"
                    value={scene.number}
                    onChange={(event) =>
                      onChange(scene.id, 'number', event.target.value)
                    }
                    aria-invalid={Boolean(errors[`scene-${scene.id}-number`])}
                    aria-describedby={
                      errors[`scene-${scene.id}-number`]
                        ? `scene-${scene.id}-number-error`
                        : undefined
                    }
                  />
                  {errors[`scene-${scene.id}-number`] && (
                    <p id={`scene-${scene.id}-number-error`} className="text-xs text-destructive">
                      {errors[`scene-${scene.id}-number`]}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`scene-${scene.id}-description`}>
                    Description <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={inputClass}
                    id={`scene-${scene.id}-description`}
                    type="text"
                    placeholder="Arrival at the station"
                    value={scene.description}
                    onChange={(event) =>
                      onChange(scene.id, 'description', event.target.value)
                    }
                    aria-invalid={Boolean(errors[`scene-${scene.id}-description`])}
                    aria-describedby={
                      errors[`scene-${scene.id}-description`]
                        ? `scene-${scene.id}-description-error`
                        : undefined
                    }
                  />
                  {errors[`scene-${scene.id}-description`] && (
                    <p id={`scene-${scene.id}-description-error`} className="text-xs text-destructive">
                      {errors[`scene-${scene.id}-description`]}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor={`scene-${scene.id}-time`}>
                    Time <span aria-hidden="true">*</span>
                  </label>
                  <input
                    className={`${inputClass} font-mono tabular-nums`}
                    id={`scene-${scene.id}-time`}
                    type="time"
                    value={scene.time}
                    onChange={(event) => onChange(scene.id, 'time', event.target.value)}
                    aria-invalid={Boolean(errors[`scene-${scene.id}-time`])}
                    aria-describedby={
                      errors[`scene-${scene.id}-time`]
                        ? `scene-${scene.id}-time-error`
                        : undefined
                    }
                  />
                  {errors[`scene-${scene.id}-time`] && (
                    <p id={`scene-${scene.id}-time-error`} className="text-xs text-destructive">
                      {errors[`scene-${scene.id}-time`]}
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

export default ScenesSection
