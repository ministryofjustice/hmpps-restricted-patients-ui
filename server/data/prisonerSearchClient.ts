import { ApiConfig, asSystem, asUser, RestClient } from '@ministryofjustice/hmpps-rest-client'
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import { NotFound } from 'http-errors'

import config from '../config'
import logger from '../../logger'
import {
  PrisonerDetails,
  PrisonerSearchResult,
  RestrictedPatientSearchResult,
  RestrictedPatientSearchResults,
} from '../@types/prisoner-search/prisonerSearchTypes'

export interface PrisonerSearchByPrisonerNumber {
  prisonerIdentifier: string
  prisonIds?: string[]
  includeAliases?: boolean
}

export interface PrisonerSearchByName {
  firstName: string
  lastName: string
  prisonIds?: string[]
  includeAliases?: boolean
}

export interface RestrictedPatientSearchByPrisonerNumber {
  prisonerIdentifier: string
}

export interface RestrictedPatientSearchByName {
  firstName: string
  lastName: string
}

export type RestrictedPatientSearchRequest = RestrictedPatientSearchByPrisonerNumber | RestrictedPatientSearchByName

// typed so that a field added to PrisonerDetails but not requested here fails to compile
const prisonerDetailsFields: Record<keyof PrisonerDetails, true> = {
  prisonerNumber: true,
  firstName: true,
  lastName: true,
  prisonId: true,
  cellLocation: true,
  locationDescription: true,
  category: true,
  alerts: true,
}

type PrisonerSearchRequest = PrisonerSearchByPrisonerNumber | PrisonerSearchByName

export default class PrisonerSearchClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Prisoner Search', config.apis.prisonerSearch as ApiConfig, logger, authenticationClient)
  }

  async search(searchRequest: PrisonerSearchRequest, username: string): Promise<PrisonerSearchResult[]> {
    return this.post<PrisonerSearchResult[]>(
      {
        path: `/prisoner-search/match-prisoners`,
        query: { responseFieldsClient: 'restricted-patients' },
        data: {
          includeAliases: false,
          ...searchRequest,
        },
      },
      asSystem(username),
    )
  }

  async getPrisonerDetails(prisonerNumber: string, username: string): Promise<PrisonerDetails> {
    const [prisoner] = await this.post<PrisonerDetails[]>(
      {
        path: `/prisoner-search/prisoner-numbers`,
        query: { responseFields: Object.keys(prisonerDetailsFields).join(',') },
        data: { prisonerNumbers: [prisonerNumber] },
      },
      asSystem(username),
    )

    if (!prisoner) throw new NotFound(`Prisoner ${prisonerNumber} not found`)
    return prisoner
  }

  async restrictedPatientSearch(
    searchRequest: RestrictedPatientSearchRequest,
    token: string,
  ): Promise<RestrictedPatientSearchResult[] | undefined> {
    return this.post<RestrictedPatientSearchResults>(
      {
        path: `/restricted-patient-search/match-restricted-patients`,
        query: { size: 3000, responseFieldsClient: 'restricted-patients' },
        data: { ...searchRequest },
      },
      asUser(token),
    ).then((results: RestrictedPatientSearchResults) => results?.content)
  }
}
