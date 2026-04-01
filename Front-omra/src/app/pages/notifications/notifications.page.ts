// pages/notifications/notifications.page.ts

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AlertController, LoadingController } from '@ionic/angular';
import { NotificationsService } from '../../services/notifications';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: false
})
export class NotificationsPage implements OnInit {
  notifications: any[] = [];
  loading: boolean = false;
  pilgrimId: number | null = null;
  pilgrimName: string = '';
  userRole: string = '';
  userId: number | null = null;
  currentUserId: number | null = null;
  currentUserType: string = '';
  showComposeModal: boolean = false;
  composeMessage: string = '';
  selectedPilgrim: any = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private notificationsService: NotificationsService,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private domSanitizer: DomSanitizer,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
    // Récupérer les paramètres de l'URL
    this.route.queryParams.subscribe(params => {
      if (params['pilgrimId']) {
        this.pilgrimId = parseInt(params['pilgrimId'], 10);
      }
      if (params['pilgrimName']) {
        this.pilgrimName = params['pilgrimName'];
      }
    });

    // Récupérer l'utilisateur connecté
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userId = user.id;
      this.currentUserId = user.id;
      this.userRole = user.role || localStorage.getItem('role') || '';
      this.currentUserType = this.userRole === 'agent' ? 'agent' : 'user';
    }

    this.loadNotifications();
  }

  ionViewWillEnter() {
    this.loadNotifications();
  }

  async loadNotifications() {
    this.loading = true;

    try {
      let response;

      // Si un pilgrimId est spécifié, charger les notifications de ce pèlerin
      if (this.pilgrimId) {
        response = await this.notificationsService.getNotifications().toPromise();

        if (response && response.success && response.data) {
          this.notifications = response.data.filter((n: any) => n.receiver_id === this.pilgrimId);
        } else {
          this.notifications = [];
        }
      } else {
        // Charger toutes les notifications de l'utilisateur connecté
        response = await this.notificationsService.getNotifications().toPromise();

        if (response && response.success) {
          this.notifications = response.data || [];
        } else {
          this.notifications = [];
        }
      }

      console.log(`📊 ${this.notifications.length} notification(s) chargée(s)`);

    } catch (error: any) {
      console.error('❌ Erreur chargement notifications:', error);
      this.notifications = [];
    } finally {
      this.loading = false;
    }
  }
 formatMessage(message: string): SafeHtml {
  // Convertir les URLs en liens cliquables
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const withLinks = message.replace(urlRegex, (url) =>
    `<a href="${url}" target="_blank" style="color: #1e3c72; text-decoration: underline;">${url}</a>`
  );
  // Remplacer également les retours à la ligne par des <br>
  const withBreaks = withLinks.replace(/\n/g, '<br>');
  return this.domSanitizer.bypassSecurityTrustHtml(withBreaks);
}
  async markAsRead(notificationId: number) {
    try {
      await this.notificationsService.markAsRead(notificationId).toPromise();
      const notification = this.notifications.find(n => n.id === notificationId);
      if (notification) {
        notification.is_read = true;
      }
    } catch (error: any) {
      console.error('Erreur marquage lu:', error);
    }
  }

  async markAllAsRead() {
    const loading = await this.loadingCtrl.create({ message: 'Marquage en cours...' });
    await loading.present();

    try {
      await this.notificationsService.markAllAsRead().toPromise();
      this.notifications.forEach(n => n.is_read = true);
      await loading.dismiss();
      this.showAlert('Succès', 'Toutes les notifications ont été marquées comme lues');
    } catch (error: any) {
      await loading.dismiss();
      this.showAlert('Erreur', 'Impossible de marquer les notifications');
    }
  }

  async deleteNotification(notification: any) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer',
      message: 'Voulez-vous vraiment supprimer cette notification ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: async () => {
            this.notifications = this.notifications.filter(n => n.id !== notification.id);
            this.showAlert('Succès', 'Notification supprimée');
          }
        }
      ]
    });
    await alert.present();
  }

  // Méthode pour répondre à une notification
  async replyToNotification(notification: any) {
    const senderId = notification.sender_id;
    const senderName = notification.sender?.name || 'Agent';

    const alert = await this.alertCtrl.create({
      header: `Répondre à ${senderName}`,
      inputs: [
        {
          name: 'message',
          type: 'textarea',
          placeholder: 'Votre message...',
          attributes: {
            rows: 4
          }
        }
      ],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Envoyer',
          handler: async (data) => {
            if (data.message && data.message.trim()) {
              const loading = await this.loadingCtrl.create({ message: 'Envoi en cours...' });
              await loading.present();
              try {
                await this.notificationsService.sendNotification(
                  senderId,
                  notification.sender_type || 'user',
                  data.message
                ).toPromise();
                await loading.dismiss();
                this.showAlert('Succès', 'Message envoyé');
              } catch (error: any) {
                await loading.dismiss();
                this.showAlert('Erreur', 'Échec de l\'envoi');
              }
            } else {
              this.showAlert('Erreur', 'Message vide');
              return false;
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  // Méthode pour composer une nouvelle notification
  async composeNotification() {
    const alert = await this.alertCtrl.create({
      header: 'Composer un message',
      inputs: [
        {
          name: 'message',
          type: 'textarea',
          placeholder: 'Votre message...',
          attributes: {
            rows: 5
          }
        }
      ],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Envoyer',
          handler: async (data) => {
            if (data.message && data.message.trim()) {
              const loading = await this.loadingCtrl.create({ message: 'Envoi en cours...' });
              await loading.present();
              try {
                // Envoyer à l'agent ou au pèlerin selon le contexte
                const receiverId = this.pilgrimId || 1; // À adapter selon le contexte
                const receiverType = this.pilgrimId ? 'user' : 'agent';
                await this.notificationsService.sendNotification(receiverId, receiverType, data.message).toPromise();
                await loading.dismiss();
                this.showAlert('Succès', 'Message envoyé');
              } catch (error: any) {
                await loading.dismiss();
                this.showAlert('Erreur', 'Échec de l\'envoi');
              }
            } else {
              this.showAlert('Erreur', 'Message vide');
              return false;
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  // Méthode pour envoyer un message à un pèlerin
  async sendMessageToPilgrim(message: string) {
    if (!message || !message.trim()) {
      this.showAlert('Erreur', 'Message vide');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Envoi en cours...' });
    await loading.present();

    try {
      await this.notificationsService.sendNotification(
        this.pilgrimId || 0,
        'user',
        message
      ).toPromise();
      await loading.dismiss();
      this.showAlert('Succès', 'Message envoyé au pèlerin');

      // Recharger les notifications
      this.loadNotifications();
    } catch (error: any) {
      await loading.dismiss();
      this.showAlert('Erreur', 'Échec de l\'envoi');
    }
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'nouvelle_reservation': 'calendar-outline',
      'reservation_confirmee': 'checkmark-circle-outline',
      'reservation_annulee': 'close-circle-outline',
      'documents_requis': 'document-text-outline',
      'demande_traitee': 'chatbubble-outline',
      'message': 'chatbubble-outline',
      'alert': 'alert-circle-outline'
    };
    return icons[type] || 'notifications-outline';
  }

  getNotificationColor(type: string): string {
    const colors: { [key: string]: string } = {
      'nouvelle_reservation': 'warning',
      'reservation_confirmee': 'success',
      'reservation_annulee': 'danger',
      'documents_requis': 'primary',
      'demande_traitee': 'secondary',
      'message': 'tertiary',
      'alert': 'danger'
    };
    return colors[type] || 'medium';
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'à l\'instant';
      if (diffMins < 60) return `il y a ${diffMins} min`;
      if (diffHours < 24) return `il y a ${diffHours} h`;
      if (diffDays < 7) return `il y a ${diffDays} j`;

      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  async refreshNotifications(event: any) {
    await this.loadNotifications();
    event.target.complete();
  }

  goBack() {
  const role = localStorage.getItem('role');
  if (role === 'pelerin') {
    this.router.navigate(['/home']);
  } else if (role === 'agent') {
    this.router.navigate(['/agent-dashboard']);
  } else if (role === 'admin') {
    this.router.navigate(['/admin-dashboard']);
  } else {
    this.router.navigate(['/home']);
  }
}

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}
