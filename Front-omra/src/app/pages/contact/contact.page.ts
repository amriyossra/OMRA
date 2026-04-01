import { Component, HostListener, ViewChild, ElementRef } from '@angular/core';
import { ToastController, LoadingController } from '@ionic/angular';
import { MessageService, Conversation, Message } from '../../services/message.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
  standalone: false
})
export class ContactPage {
  @ViewChild('chatMessages') chatMessagesRef!: ElementRef;

  contactInfo = [
    {
      icon: 'call-outline',
      title: 'Téléphone',
      value: '+216 27 835 936',
      desc: 'Lun-Sam, 9h-18h'
    },
    {
      icon: 'mail-outline',
      title: 'Email',
      value: 'contact@hajjomra.tn',
      desc: 'Réponse sous 24h'
    },
    {
      icon: 'location-outline',
      title: 'Adresse',
      value: 'Tunis, Tunisie',
      desc: 'Siège social'
    }
  ];

  form = {
    prenom: '',
    nom: '',
    email: '',
    sujet: '',
    message: ''
  };

  isSubmitting: boolean = false;
  showBackToTop: boolean = false;
  
  // Onglets
  activeTab: string = 'form';
  
  // Messagerie
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  currentMessages: Message[] = [];
  newMessage: string = '';
  loadingMessages: boolean = false;
  currentUserId: number = 0;
  unreadCount: number = 0;
  
  // ID de l'agent par défaut
  defaultAgentId: number = 1;

  constructor(
    private toastController: ToastController,
    private loadingController: LoadingController,
    private messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.prefillUserData();
    this.loadUserData();
    this.loadConversations();
  }

