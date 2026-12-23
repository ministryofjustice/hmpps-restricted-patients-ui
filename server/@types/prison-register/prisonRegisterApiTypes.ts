export type AgencyType = 'PRISON' | 'HOSPITAL' | 'SECURE_HOSPITAL'

export interface Agency {
  agencyId: string
  description: string
  agencyType: AgencyType
  active: boolean
}
