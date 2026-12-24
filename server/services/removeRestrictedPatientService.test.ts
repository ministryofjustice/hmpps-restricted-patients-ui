import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import RemoveRestrictedPatientService, { RestrictedPatientDetails } from './removeRestrictedPatientService'
import RestrictedPatientApiClient from '../data/restrictedPatientApiClient'
import PrisonerSearchClient from '../data/prisonerSearchClient'
import { RestrictedPatientDto } from '../@types/restricted-patients/restrictedPatientsApiTypes'

import { PrisonerDetails } from '../@types/prisoner-search/prisonerSearchTypes'
import { PrisonUser } from '../interfaces/hmppsUser'

jest.mock('../data/restrictedPatientApiClient')
jest.mock('../data/prisonerSearchClient')

const prisonerSearchClient = new PrisonerSearchClient({} as AuthenticationClient) as jest.Mocked<PrisonerSearchClient>
const restrictedPatientApiClient = new RestrictedPatientApiClient(
  {} as AuthenticationClient,
) as jest.Mocked<RestrictedPatientApiClient>

const user = {
  username: 'user1',
  token: 'token-1',
} as PrisonUser

describe('removeRestrictedPatientService', () => {
  let service: RemoveRestrictedPatientService

  beforeEach(() => {
    service = new RemoveRestrictedPatientService(prisonerSearchClient, restrictedPatientApiClient)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('removeRestrictedPatient', () => {
    it('calls the correct api with the correct token and returns the correct response', async () => {
      restrictedPatientApiClient.removePatient.mockResolvedValue({})

      const response = await service.removeRestrictedPatient('A1234AA', user)

      expect(restrictedPatientApiClient.removePatient).toHaveBeenCalledWith('A1234AA', user.token)
      expect(response).toStrictEqual({})
    })
  })

  describe('getRestrictedPatient', () => {
    it('makes the correct calls and returns the correctly formatted data', async () => {
      prisonerSearchClient.getPrisonerDetails.mockResolvedValue({
        lastName: 'SMITH',
        firstName: 'JOHN',
      } as PrisonerDetails)

      restrictedPatientApiClient.getPatient.mockResolvedValue({
        hospitalLocation: { description: 'Sheffield Hospital' },
      } as RestrictedPatientDto)

      const response = await service.getRestrictedPatient('A1234AA', user)

      expect(prisonerSearchClient.getPrisonerDetails).toHaveBeenCalledWith('A1234AA', user.username)
      expect(restrictedPatientApiClient.getPatient).toHaveBeenCalledWith('A1234AA', user.token)
      expect(response).toStrictEqual({
        displayName: 'Smith, John',
        friendlyName: 'John Smith',
        hospital: 'Sheffield Hospital',
        prisonerNumber: 'A1234AA',
      } as RestrictedPatientDetails)
    })
  })
})
