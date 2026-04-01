import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PelerinMessagesPage } from './pelerin-messages.page';

const routes: Routes = [
  {
    path: '',
    component: PelerinMessagesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PelerinMessagesPageRoutingModule {}
