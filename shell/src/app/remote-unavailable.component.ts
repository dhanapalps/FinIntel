import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({standalone:true,imports:[RouterLink],template:`
  <section class="panel unavailable-panel" role="alert"><p class="eyebrow">CONNECTION UNAVAILABLE</p><h1>{{app}} isn’t available right now.</h1><p>Start the {{app}} UI on port {{port}}, then retry the connection.</p><div class="recovery-actions"><button class="button primary" (click)="retry()">Retry connection</button><a class="button secondary" routerLink="/">Back to workspace</a></div></section>
`})
export class RemoteUnavailableComponent {
  private route=inject(ActivatedRoute);
  app=this.route.snapshot.data['app']; port=this.route.snapshot.data['port'];
  retry() {window.location.reload();}
}
