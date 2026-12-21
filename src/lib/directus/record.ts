export interface DirectusItem {
  id: number
  status?: 'published' | 'draft' | 'archived'
}

export interface SortedDirectusItem extends DirectusItem {
  sort: number
}
