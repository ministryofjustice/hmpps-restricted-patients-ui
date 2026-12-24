import PrisonerSearchClient from '../data/prisonerSearchClient'
import RestrictedPatientApiClient from '../data/restrictedPatientApiClient'
import { convertToTitleCase } from '../utils/utils'

import { RestrictedPatientDto } from '../@types/restricted-patients/restrictedPatientsApiTypes'
import { PrisonerDetails } from '../@types/prisoner-search/prisonerSearchTypes'
import { PrisonUser } from '../interfaces/hmppsUser'

export interface RestrictedPatientDetails {
  displayName: string
  friendlyName: string
  hospital?: string | null
  prisonerNumber: string
}

export default class RemoveRestrictedPatientService {
  constructor(
    private readonly prisonerSearchClient: PrisonerSearchClient,
    private readonly restrictedPatientApiClient: RestrictedPatientApiClient,
  ) {}

  async removeRestrictedPatient(prisonerNumber: string, user: PrisonUser): Promise<Record<string, unknown>> {
    return this.restrictedPatientApiClient.removePatient(prisonerNumber, user.token)
  }

  async getRestrictedPatient(prisonerNumber: string, user: PrisonUser): Promise<RestrictedPatientDetails> {
    const [patientDetails, prisonerDetails]: [RestrictedPatientDto, PrisonerDetails] = await Promise.all([
      this.restrictedPatientApiClient.getPatient(prisonerNumber, user.token),
      this.prisonerSearchClient.getPrisonerDetails(prisonerNumber, user.username),
    ])

    return {
      displayName: convertToTitleCase(`${prisonerDetails.lastName}, ${prisonerDetails.firstName}`),
      friendlyName: convertToTitleCase(`${prisonerDetails.firstName} ${prisonerDetails.lastName}`),
      hospital: patientDetails?.hospitalLocation?.description,
      prisonerNumber,
    }
  }
}
