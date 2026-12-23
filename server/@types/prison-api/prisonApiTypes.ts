import { components } from './index'

export type Agency = Pick<components['schemas']['Agency'], 'agencyId' | 'description' | 'agencyType' | 'active'>
