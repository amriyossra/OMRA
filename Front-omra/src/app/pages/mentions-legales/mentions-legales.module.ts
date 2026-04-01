import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; // Correction: ajout du mot-clé 'from'
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { MentionsLegalesPage } from './mentions-legales.page';
import { SharedComponentsModule } from '../../components/shared-components.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: MentionsLegalesPage
      }
    ]),
    SharedComponentsModule
  ],
  declarations: [MentionsLegalesPage]
})
export class MentionsLegalesPageModule {}