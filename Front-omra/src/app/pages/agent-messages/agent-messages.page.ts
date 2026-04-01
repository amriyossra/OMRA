import { Component, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { MessageService, Conversation, Message } from '../../services/message.service';
import { NotificationsService } from '../../services/notifications';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-agent-messages',
  templateUrl: './agent-messages.page.html',
  styleUrls: ['./agent-messages.page.scss'],
  standalone: false
})
export class AgentMessagesPage implements OnInit {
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
  
  private refreshInterval: any;

  constructor(
    private messageService: MessageService,
    private notificationsService: NotificationsService,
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
      console.log('👤 Agent connecté ID:', this.currentUserId);
    }
  }

  loadConversations() {
    this.loadingConversations = true;
    this.messageService.getConversations().subscribe({
      next: (response: any) => {
        this.loadingConversations = false;
        console.log('📥 Conversations reçues agent:', response);
        
        if (response.success) {
          this.conversations = response.data || [];
          this.filterConversations();
          console.log('📋 Nombre de conversations agent:', this.conversations.length);
        }
      },
      error: (err) => {
        this.loadingConversations = false;
        console.error('❌ Erreur chargement conversations agent:', err);
        this.showToast('Erreur de chargement des conversations', 'danger');
      }
    });
  }

  filterConversations() {
    if (!this.searchTerm.trim()) {
      this.filteredConversations = [...this.conversations];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredConversations = this.conversations.filter(conv => 
        conv.user?.name?.toLowerCase().includes(term) ||
        conv.user?.email?.toLowerCase().includes(term)
      );
    }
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
        console.log('📥 Messages reçus agent:', response);
        
        if (response.success) {
          this.currentMessages = response.data || [];
          console.log('💬 Nombre de messages agent:', this.currentMessages.length);
          
          setTimeout(() => this.scrollToBottom(), 100);
          
          const convIndex = this.conversations.findIndex(c => c.other_user_id === userId);
          if (convIndex !== -1 && this.conversations[convIndex].unread_count > 0) {
            this.conversations[convIndex].unread_count = 0;
            this.filterConversations();
          }
        }
      },
      error: (err) => {
        this.loadingMessages = false;
        console.error('❌ Erreur chargement messages agent:', err);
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
          console.error('❌ Erreur rafraîchissement agent:', err);
        }
      });
    }
  }

  refreshChat() {
    if (this.selectedConversation) {
      this.loadMessages(this.selectedConversation.other_user_id);
      this.showToast('Conversation actualisée', 'success');
    }
  }

  async sendMessage(event?: any) {
    if (event && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
    }

    if (!this.newMessage || !this.newMessage.trim() || !this.selectedConversation) {
      console.log('⚠️ Message vide ou pas de conversation sélectionnée');
      return;
    }

    const message = this.newMessage.trim();
    const receiverId = this.selectedConversation.other_user_id;
    
    console.log('📤 Envoi message agent à l\'utilisateur ID:', receiverId);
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
      subject: 'Réponse de l\'agent'
    }).subscribe({
      next: (response: any) => {
        loading.dismiss();
        console.log('✅ Réponse envoi agent:', response);
        
        if (response.success && response.data) {
          this.currentMessages.push(response.data);
          this.scrollToBottom();
          
          const convIndex = this.conversations.findIndex(c => c.other_user_id === receiverId);
          if (convIndex !== -1) {
            this.conversations[convIndex].last_message = message;
            this.conversations[convIndex].last_message_date_formatted = 'À l\'instant';
            this.filterConversations();
          }
          
          this.showToast('✅ Message envoyé avec succès', 'success');
        } else {
          console.log('⚠️ Réponse non successful:', response);
          this.showToast('Erreur lors de l\'envoi', 'danger');
          this.newMessage = message;
        }
      },
      error: (err) => {
        loading.dismiss();
        console.error('❌ Erreur envoi message agent:', err);
        this.showToast('Erreur lors de l\'envoi du message', 'danger');
        this.newMessage = message;
      }
    });
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatMessagesRef && this.chatMessagesRef.nativeElement) {
        const element = this.chatMessagesRef.nativeElement;
        element.scrollTop = element.scrollHeight;
        console.log('📜 Scroll vers le bas agent');
      }
    }, 100);
  }

  autoResize(event: any) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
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
    const displayName = name && name.trim() ? name : 'Pèlerin';
    const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
    return `https://ui-avatars.com/api/?name=${initials}&background=2e7d32&color=fff&size=128&bold=true`;
  }

  async viewPilgrimProfile() {
    if (!this.selectedConversation) return;
    
    const alert = await this.alertCtrl.create({
      header: 'Profil du pèlerin',
      message: `
        <div style="text-align: center;">
          <strong>${this.selectedConversation.user?.name || 'Pèlerin'}</strong><br>
          Email: ${this.selectedConversation.user?.email || 'Non renseigné'}<br>
        </div>
      `,
      buttons: ['Fermer']
    });
    await alert.present();
  }

  async sendNotification() {
    if (!this.selectedConversation) return;
    
    const alert = await this.alertCtrl.create({
      header: 'Envoyer une notification',
      inputs: [
        {
          name: 'message',
          type: 'textarea',
          placeholder: 'Message de notification...',
          attributes: { rows: 3 }
        }
      ],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Envoyer',
          handler: async (data) => {
            if (data.message && data.message.trim()) {
              const loading = await this.loadingCtrl.create({ message: 'Envoi...' });
              await loading.present();
              
              this.notificationsService.sendNotification(
                this.selectedConversation!.other_user_id,
                'user',
                data.message
              ).subscribe({
                next: () => {
                  loading.dismiss();
                  this.showToast('Notification envoyée', 'success');
                },
                error: () => {
                  loading.dismiss();
                  this.showToast('Erreur d\'envoi', 'danger');
                }
              });
            }
            return true;
          }
        }
      ]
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