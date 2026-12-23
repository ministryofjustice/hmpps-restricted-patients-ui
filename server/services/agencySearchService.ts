import PrisonRegisterApiClient from '../data/prisonRegisterApiClient'
import { Agency } from '../@types/prison-register/prisonRegisterApiTypes'
import { PrisonUser } from '../interfaces/hmppsUser'

const byDescription = (a: Agency, b: Agency) => a.description.localeCompare(b.description)

export default class AgencySearchService {
  constructor(private readonly client: PrisonRegisterApiClient) {}

  async getHospitals(user: PrisonUser): Promise<Agency[]> {
    const [hospitals, secureHospitals] = await Promise.all([
      this.client.getAgenciesByType('HOSPITAL', user.username),
      this.client.getAgenciesByType('SECURE_HOSPITAL', user.username),
    ])

    return [...hospitals, ...secureHospitals].sort(byDescription)
  }

  async getPrisons(user: PrisonUser): Promise<Agency[]> {
    const prisons = await this.client.getAgenciesByType('PRISON', user.username)

    return prisons.sort(byDescription)
  }

  async getAgency(agencyId: string, user: PrisonUser): Promise<Agency> {
    return this.client.getAgency(agencyId, user.username)
  }
}
