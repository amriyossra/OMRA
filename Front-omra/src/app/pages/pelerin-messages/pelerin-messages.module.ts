// pelerin-messages.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { PelerinMessagesPage } from './pelerin-messages.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: PelerinMessagesPage
      }
    ])
  ],
  declarations: [PelerinMessagesPage]
})
export class PelerinMessagesPageModule {}