export type ShootDetails = {
  date: string
  location: string
  generalCallTime: string
}

export type Scene = {
  id: string
  number: string
  description: string
  time: string
}

export type CastMember = {
  id: string
  name: string
  character: string
  callTime: string
}

export type CallSheetDraft = {
  shoot: ShootDetails
  scenes: Scene[]
  cast: CastMember[]
}

export type FormErrors = Record<string, string>
