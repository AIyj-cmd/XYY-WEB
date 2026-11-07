import { api } from './api'

export function defineModule<T>(definition: T) { return definition }
export function useApi() { return api }