  loadUserData() {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.currentUserId = user.id;
      console.log('👤 ID du pèlerin connecté:', this.currentUserId);
    }
  }

  loadConversations() {
    this.loadingMessages = true;
    this.messageService.getConversations().subscribe({
      next: (response: any) => {
        this.loadingMessages = false;
        if (response.success) {
          this.conversations = response.data || [];
          // Calculer le nombre total de messages non lus
          this.unreadCount = this.conversations.reduce((sum, conv) => sum + (conv.unread_count || 0), 0);
          console.log('📋 Conversations chargées:', this.conversations.length);
        }
      },
      error: (err) => {
        this.loadingMessages = false;
        console.error('Erreur chargement conversations:', err);
      }
    });
  }

  selectConversation(conv: Conversation) {
    console.log('💬 Conversation sélectionnée avec:', conv.user?.name);
    this.selectedConversation = conv;
    this.loadMessages(conv.other_user_id);
    this.activeTab = 'messages';
  }

  loadMessages(userId: number) {
    console.log('📥 Chargement des messages avec l\'utilisateur ID:', userId);
    this.messageService.getConversation(userId).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.currentMessages = response.data || [];
          console.log('💬 Messages reçus:', this.currentMessages.length);
          
          // Afficher les détails de chaque message pour déboguer
          this.currentMessages.forEach(msg => {
            console.log(`Message: sender_id=${msg.sender_id}, receiver_id=${msg.receiver_id}, contenu="${msg.message.substring(0, 30)}..."`);
          });
          
          setTimeout(() => this.scrollToBottom(), 100);
          
          // Mettre à jour le compteur de non lus
          const convIndex = this.conversations.findIndex(c => c.other_user_id === userId);
          if (convIndex !== -1 && this.conversations[convIndex].unread_count > 0) {
            this.conversations[convIndex].unread_count = 0;
            this.unreadCount = this.conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);
          }
        }
      },
      error: (err) => {
        console.error('Erreur chargement messages:', err);
      }
    });
  }

  async sendMessage(event?: any) {
    if (event && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
    }

    if (!this.newMessage || !this.newMessage.trim()) {
      console.log('⚠️ Message vide');
      return;
    }

    const receiverId = this.selectedConversation?.other_user_id || this.defaultAgentId;
    const message = this.newMessage.trim();
    
    console.log('📤 Envoi message à l\'utilisateur ID:', receiverId);
    console.log('📝 Contenu:', message);
    console.log('👤 Expéditeur ID (moi):', this.currentUserId);
    
    this.newMessage = '';

    const loading = await this.loadingController.create({
      message: 'Envoi en cours...',
      duration: 1000
    });
    await loading.present();

    this.messageService.sendMessage({
      receiver_id: receiverId,
      message: message,
      subject: this.form.sujet || 'Message du pèlerin'
    }).subscribe({
      next: (response: any) => {
        loading.dismiss();
        console.log('✅ Réponse envoi:', response);
        
        if (response.success && response.data) {
          // Ajouter le message à la liste
          this.currentMessages.push(response.data);
          console.log('💬 Message ajouté, sender_id:', response.data.sender_id);
          console.log('💬 currentUserId:', this.currentUserId);
          this.scrollToBottom();
          
          if (!this.selectedConversation) {
            this.loadConversations();
          }
          
          this.showToast('✅ Message envoyé', 'success');
          
          if (this.activeTab === 'form') {
            this.activeTab = 'messages';
            this.resetForm();
          }
        }
      },
      error: (err) => {
        loading.dismiss();
        console.error('❌ Erreur envoi message:', err);
        this.showToast('❌ Erreur lors de l\'envoi', 'danger');
        this.newMessage = message;
      }
    });
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatMessagesRef && this.chatMessagesRef.nativeElement) {
        const element = this.chatMessagesRef.nativeElement;
        element.scrollTop = element.scrollHeight;
        console.log('📜 Scroll vers le bas');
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

  @HostListener('window:scroll')
  onWindowScroll() {
    this.showBackToTop = window.scrollY > 500;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    return emailRegex.test(email);
  }

  async submitForm() {
    // Validation
    if (!this.form.prenom || !this.form.nom || !this.form.email || !this.form.sujet || !this.form.message) {
      const toast = await this.toastController.create({
        message: 'Veuillez remplir tous les champs obligatoires',
        duration: 3000,
        color: 'danger',
        position: 'top',
        cssClass: 'error-toast'
      });
      await toast.present();
      return;
    }

    if (!this.isValidEmail(this.form.email)) {
      const toast = await this.toastController.create({
        message: 'Veuillez saisir une adresse email valide',
        duration: 3000,
        color: 'danger',
        position: 'top'
      });
      await toast.present();
      return;
    }

    this.isSubmitting = true;

    const loading = await this.loadingController.create({
      message: 'Envoi du message en cours...',
      spinner: 'crescent',
      cssClass: 'custom-loading'
    });
    await loading.present();

    const currentUser = this.authService.getCurrentUser();
    
    if (currentUser && currentUser.id) {
      // Envoyer un message via le service de messagerie
      this.messageService.sendMessage({
        receiver_id: this.defaultAgentId,
        message: this.form.message,
        subject: this.form.sujet
      }).subscribe({
        next: async (response) => {
          await loading.dismiss();
          this.isSubmitting = false;
          
          if (response.success) {
            // Passer à l'onglet messages
            this.activeTab = 'messages';
            this.resetForm();
            this.loadConversations();
            
            const toast = await this.toastController.create({
              message: '✅ Message envoyé avec succès ! Notre agent vous répondra bientôt.',
              duration: 4000,
              color: 'success',
              position: 'top',
              cssClass: 'success-toast'
            });
            await toast.present();
          }
        },
        error: async (error) => {
          await loading.dismiss();
          this.isSubmitting = false;
          
          console.error('Erreur envoi message:', error);
          const toast = await this.toastController.create({
            message: '❌ Erreur lors de l\'envoi. Veuillez réessayer.',
            duration: 3000,
            color: 'danger',
            position: 'top'
          });
          await toast.present();
        }
      });
    } else {
      await loading.dismiss();
      this.isSubmitting = false;
      
      const toast = await this.toastController.create({
        message: '❌ Vous devez être connecté pour envoyer un message.',
        duration: 3000,
        color: 'danger',
        position: 'top'
      });
      await toast.present();
    }
  }

  resetForm() {
    this.form = {
      prenom: '',
      nom: '',
      email: '',
      sujet: '',
      message: ''
    };
  }

  prefillUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.form.prenom = user.prenom || '';
        this.form.nom = user.nom || '';
        this.form.email = user.email || '';
        if (user.id) this.currentUserId = user.id;
      } catch (e) {
        console.warn('Erreur parsing user', e);
      }
    }
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      color: color,
      position: 'bottom'
    });
    await toast.present();
  }
}