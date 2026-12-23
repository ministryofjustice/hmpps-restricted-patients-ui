import { stubFor } from './wiremock'

const stubPing = (httpStatus = 200) =>
  stubFor({
    request: {
      method: 'GET',
      urlPattern: '/prisonRegisterApi/health/ping',
    },
    response: {
      status: httpStatus,
      headers: { 'Content-Type': 'application/json;charset=UTF-8' },
      jsonBody: { status: httpStatus === 200 ? 'UP' : 'DOWN' },
    },
  })

const stubGetAgenciesByType = ({ type, response = [] }: { type: string; response: Array<object> }) =>
  stubFor({
    request: {
      method: 'GET',
      url: `/prisonRegisterApi/api/agencies/type/${type}`,
    },
    response: {
      status: 200,
      headers: { 'Content-Type': 'application/json;charset=UTF-8' },
      jsonBody: response,
    },
  })

const stubGetAgency = ({ id, response = {} }: { id: string; response: object }) =>
  stubFor({
    request: {
      method: 'GET',
      url: `/prisonRegisterApi/api/agencies/${id}`,
    },
    response: {
      status: 200,
      headers: { 'Content-Type': 'application/json;charset=UTF-8' },
      jsonBody: response,
    },
  })

export default {
  stubPing,
  stubGetAgenciesByType,
  stubGetAgency,
}
