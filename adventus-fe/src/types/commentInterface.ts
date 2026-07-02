export interface IComment {
  id: string
  ticketId: string
  author: string
  message: string
  createdAt: string
}

export interface ICreateComment {
  author: string
  message: string
}
