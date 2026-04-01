// agent-messages.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { AgentMessagesPage } from './agent-messages.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: AgentMessagesPage
      }
    ])
  ],
  declarations: [AgentMessagesPage]
})
export class AgentMessagesPageModule {}