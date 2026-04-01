// src/app/services/message-display.service.ts
import { Injectable } from '@angular/core';

export interface MessageDisplayConfig {
  myMessageColor: string;
  otherMessageColor: string;
  myMessageBg: string;
  otherMessageBg: string;
  myMessageAlign: 'right' | 'left';
  otherMessageAlign: 'right' | 'left';
  myLabel: string;
  otherLabel: string;
  myIcon: string;
  otherIcon: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageDisplayService {
  
  getMessageConfig(userRole: string): MessageDisplayConfig {
    // Configuration pour le pèlerin
    if (userRole === 'pelerin') {
      return {
        myMessageColor: '#ffffff',
        otherMessageColor: '#333333',
        myMessageBg: '#2e7d32', // Vert pour le pèlerin
        otherMessageBg: '#ffd966', // Jaune pour l'agent
        myMessageAlign: 'right',
        otherMessageAlign: 'left',
        myLabel: 'Moi',
        otherLabel: 'Agent',
        myIcon: 'person-circle-outline',
        otherIcon: 'business-outline'
      };
    }
    
    // Configuration pour l'agent
    if (userRole === 'agent') {
      return {
        myMessageColor: '#333333',
        otherMessageColor: '#ffffff',
        myMessageBg: '#ffd966', // Jaune pour l'agent
        otherMessageBg: '#2e7d32', // Vert pour le pèlerin
        myMessageAlign: 'right',
        otherMessageAlign: 'left',
        myLabel: 'Moi (Agent)',
        otherLabel: 'Pèlerin',
        myIcon: 'person-circle-outline',
        otherIcon: 'person-outline'
      };
    }
    
    // Configuration par défaut
    return {
      myMessageColor: '#ffffff',
      otherMessageColor: '#333333',
      myMessageBg: '#2e7d32',
      otherMessageBg: '#ffd966',
      myMessageAlign: 'right',
      otherMessageAlign: 'left',
      myLabel: 'Moi',
      otherLabel: 'Support',
      myIcon: 'person-circle-outline',
      otherIcon: 'chatbubble-outline'
    };
  }
  
  getMessageClass(msg: any, currentUserId: number, userRole: string): string {
    const isMyMessage = msg.sender_id === currentUserId;
    
    if (isMyMessage) {
      return 'message-sent';
    } else {
      return 'message-received';
    }
  }
}