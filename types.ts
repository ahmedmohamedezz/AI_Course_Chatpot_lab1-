
export enum MessageSender {
  USER = 'user',
  BOT = 'bot',
}

export interface Message {
  id: string;
  sender: MessageSender;
  text?: string;
  imageUrl?: string;
  isLoading?: boolean;
}
