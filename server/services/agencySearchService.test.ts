import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import AgencySearchService from './agencySearchService'
import PrisonRegisterApiClient from '../data/prisonRegisterApiClient'

import { Agency, AgencyType } from '../@types/prison-register/prisonRegisterApiTypes'
import { PrisonUser } from '../interfaces/hmppsUser'

jest.mock('../data/prisonRegisterApiClient')

const prisonRegisterApiClient = new PrisonRegisterApiClient(
  {} as AuthenticationClient,
) as jest.Mocked<PrisonRegisterApiClient>

const user = {
  username: 'user1',
  token: 'token-1',
} as PrisonUser

describe('agencySearchService', () => {
  let service: AgencySearchService

  beforeEach(() => {
    service = new AgencySearchService(prisonRegisterApiClient)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getHospitals', () => {
    beforeEach(() => {
      // unsorted when the two lists are joined, so the test shows that they are sorted by name
      const agencies: Partial<Record<AgencyType, Agency[]>> = {
        HOSPITAL: [
          { agencyId: 'SHEFF', description: 'Sheffield Hospital', agencyType: 'HOSPITAL', active: true } as Agency,
        ],
        SECURE_HOSPITAL: [
          {
            agencyId: 'ROTH',
            description: 'Rotherham Hospital',
            agencyType: 'SECURE_HOSPITAL',
            active: true,
          } as Agency,
        ],
      }
      prisonRegisterApiClient.getAgenciesByType.mockImplementation(async type => agencies[type] ?? [])
    })

    it('makes the correct calls and returns the hospitals', async () => {
      const results = await service.getHospitals(user)

      expect(prisonRegisterApiClient.getAgenciesByType).toHaveBeenCalledWith('HOSPITAL', 'user1')
      expect(prisonRegisterApiClient.getAgenciesByType).toHaveBeenCalledWith('SECURE_HOSPITAL', 'user1')
      expect(results).toStrictEqual([
        {
          active: true,
          agencyId: 'ROTH',
          agencyType: 'SECURE_HOSPITAL',
          description: 'Rotherham Hospital',
        },
        {
          active: true,
          agencyId: 'SHEFF',
          agencyType: 'HOSPITAL',
          description: 'Sheffield Hospital',
        },
      ])
    })
  })

  describe('getPrisons', () => {
    beforeEach(() => {
      prisonRegisterApiClient.getAgenciesByType.mockResolvedValue([
        {
          agencyId: 'MDI',
          description: 'Moorland',
          agencyType: 'PRISON',
          active: true,
        } as Agency,
        {
          agencyId: 'DNI',
          description: 'Doncaster',
          agencyType: 'PRISON',
          active: true,
        } as Agency,
      ])
    })

    it('makes the correct calls and returns the prisons', async () => {
      const results = await service.getPrisons(user)

      expect(prisonRegisterApiClient.getAgenciesByType).toHaveBeenCalledWith('PRISON', 'user1')
      expect(results).toStrictEqual([
        {
          active: true,
          agencyId: 'DNI',
          agencyType: 'PRISON',
          description: 'Doncaster',
        },
        {
          active: true,
          agencyId: 'MDI',
          agencyType: 'PRISON',
          description: 'Moorland',
        },
      ])
    })
  })

  describe('getAgency', () => {
    beforeEach(() => {
      prisonRegisterApiClient.getAgency.mockResolvedValue({
        agencyId: 'SHEFF',
        description: 'Sheffield Hospital',
        agencyType: 'HOSPITAL',
        active: true,
      } as Agency)
    })

    it('makes the correct calls and returns the hospital details', async () => {
      const results = await service.getAgency('SHEFF', user)

      expect(prisonRegisterApiClient.getAgency).toHaveBeenCalledWith('SHEFF', 'user1')
      expect(results).toStrictEqual({
        active: true,
        agencyId: 'SHEFF',
        agencyType: 'HOSPITAL',
        description: 'Sheffield Hospital',
      })
    })
  })
})
