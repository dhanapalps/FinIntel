import { Component, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LoanWidgetState } from './dashboard-widgets.service';

@Component({selector:'app-loan-widget',standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink],template:`
  <article class="loan-widget-container panel saved-app-widget" [attr.aria-busy]="widget().loading">
      <header class="widget-heading"><span class="widget-icon" [class.widget-auto-icon]="widget().type==='auto'" aria-hidden="true">{{widget().icon}}</span><div><h2><a class="widget-open-link" [routerLink]="widget().route" [attr.aria-label]="'Open '+widget().name+' app'">{{widget().name}}</a></h2><p>10 most recent saved applications</p></div><span class="widget-count">{{widget().records.length}}</span></header>
      <div class="widget-content" aria-live="polite">
        @if (widget().loading) {<div class="widget-state" role="status"><span class="widget-state-icon" aria-hidden="true">◌</span><p>Loading saved applications…</p></div>}
        @else if (widget().error) {<div class="widget-state widget-error"><h3>Applications unavailable</h3><p>{{widget().error}}</p><span>Use Refresh to try again, or open the app.</span></div>}
        @else if (widget().records.length===0) {<div class="widget-state"><span class="widget-state-icon" aria-hidden="true">✧</span><h3>A fresh start.</h3><p>No saved applications yet. Open the app to create your first demo application.</p></div>}
        @else {<ol class="widget-records">@for (record of widget().records; track record.id) {
          <li class="widget-record"><div class="widget-record-details"><strong>{{record.applicantName}}</strong><span class="widget-description">{{record.description}}</span><span class="widget-record-meta">{{record.createdAt | date:'MMM d, yyyy'}} · {{record.termMonths}} months</span></div><div class="widget-record-amount"><strong>{{record.amount | currency:'USD'}}</strong><span class="widget-status">{{record.status}}</span></div></li>
        }</ol>}
      </div>
      <footer class="widget-footer"><span>{{widget().loading ? 'Connecting to your app' : widget().error ? 'View app' : 'Showing '+widget().records.length+' of up to 10 recent records'}}</span><strong>Open {{widget().name}}</strong></footer>
  </article>
`})
export class LoanWidgetComponent {readonly widget=input.required<LoanWidgetState>();}
