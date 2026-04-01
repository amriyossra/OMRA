import { Component, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { MessageService, Conversation, Message } from '../../services/message.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-pelerin-messages',
  templateUrl: './pelerin-messages.page.html',
  styleUrls: ['./pelerin-messages.page.scss'],
  standalone: false
})
export class PelerinMessagesPage implements OnInit {
  @ViewChild('chatMessages') chatMessagesRef!: ElementRef;

  conversations: Conversation[] = [];
  filteredConversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  currentMessages: Message[] = [];
  
  loadingConversations: boolean = false;
  loadingMessages: boolean = false;
  newMessage: string = '';
  searchTerm: string = '';
  currentUserId: number = 0;
  isMobile: boolean = false;
  activeFilter: string = 'all';
  unreadCount: number = 0;
  
  private refreshInterval: any;

  constructor(
    private messageService: MessageService,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkMobile();
    this.loadUserData();
    this.loadConversations();
    
    this.refreshInterval = setInterval(() => {
      if (this.selectedConversation) {
        this.refreshCurrentConversation();
      }
      this.loadConversations();
    }, 10000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  @HostListener('window:resize')
  checkMobile() {
    this.isMobile = window.innerWidth <= 768;
  }

 loadUserData() {
  const user = this.authService.getCurrentUser();
  if (user && user.id) {
    this.currentUserId = user.id;
    console.log('👤 Pèlerin connecté ID:', this.currentUserId);
    console.log('👤 Type d\'utilisateur:', user.role);
  } else {
    console.warn('⚠️ Aucun utilisateur connecté');
  }
}

  loadConversations() {
    this.loadingConversations = true;
    this.messageService.getConversations().subscribe({
      next: (response: any) => {
        this.loadingConversations = false;
        if (response.success) {
          this.conversations = response.data || [];
          this.unreadCount = this.conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0);
          this.filterConversations();
          console.log('📋 Conversations pèlerin:', this.conversations.length);
        }
      },
      error: (err) => {
        this.loadingConversations = false;
        console.error('Erreur chargement conversations:', err);
        this.showToast('Erreur de chargement', 'danger');
      }
    });
  }

  filterConversations() {
    let filtered = [...this.conversations];
    
    if (this.activeFilter === 'unread') {
      filtered = filtered.filter(conv => conv.unread_count > 0);
    }
    
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(conv => 
        conv.user?.name?.toLowerCase().includes(term) ||
        conv.user?.email?.toLowerCase().includes(term)
      );
    }
    
    this.filteredConversations = filtered;
  }

  selectConversation(conv: Conversation) {
    console.log('💬 Sélection conversation avec:', conv.user?.name);
    this.selectedConversation = conv;
    this.loadMessages(conv.other_user_id);
  }

  closeChat() {
    this.selectedConversation = null;
  }

  loadMessages(userId: number) {
    this.loadingMessages = true;
    this.messageService.getConversation(userId).subscribe({
      next: (response: any) => {
        this.loadingMessages = false;
        if (response.success) {
          this.currentMessages = response.data || [];
          console.log('💬 Messages reçus pèlerin:', this.currentMessages.length);
          
          setTimeout(() => this.scrollToBottom(), 100);
          
          const convIndex = this.conversations.findIndex(c => c.other_user_id === userId);
          if (convIndex !== -1 && this.conversations[convIndex].unread_count > 0) {
            this.conversations[convIndex].unread_count = 0;
            this.unreadCount = this.conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);
            this.filterConversations();
          }
        }
      },
      error: (err) => {
        this.loadingMessages = false;
        console.error('Erreur chargement messages:', err);
        this.showToast('Erreur de chargement des messages', 'danger');
      }
    });
  }

  refreshCurrentConversation() {
    if (this.selectedConversation) {
      this.messageService.getConversation(this.selectedConversation.other_user_id).subscribe({
        next: (response: any) => {
          if (response.success) {
            const newMessages = response.data || [];
            const lastMessage = newMessages[newMessages.length - 1];
            const currentLastMessage = this.currentMessages[this.currentMessages.length - 1];
            
            if (lastMessage && (!currentLastMessage || lastMessage.id !== currentLastMessage.id)) {
              this.currentMessages = newMessages;
              this.scrollToBottom();
              this.showToast('📩 Nouveau message reçu', 'success');
            }
          }
        },
        error: (err) => {
          console.error('Erreur rafraîchissement:', err);
        }
      });
    }
  }

  async sendMessage(event?: any) {
    if (event && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
    }

    if (!this.newMessage || !this.newMessage.trim() || !this.selectedConversation) return;

    const message = this.newMessage.trim();
    const receiverId = this.selectedConversation.other_user_id;
    
    console.log('📤 Envoi message pèlerin à l\'utilisateur ID:', receiverId);
    console.log('📝 Contenu:', message);
    
    this.newMessage = '';

    const loading = await this.loadingCtrl.create({
      message: 'Envoi en cours...',
      duration: 1000
    });
    await loading.present();

    this.messageService.sendMessage({
      receiver_id: receiverId,
      message: message,
      subject: 'Message du pèlerin'
    }).subscribe({
      next: (response: any) => {
        loading.dismiss();
        if (response.success && response.data) {
          this.currentMessages.push(response.data);
          this.scrollToBottom();
          
          const convIndex = this.conversations.findIndex(c => c.other_user_id === receiverId);
          if (convIndex !== -1) {
            this.conversations[convIndex].last_message = message;
            this.conversations[convIndex].last_message_date_formatted = 'À l\'instant';
            this.filterConversations();
          }
          
          this.showToast('✅ Message envoyé', 'success');
        } else {
          this.showToast('Erreur lors de l\'envoi', 'danger');
          this.newMessage = message;
        }
      },
      error: (err) => {
        loading.dismiss();
        console.error('Erreur envoi message:', err);
        this.showToast('Erreur lors de l\'envoi', 'danger');
        this.newMessage = message;
      }
    });
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatMessagesRef && this.chatMessagesRef.nativeElement) {
        this.chatMessagesRef.nativeElement.scrollTop = this.chatMessagesRef.nativeElement.scrollHeight;
      }
    }, 100);
  }

  autoResize(event: any) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
  }

  formatMessageDate(date: string): string {
    const messageDate = new Date(date);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - messageDate.getTime()) / 60000);

    if (diffMinutes < 1) return 'À l\'instant';
    if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
    if (diffMinutes < 1440) return `Il y a ${Math.floor(diffMinutes / 60)}h`;
    
    return messageDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getAvatarUrl(name: string = ''): string {
    const displayName = name && name.trim() ? name : 'Agent';
    const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A';
    return `https://ui-avatars.com/api/?name=${initials}&background=2e7d32&color=fff&size=128&bold=true`;
  }

  async viewAgentProfile() {
    if (!this.selectedConversation) return;
    
    const alert = await this.alertCtrl.create({
      header: 'Profil de l\'agent',
      message: `
        <div style="text-align: center;">
          <strong>${this.selectedConversation.user?.name || 'Agent'}</strong><br>
          Email: ${this.selectedConversation.user?.email || 'Non renseigné'}<br>
        </div>
      `,
      buttons: ['Fermer']
    });
    await alert.present();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 2000,
      color: color,
      position: 'bottom'
    });
    await toast.present();
  }
}