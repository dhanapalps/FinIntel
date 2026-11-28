import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankApiService, Dashboard, LoanSummary } from './bank-api.service';

@Component({standalone:true, imports:[CurrencyPipe,DatePipe,RouterLink], styles:[`
  .overview-actions {display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .personal-loan-records {min-width:700px}
  .personal-loan-records td:first-child {display:table-cell}
  .personal-loan-records td:nth-child(2),.personal-loan-records th:nth-child(2) {display:table-cell}
  .personal-loan-records td {vertical-align:top}
  .personal-loan-records td small {overflow-wrap:anywhere;max-width:220px}
  .saved-loans {margin-bottom:28px}
  .recent-actions {display:flex;align-items:center;gap:12px;flex-shrink:0}
  .refresh-icon {width:40px;height:40px;padding:0;flex-shrink:0}
  .empty-loans {display:grid;gap:14px;justify-items:start}
`], template:`
  <div class="page-heading"><div><p class="eyebrow">FININTEL PERSONAL LOANS</p><h1>Your loans at a glance.</h1><p>Your saved applications, together in one place.</p></div><div class="overview-actions"><button class="button secondary" (click)="load()" [disabled]="loading()">Refresh</button><a class="button primary" routerLink="apply">New application</a></div></div>
  @if (loading()) {<div class="state-panel" role="status">Loading your saved applications…</div>}
  @if (error()) {<div class="error-panel" role="alert"><strong>We couldn’t load your overview.</strong><p>{{error()}}</p><button class="button secondary" (click)="load()">Try again</button></div>}
  @if (!loading() && !error()) {
    <section class="summary-grid" aria-label="Recent loan summary">
      <article class="balance-card"><div class="card-top"><span>Recent requested amount</span><span class="mini-logo">f.</span></div><h2>{{requestedAmount() | currency:'USD'}}</h2><div class="card-bottom"><span>Across the latest {{records().length}} saved applications</span><span>USD</span></div></article>
      <article class="metric-card"><span class="metric-icon green" aria-hidden="true">▤</span><p>Recent applications</p><h2>{{records().length}}</h2><small>Up to 10 newest records</small></article>
      <article class="metric-card"><span class="metric-icon peach" aria-hidden="true">↗</span><p>Submitted</p><h2>{{submittedCount()}}</h2><small>Among these recent applications</small></article>
    </section>
    @if (records().length === 0) {
      <section class="state-panel empty-loans" role="status"><h2>No saved applications yet.</h2><p>Create your first personal loan application to see it here.</p><a class="button primary" routerLink="apply">Apply for a personal loan</a></section>
    } @else {
      <section class="panel transactions saved-loans"><div class="section-heading"><div><h2>Recent applications</h2><p>Up to 10 newest applications · Loaded from MongoDB</p></div><div class="recent-actions"><span class="pill">{{records().length}} records</span><button class="button secondary refresh-icon" type="button" aria-label="Refresh recent applications" title="Refresh recent applications" [disabled]="loading()" (click)="load()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 6.1A8 8 0 0 1 19.5 10L20 12M4 12l.5 2A8 8 0 0 0 17.9 17.9"/></svg></button></div></div>
        <div class="table-wrap"><table class="personal-loan-records"><thead><tr><th>Applicant</th><th>Purpose</th><th class="amount">Amount</th><th>Term</th><th>Status</th><th>Saved</th></tr></thead><tbody>
          @for (loan of records(); track loan.id) {<tr><td><strong>{{loan.applicantName}}</strong><small>{{loan.id}}</small></td><td>{{loan.purpose}}</td><td class="amount">{{loan.amount | currency:'USD'}}</td><td>{{loan.termMonths}} months</td><td>{{loan.status}}</td><td>{{loan.createdAt | date:'MMM d, yyyy'}}</td></tr>}
        </tbody></table></div>
      </section>
    }
    @if (profile(); as bank) {
      <section class="panel transactions"><div class="section-heading"><div><h2>Account overview</h2><p>{{bank.name}} · Loaded from MongoDB</p></div></div>
        <dl class="section-heading"><div><dt>Available balance</dt><dd>{{bank.balance | currency:'USD'}}</dd></div><div><dt>Income</dt><dd>{{bank.income | currency:'USD'}}</dd></div><div><dt>Spending</dt><dd>{{bank.spending | currency:'USD'}}</dd></div><div><dt>Savings</dt><dd>{{bank.savings | currency:'USD'}}</dd></div></dl>
      </section>
    }
  }
`})
export class DashboardComponent {
  private api=inject(BankApiService);
  records=signal<LoanSummary[]>([]);
  profile=signal<Dashboard|null>(null);
  loading=signal(false);
  error=signal('');
  requestedAmount=computed(()=>this.records().reduce((sum,loan)=>sum+loan.amount,0));
  submittedCount=computed(()=>this.records().filter(loan=>loan.status==='SUBMITTED').length);
  constructor() {this.load();}
  load() {
    if (this.loading()) return;
    this.loading.set(true);this.error.set('');this.records.set([]);this.profile.set(null);
    this.api.overview().subscribe({
      next: overview=>{this.records.set(overview.recentPersonalLoans);this.profile.set(overview.dashboard);this.loading.set(false);},
      error: ()=>{this.loading.set(false);this.error.set('Check that the Personal Loan API and MongoDB are running, then try again.');}
    });
  }
}
