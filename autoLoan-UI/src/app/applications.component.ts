import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AutoLoanApiService, AutoLoanRecord } from './auto-loan-api.service';

@Component({standalone:true,imports:[CurrencyPipe,DatePipe,RouterLink],template:`
  <div class="page-heading"><div><p class="eyebrow">FININTEL AUTO FINANCE</p><h1>Your plans, in one place.</h1><p>View the 20 most recent demo auto loan applications.</p></div><a class="button primary" routerLink="../">New application</a></div>
  @if (loading()) {<div class="state-panel" role="status">Loading saved applications…</div>}
  @if (error()) {<div class="error-panel" role="alert"><strong>We couldn’t load your applications.</strong><p>{{error()}}</p><button class="button secondary" (click)="load()">Try again</button></div>}
  @if (!loading() && !error()) {
    @if (records().length===0) {<section class="panel empty-applications"><span class="note-icon" aria-hidden="true">✧</span><h2>A fresh start.</h2><p>No auto loan applications yet. Create a demo plan to see it here.</p><a class="button primary" routerLink="../">Plan your drive</a></section>}
    @else {<section class="panel"><div class="section-heading applications-heading"><div><h2>Saved applications</h2><p>{{records().length}} recent records · Loaded from MongoDB</p></div><button class="button secondary" (click)="load()">Refresh</button></div><div class="table-wrap"><table class="auto-applications-table"><thead><tr><th>Vehicle</th><th>Applicant</th><th>Amount financed</th><th>Term</th><th>Status</th></tr></thead><tbody>@for (record of records();track record.id) {<tr><td><div><strong>{{record.vehicleMake}} {{record.vehicleModel}}</strong><small>{{record.vehicleCondition}} · {{record.createdAt | date:'MMM d, yyyy'}}</small><small class="record-reference">{{record.id}}</small></div></td><td>{{record.applicantName}}</td><td>{{record.loanAmount | currency:'USD'}}</td><td>{{record.termMonths}} months</td><td><span class="pill">{{record.status}}</span></td></tr>}</tbody></table></div></section>}
  }
`})
export class ApplicationsComponent {
  private api=inject(AutoLoanApiService); records=signal<AutoLoanRecord[]>([]); loading=signal(false); error=signal('');
  constructor() {this.load();}
  load() {this.loading.set(true);this.error.set('');this.api.recent().subscribe({next:records=>{this.records.set(records);this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set('Check the Auto Loan API on port 8081 and your MongoDB connection.');}});}
}
