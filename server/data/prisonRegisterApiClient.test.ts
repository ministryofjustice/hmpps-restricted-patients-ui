import nock from 'nock'
import { AuthenticationClient } from '@ministryofjustice/hmpps-rest-client'

import config from '../config'
import PrisonRegisterApiClient from './prisonRegisterApiClient'

describe('prisonRegisterApiClient', () => {
  let fakePrisonRegisterApi: nock.Scope
  let client: PrisonRegisterApiClient
  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>

  const hospital = {
    agencyId: 'SHEFF',
    description: 'Sheffield Hospital',
    agencyType: 'SECURE_HOSPITAL',
    active: true,
  }

  beforeEach(() => {
    fakePrisonRegisterApi = nock(config.apis.prisonRegisterApi.url)
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>
    client = new PrisonRegisterApiClient(mockAuthenticationClient)
  })

  afterEach(() => {
    nock.cleanAll()
  })

  it('gets the agencies of a type', async () => {
    fakePrisonRegisterApi
      .get('/api/agencies/type/SECURE_HOSPITAL')
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, [hospital])

    expect(await client.getAgenciesByType('SECURE_HOSPITAL', 'user1')).toEqual([hospital])
    expect(mockAuthenticationClient.getToken).toHaveBeenCalledWith('user1')
  })

  it('gets one agency', async () => {
    fakePrisonRegisterApi
      .get('/api/agencies/SHEFF')
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, hospital)

    expect(await client.getAgency('SHEFF', 'user1')).toEqual(hospital)
    expect(mockAuthenticationClient.getToken).toHaveBeenCalledWith('user1')
  })

  it('encodes the agency ID, which comes from the page address', async () => {
    fakePrisonRegisterApi.get('/api/agencies/A%2FB%3Fc').reply(200, hospital)

    expect(await client.getAgency('A/B?c', 'user1')).toEqual(hospital)
  })

  it('passes on an error when the agency is not found', async () => {
    fakePrisonRegisterApi.get('/api/agencies/NOPE').reply(404)

    await expect(client.getAgency('NOPE', 'user1')).rejects.toMatchObject({ responseStatus: 404 })
  })
})
