export class Message {
  role?: string;
  content?: string;
}

export class ChatRequest {
  messages?: Message[];
}
