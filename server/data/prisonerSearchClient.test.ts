import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'

import 'reflect-metadata'
import nock from 'nock'
import config from '../config'
import PrisonerSearchClient from './prisonerSearchClient'

describe('prisonerSearchClient', () => {
  let fakePrisonerSearchApi: nock.Scope
  let client: PrisonerSearchClient
  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>
  const token = 'token-1'

  beforeEach(() => {
    fakePrisonerSearchApi = nock(config.apis.prisonerSearch.url)
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>
    client = new PrisonerSearchClient(mockAuthenticationClient)
  })

  afterEach(() => {
    nock.cleanAll()
  })

  it('search by prisoner identifier', async () => {
    const results: unknown[] = []
    fakePrisonerSearchApi
      .post(
        `/prisoner-search/match-prisoners?responseFieldsClient=restricted-patients`,
        '{"includeAliases":false,"prisonerIdentifier":"A1234AA","prisonIds":["PR1","PR2"]}',
      )
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, results)

    const output = await client.search({ prisonerIdentifier: 'A1234AA', prisonIds: ['PR1', 'PR2'] }, 'user1')

    expect(output).toEqual(results)
    expect(nock.isDone()).toBe(true)
  })

  it('search by prisoner name', async () => {
    const results: unknown[] = []
    fakePrisonerSearchApi
      .post(
        `/prisoner-search/match-prisoners?responseFieldsClient=restricted-patients`,
        '{"includeAliases":false,"firstName":"John","lastName":"Smith","prisonIds":["PR1","PR2"]}',
      )
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, results)

    const output = await client.search({ firstName: 'John', lastName: 'Smith', prisonIds: ['PR1', 'PR2'] }, 'user1')

    expect(output).toEqual(results)
    expect(nock.isDone()).toBe(true)
  })

  it('search including aliases', async () => {
    const results: unknown[] = []
    fakePrisonerSearchApi
      .post(
        `/prisoner-search/match-prisoners?responseFieldsClient=restricted-patients`,
        '{"includeAliases":true,"prisonerIdentifier":"A1234AA"}',
      )
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, results)

    const output = await client.search({ includeAliases: true, prisonerIdentifier: 'A1234AA' }, 'user1')

    expect(output).toEqual(results)
    expect(nock.isDone()).toBe(true)
  })

  describe('getPrisonerDetails', () => {
    const path =
      '/prisoner-search/prisoner-numbers?responseFields=prisonerNumber%2CfirstName%2ClastName%2CprisonId%2CcellLocation%2ClocationDescription%2Ccategory%2Calerts'

    it('returns the prisoner', async () => {
      const prisoner = { prisonerNumber: 'A1234AA', firstName: 'JOHN', lastName: 'SMITH', prisonId: 'MDI' }
      fakePrisonerSearchApi
        .post(path, { prisonerNumbers: ['A1234AA'] })
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, [prisoner])

      expect(await client.getPrisonerDetails('A1234AA', 'user1')).toEqual(prisoner)
      expect(mockAuthenticationClient.getToken).toHaveBeenCalledWith('user1')
    })

    it('throws not found when there is no such prisoner', async () => {
      fakePrisonerSearchApi.post(path, { prisonerNumbers: ['A1234AA'] }).reply(200, [])

      await expect(client.getPrisonerDetails('A1234AA', 'user1')).rejects.toMatchObject({ status: 404 })
    })
  })

  it('parses response correctly', async () => {
    const response = [
      {
        prisonerNumber: 'A1234AA',
        firstName: 'John',
        lastName: 'Smith',
        cellLocation: 'LEI-1-2',
        category: 'B',
        sentenceExpiryDate: '2020-09-20',
      },
    ]

    fakePrisonerSearchApi
      .post(
        `/prisoner-search/match-prisoners?responseFieldsClient=restricted-patients`,
        '{"includeAliases":false,"prisonerIdentifier":"A1234AA"}',
      )
      .matchHeader('authorization', 'Bearer test-system-token')
      .reply(200, response)

    const output = await client.search({ prisonerIdentifier: 'A1234AA' }, 'user1')

    expect(output).toEqual([
      {
        prisonerNumber: 'A1234AA',
        firstName: 'John',
        lastName: 'Smith',
        cellLocation: 'LEI-1-2',
        category: 'B',
        sentenceExpiryDate: '2020-09-20',
      },
    ])
    expect(nock.isDone()).toBe(true)
  })

  it('search for restricted patients by prisoner identifier', async () => {
    const response = { content: [] }
    const results: unknown[] = []
    fakePrisonerSearchApi
      .post(
        `/restricted-patient-search/match-restricted-patients?size=3000&responseFieldsClient=restricted-patients`,
        '{"prisonerIdentifier":"A1234AA"}',
      )
      .matchHeader('authorization', `Bearer ${token}`)
      .reply(200, response)

    const output = await client.restrictedPatientSearch({ prisonerIdentifier: 'A1234AA' }, token)

    expect(output).toEqual(results)
    expect(nock.isDone()).toBe(true)
  })

  it('search for restricted patients by prisoner name', async () => {
    const response = { content: [] }
    const results: unknown[] = []
    fakePrisonerSearchApi
      .post(
        `/restricted-patient-search/match-restricted-patients?size=3000&responseFieldsClient=restricted-patients`,
        '{"firstName":"John","lastName":"Smith"}',
      )
      .matchHeader('authorization', `Bearer ${token}`)
      .reply(200, response)

    const output = await client.restrictedPatientSearch({ firstName: 'John', lastName: 'Smith' }, token)

    expect(output).toEqual(results)
    expect(nock.isDone()).toBe(true)
  })

  it('search for restricted patients parses response correctly', async () => {
    const response = {
      content: [
        {
          prisonerNumber: 'A1234AA',
          firstName: 'John',
          lastName: 'Smith',
          cellLocation: 'LEI-1-2',
          category: 'B',
          sentenceExpiryDate: '2020-09-20',
          alerts: [
            {
              alertType: 'T',
              alertCode: 'TAP',
            },
          ],
          locationDescription: 'Outside - released from Moorland (HMP & YOI)',
          restrictedPatient: true,
          supportingPrisonId: 'MDI',
          dischargedHospitalDescription: 'Hazelwood House',
        },
      ],
    }

    fakePrisonerSearchApi
      .post(
        `/restricted-patient-search/match-restricted-patients?size=3000&responseFieldsClient=restricted-patients`,
        '{"prisonerIdentifier":"A1234AA"}',
      )
      .matchHeader('authorization', `Bearer ${token}`)
      .matchHeader('authorization', `Bearer ${token}`)
      .reply(200, response)

    const output = await client.restrictedPatientSearch({ prisonerIdentifier: 'A1234AA' }, token)

    expect(output).toEqual([
      {
        prisonerNumber: 'A1234AA',
        firstName: 'John',
        lastName: 'Smith',
        cellLocation: 'LEI-1-2',
        category: 'B',
        sentenceExpiryDate: '2020-09-20',
        locationDescription: 'Outside - released from Moorland (HMP & YOI)',
        restrictedPatient: true,
        alerts: [
          {
            alertType: 'T',
            alertCode: 'TAP',
          },
        ],
        supportingPrisonId: 'MDI',
        dischargedHospitalDescription: 'Hazelwood House',
      },
    ])
    expect(nock.isDone()).toBe(true)
  })
})
