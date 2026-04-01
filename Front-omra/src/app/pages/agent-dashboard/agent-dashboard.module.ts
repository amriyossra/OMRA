// agent-dashboard.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AgentDashboardPage } from './agent-dashboard.page';
import { PackDetailsModalComponent } from '../../components/pack-details-modal/pack-details-modal.component';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: AgentDashboardPage }])
  ],
  declarations: [AgentDashboardPage,PackDetailsModalComponent]
})
export class AgentDashboardPageModule {}