import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankApiService, Dashboard } from './bank-api.service';
@Component({standalone:true, imports:[CurrencyPipe,DatePipe,DecimalPipe,RouterLink], template:`
  <div class="page-heading"><div><p class="eyebrow">A LITTLE CLARITY, EVERY DAY</p><h1>Your money at a glance.</h1><p>Welcome back, Alex. Let’s make good things happen.</p></div><span class="date-label">{{today | date:'MMM d, yyyy'}}</span></div>
  @if (loading()) {<div class="state-panel" role="status">Connecting to your dashboard…</div>}
  @if (error()) {<div class="error-panel" role="alert"><strong>We couldn’t load your overview.</strong><p>{{error()}}</p><button class="button secondary" (click)="load()">Try again</button></div>}
  @if (data(); as bank) {
    <section class="summary-grid" aria-label="Account summary">
      <article class="balance-card"><div class="card-top"><span>Available balance</span><span class="mini-logo">f.</span></div><h2>{{bank.balance | currency:'USD'}}</h2><div class="card-bottom"><span>Everyday account <b>•• 2048</b></span><span>USD</span></div></article>
      <article class="metric-card"><span class="metric-icon green">↙</span><p>Money in <span>This month</span></p><h2>{{bank.income | currency:'USD'}}</h2><small class="positive">Monthly income</small></article>
      <article class="metric-card"><span class="metric-icon peach">↗</span><p>Money out <span>This month</span></p><h2>{{bank.spending | currency:'USD'}}</h2><small>Everyday spending</small></article>
    </section>
    <div class="content-grid"><section class="panel transactions"><div class="section-heading"><div><h2>Recent activity</h2><p>The little details, all in one place.</p></div><span class="pill">{{bank.transactions.length}} transactions</span></div>
      <div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Date</th><th class="amount">Amount</th></tr></thead><tbody>@for (item of bank.transactions; track $index) {<tr><td><span class="merchant-icon" [class.salary]="item.amount > 0">{{item.merchant.charAt(0)}}</span><div><strong>{{item.merchant}}</strong><small>{{item.category}}</small></div></td><td>{{item.date | date:'MMM d, yyyy'}}</td><td class="amount" [class.positive]="item.amount > 0">{{item.amount > 0 ? '+' : ''}}{{item.amount | currency:'USD'}}</td></tr>}</tbody></table></div>
      <p class="table-caption">Sample account activity · Stored in MongoDB</p>
    </section><div class="right-column"><section class="savings-card"><div class="section-heading"><h2>A little closer.</h2><span aria-hidden="true">◎</span></div><p>Your savings, growing with you.</p><div class="savings-value">{{bank.savings | currency:'USD':'symbol':'1.0-0'}} <span>of $20,000 goal</span></div><progress [value]="bank.savings" max="20000" aria-label="Savings goal progress"></progress><small>{{bank.savings / 20000 * 100 | number:'1.0-0'}}% of the way to your next chapter</small></section>
    <section class="loan-promo"><span class="eyebrow">BIG PLANS. SIMPLE BEGINNINGS.</span><h2>Your next chapter<br>starts here.</h2><p>Explore a personal loan that fits your plans.</p><a class="button dark" routerLink="apply">Explore personal loans</a><span class="promo-circle" aria-hidden="true"></span></section></div></div>
  }
`})
export class DashboardComponent {
  private api=inject(BankApiService); data=signal<Dashboard|null>(null); loading=signal(false); error=signal(''); today=new Date();
  constructor() {this.load();}
  load() {this.loading.set(true); this.error.set(''); this.api.dashboard().subscribe({next: data=>{this.data.set(data);this.loading.set(false);},error:()=>{this.loading.set(false);this.error.set('Check that the Spring Boot API and MongoDB are running, then try again.');}});}
}
