import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BankApiService, LoanApplication } from './bank-api.service';
@Component({standalone:true,imports:[ReactiveFormsModule,CurrencyPipe],template:`
  <div class="page-heading"><div><p class="eyebrow">FOR WHATEVER COMES NEXT</p><h1>A little help. A big possibility.</h1><p>Plan your next move with a personal loan.</p></div><span class="pill">Personal loan</span></div>
  <div class="loan-layout"><section class="panel application-panel"><div class="section-heading"><div><h2>Let’s make a plan.</h2><p>Tell us what you have in mind.</p></div><span class="step-tag">01 / APPLICATION</span></div>
  <form [formGroup]="form" (ngSubmit)="submit()">
    <div class="form-row"><label>Full name<input formControlName="applicantName" autocomplete="name" placeholder="Full name" maxlength="80"></label><label>Email address<input type="email" formControlName="email" autocomplete="email" placeholder="name@example.com" maxlength="120"></label></div>
    <label>What’s the plan?<select formControlName="purpose"><option>Home improvement</option><option>Education</option><option>Travel</option><option>Other</option></select></label>
    <div class="amount-heading"><label for="loan-amount">Loan amount</label><strong>{{form.controls.amount.value | currency:'USD':'symbol':'1.0-0'}}</strong></div>
    <input id="loan-amount" class="range" type="range" min="1000" max="50000" step="500" formControlName="amount"><div class="range-labels"><span>$1,000</span><span>$50,000</span></div>
    <label>Repayment period<select formControlName="termMonths">@for (term of terms; track term) {<option [ngValue]="term">{{term}} months</option>}</select></label>
    <p class="form-note">Portfolio demo: use fictional details. Submitting saves your application in MongoDB, with no credit check or real loan.</p>
    @if (attempted() && form.invalid) {<p class="field-error" role="alert">Enter a name, a valid email, and an amount from $1,000 to $50,000.</p>}
    @if (error()) {<div class="error-panel" role="alert">{{error()}}</div>}
    @if (result(); as loan) {<div class="success-panel" role="status"><strong>Application saved to MongoDB.</strong><p>Reference: {{loan.id}}</p><span>Status: {{loan.status}}</span></div>}
    <button class="button primary" type="submit" [disabled]="saving()">{{saving() ? 'Saving application…' : 'Submit demo application'}}</button>
  </form></section>
  <aside class="estimate-panel"><span class="eyebrow">YOUR PLAN, AT A GLANCE</span><h2>A comfortable<br>starting point.</h2><p>Illustrative monthly payment</p><div class="payment">{{monthlyPayment | currency:'USD'}}<small>/ month</small></div><dl><div><dt>Loan amount</dt><dd>{{form.controls.amount.value | currency:'USD'}}</dd></div><div><dt>Repayment period</dt><dd>{{form.controls.termMonths.value}} months</dd></div><div><dt>Illustrative annual rate</dt><dd>10.00%</dd></div><div><dt>Total interest</dt><dd>{{totalInterest | currency:'USD'}}</dd></div><div class="total"><dt>Total repayment</dt><dd>{{monthlyPayment * form.controls.termMonths.value | currency:'USD'}}</dd></div></dl><p class="estimate-note">A sample calculation using a fixed 10% annual rate and no fees. This is a portfolio illustration, not a lending offer.</p><div class="estimate-art" aria-hidden="true"><span>f.</span></div></aside></div>
`})
export class LoanComponent {
  private fb=inject(FormBuilder); private api=inject(BankApiService); terms=[12,24,36,48,60];
  saving=signal(false); attempted=signal(false); error=signal(''); result=signal<LoanApplication|null>(null);
  form=this.fb.nonNullable.group({applicantName:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(80)]],email:['',[Validators.required,Validators.email,Validators.maxLength(120)]],amount:[15000,[Validators.required,Validators.min(1000),Validators.max(50000)]],termMonths:[36,Validators.required],purpose:['Home improvement',Validators.required]});
  get monthlyPayment() {const rate=0.10/12; const n=this.form.controls.termMonths.value; return this.form.controls.amount.value*rate/(1-Math.pow(1+rate,-n));}
  get totalInterest() {return this.monthlyPayment*this.form.controls.termMonths.value-this.form.controls.amount.value;}
  submit() {this.attempted.set(true);this.error.set('');this.result.set(null);if(this.form.invalid || this.saving())return;this.saving.set(true);this.api.apply(this.form.getRawValue()).subscribe({next:loan=>{this.result.set(loan);this.saving.set(false);},error:()=>{this.error.set('Could not save your application. Check the API and MongoDB connection, then try again.');this.saving.set(false);}});}
}
