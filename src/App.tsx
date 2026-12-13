
import { useState, type FormEvent } from 'react'
import CastSection from './components/CastSection'
import ScenesSection from './components/ScenesSection'
import ShootDetailsSection from './components/ShootDetailsSection'
import type {
  CallSheetDraft,
  CastMember,
  FormErrors,
  Scene,
  ShootDetails,
} from './types/callSheet'

const emptyDraft: CallSheetDraft = {
  shoot: {
    date: '',
    location: '',
    generalCallTime: '',
  },
  scenes: [],
  cast: [],
}

const createId = () => crypto.randomUUID()

function App() {
  const [draft, setDraft] = useState<CallSheetDraft>(emptyDraft)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isReady, setIsReady] = useState(false)

  const markChanged = () => {
    if (isReady) setIsReady(false)
  }

  const updateShootDetails = (field: keyof ShootDetails, value: string) => {
    markChanged()
    setDraft((current) => ({
      ...current,
      shoot: { ...current.shoot, [field]: value },
    }))
  }

  const addScene = () => {
    markChanged()
    const scene: Scene = {
      id: createId(),
      number: '',
      description: '',
      time: '',
    }
    setDraft((current) => ({
      ...current,
      scenes: [...current.scenes, scene],
    }))
    setErrors((current) => {
      const nextErrors = { ...current }
      delete nextErrors.scenes
      return nextErrors
    })
  }

  const updateScene = (
    id: string,
    field: keyof Omit<Scene, 'id'>,
    value: string,
  ) => {
    markChanged()
    setDraft((current) => ({
      ...current,
      scenes: current.scenes.map((scene) =>
        scene.id === id ? { ...scene, [field]: value } : scene,
      ),
    }))
  }

  const removeScene = (id: string) => {
    markChanged()
    setDraft((current) => ({
      ...current,
      scenes: current.scenes.filter((scene) => scene.id !== id),
    }))
  }

  const addCastMember = () => {
    markChanged()
    const member: CastMember = {
      id: createId(),
      name: '',
      character: '',
      callTime: '',
    }
    setDraft((current) => ({
      ...current,
      cast: [...current.cast, member],
    }))
    setErrors((current) => {
      const nextErrors = { ...current }
      delete nextErrors.cast
      return nextErrors
    })
  }

  const updateCastMember = (
    id: string,
    field: keyof Omit<CastMember, 'id'>,
    value: string,
  ) => {
    markChanged()
    setDraft((current) => ({
      ...current,
      cast: current.cast.map((member) =>
        member.id === id ? { ...member, [field]: value } : member,
      ),
    }))
  }

  const removeCastMember = (id: string) => {
    markChanged()
    setDraft((current) => ({
      ...current,
      cast: current.cast.filter((member) => member.id !== id),
    }))
  }

  const validateDraft = () => {
    const nextErrors: FormErrors = {}

    if (!draft.shoot.date) nextErrors.date = 'Choose a shoot date.'
    if (!draft.shoot.generalCallTime) {
      nextErrors.generalCallTime = 'Choose a general call time.'
    }
    if (!draft.shoot.location.trim()) {
      nextErrors.location = 'Enter the shoot location.'
    }

    if (draft.scenes.length === 0) {
      nextErrors.scenes = 'Add at least one scene.'
    }
    draft.scenes.forEach((scene) => {
      if (!scene.number.trim()) {
        nextErrors[`scene-${scene.id}-number`] = 'Enter a scene number.'
      }
      if (!scene.description.trim()) {
        nextErrors[`scene-${scene.id}-description`] = 'Add a short description.'
      }
      if (!scene.time) {
        nextErrors[`scene-${scene.id}-time`] = 'Choose a scene time.'
      }
    })

    if (draft.cast.length === 0) {
      nextErrors.cast = 'Add at least one cast member.'
    }
    draft.cast.forEach((member) => {
      if (!member.name.trim()) {
        nextErrors[`cast-${member.id}-name`] = 'Enter the cast member’s name.'
      }
      if (!member.character.trim()) {
        nextErrors[`cast-${member.id}-character`] = 'Enter the character name.'
      }
      if (!member.callTime) {
        nextErrors[`cast-${member.id}-callTime`] = 'Choose a call time.'
      }
    })

    return nextErrors
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateDraft()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setIsReady(false)
      requestAnimationFrame(() => {
        const firstInvalid = document.querySelector<HTMLElement>(
          '[aria-invalid="true"], [data-invalid="true"]',
        )
        firstInvalid?.focus()
      })
      return
    }

    setIsReady(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#main-content"
            className="rounded-md text-base font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            ShootSheet
          </a>
          <p className="font-mono text-xs text-muted-foreground">
            CALL SHEET BUILDER
          </p>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="mb-8 max-w-2xl">
          <p className="mb-3 font-mono text-xs font-semibold tracking-widest text-muted-foreground">
            NEW CALL SHEET
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Plan the shoot day.
          </h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Add the day’s details, scenes, and cast calls. You can review the
            finished sheet before sharing it.
          </p>
        </div>

        {isReady && (
          <div
            className="mb-6 rounded-lg border border-border bg-secondary px-4 py-3"
            role="status"
          >
            <p className="text-sm font-semibold">All required details are complete.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your shoot information is ready for review.
            </p>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit} noValidate>
          <ShootDetailsSection
            details={draft.shoot}
            errors={errors}
            onChange={updateShootDetails}
          />
          <ScenesSection
            scenes={draft.scenes}
            errors={errors}
            onAdd={addScene}
            onChange={updateScene}
            onRemove={removeScene}
          />
          <CastSection
            cast={draft.cast}
            errors={errors}
            onAdd={addCastMember}
            onChange={updateCastMember}
            onRemove={removeCastMember}
          />

          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-sm font-semibold">Ready to check your details?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Required fields are marked with an asterisk.
              </p>
            </div>
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
            >
              Check details
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default App
