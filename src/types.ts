export interface Idea {
  id: string
  title: string
  author: string
  tag: string
  image: string
  color: string
  likes: number
}

export interface Quiz {
  question: string
  options: string[]
  correct: number
}

export interface Article {
  id: string
  title: string
  category: string
  excerpt: string
  body: string
  minutes: number
  color: string
  date: string
  quiz?: Quiz
}
