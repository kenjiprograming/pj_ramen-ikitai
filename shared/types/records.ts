export interface Ramen {
  id: number
  name: string
  address: string
  type: string
  taste: string
  url: string
  image: string | null
  time_open: string
  time_close: string
  time_open_2: string | null
  time_close_2: string | null
  day_close: string[]
  date_open: string | null
  hours_note: string | null
  verified_at: string | null
}

export interface Article {
  id: number
  title: string
  content: string
  published: boolean
  updated_at: string
}

export type ArticleSummary = Pick<Article, 'id' | 'title' | 'updated_at'> & { excerpt: string }

export interface Shop {
  id: number
  name: string
  address: string
  url: string | null
  latlon: string
  parking: string | null
  image: string | null
}
