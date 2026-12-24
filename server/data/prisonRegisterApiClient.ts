import { ApiConfig, asSystem, AuthenticationClient, RestClient } from '@ministryofjustice/hmpps-rest-client'

import config from '../config'
import logger from '../../logger'
import { Agency, AgencyType } from '../@types/prison-register/prisonRegisterApiTypes'

export default class PrisonRegisterApiClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Prison Register API', config.apis.prisonRegisterApi as ApiConfig, logger, authenticationClient)
  }

  // Only active agencies are returned
  getAgenciesByType(type: AgencyType, username: string): Promise<Agency[]> {
    return this.get<Agency[]>({ path: `/api/agencies/type/${type}` }, asSystem(username))
  }

  // Returns the agency whether or not it is still active
  getAgency(agencyId: string, username: string): Promise<Agency> {
    return this.get<Agency>({ path: `/api/agencies/${encodeURIComponent(agencyId)}` }, asSystem(username))
  }
}
