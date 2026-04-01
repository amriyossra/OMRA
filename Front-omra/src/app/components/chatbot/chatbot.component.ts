// src/app/components/chatbot/chatbot.component.ts

import { Component, ElementRef, ViewChild } from '@angular/core';
import { ChatService, ChatMessage } from '../../services/chat.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.scss'],
  standalone:false
})
export class ChatbotComponent {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  isOpen = false;
  messages: ChatMessage[] = [
    { 
      role: 'assistant', 
      content: 'Assalam Alaykoum ! 👋 Je suis votre assistant Omra. Comment puis-je vous aider ?' 
    }
  ];
  inputMessage = '';
  loading = false;

  constructor(private chatService: ChatService) {}

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  sendMessage(): void {
    const text = this.inputMessage.trim();
    if (!text || this.loading) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    this.messages.push(userMessage);
    this.inputMessage = '';
    this.loading = true;
    this.scrollToBottom();

    this.chatService.sendMessage(this.messages)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (response) => {
          const assistantMessage: ChatMessage = {
            role: 'assistant',
            content: response.choices[0].message.content
          };
          this.messages.push(assistantMessage);
          this.scrollToBottom();
        },
        error: (error) => {
          console.error('Erreur chat:', error);
          this.messages.push({
            role: 'assistant',
            content: '⚠️ Désolé, une erreur est survenue. Veuillez réessayer.'
          });
          this.scrollToBottom();
        }
      });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.scrollContainer.nativeElement.scrollTop = 
          this.scrollContainer.nativeElement.scrollHeight;
      } catch(err) { }
    }, 100);
  }
}