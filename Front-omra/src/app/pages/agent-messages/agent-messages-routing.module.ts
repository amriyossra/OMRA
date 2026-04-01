import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AgentMessagesPage } from './agent-messages.page';

const routes: Routes = [
  {
    path: '',
    component: AgentMessagesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgentMessagesPageRoutingModule {}
