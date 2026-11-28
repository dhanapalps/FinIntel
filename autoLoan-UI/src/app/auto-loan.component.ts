import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AutoLoanApiService, AutoLoanRecord } from './auto-loan-api.service';

function financeValidator(control:AbstractControl) {
  const {vehiclePrice,downPayment}=control.value;
  return vehiclePrice-downPayment>=1000 ? null : {financedAmount:true};
}
@Component({standalone:true,imports:[ReactiveFormsModule,CurrencyPipe,RouterLink],template:`
  <div class="page-heading"><div><p class="eyebrow">FININTEL AUTO FINANCE</p><h1>Good things are up ahead.</h1><p>A new car. A new commute. A plan that moves with you.</p></div><span class="pill">Auto Loan</span></div>
  <section class="drive-banner"><div><span class="eyebrow">YOUR NEXT CHAPTER, ON FOUR WHEELS</span><h2>Find your own way forward.</h2><p>Explore the numbers before you take the next turn.</p></div><svg class="car-illustration" viewBox="0 0 300 130" fill="none" aria-hidden="true"><circle cx="151" cy="65" r="62" fill="#d8e6bf"/><path d="m35 83 16-36c3-6 9-9 15-9h121c9 0 14 3 21 10l30 32 27 7v20H25V88l10-5Z" fill="#214f43"/><path d="m66 48-12 29h65V48H66Zm64 0v29h89l-26-25a13 13 0 0 0-9-4h-54Z" fill="#c5dbbc"/><rect x="35" y="92" width="19" height="7" rx="3" fill="#eaf4da"/><rect x="235" y="91" width="18" height="7" rx="3" fill="#f0d5a1"/><circle cx="79" cy="107" r="20" fill="#f0f5eb"/><circle cx="79" cy="107" r="11" fill="#294a3f"/><circle cx="216" cy="107" r="20" fill="#f0f5eb"/><circle cx="216" cy="107" r="11" fill="#294a3f"/></svg></section>
  <div class="loan-layout"><section class="panel application-panel"><div class="section-heading"><div><h2>Build your auto loan plan.</h2><p>A few details to get the wheels turning.</p></div><span class="step-tag">DEMO APPLICATION</span></div>
  <form [formGroup]="form" (ngSubmit)="submit()">
    <div class="form-section-label">YOUR VEHICLE</div>
    <div class="form-row"><label>Vehicle make<input formControlName="vehicleMake" placeholder="e.g. Toyota" maxlength="40"></label><label>Vehicle model<input formControlName="vehicleModel" placeholder="e.g. Corolla" maxlength="60"></label></div>
    <label>Vehicle condition<select formControlName="vehicleCondition"><option>New</option><option>Used</option></select></label>
    <div class="form-row"><label>Vehicle price ($)<input type="number" min="1000" max="150000" step="0.01" formControlName="vehiclePrice"></label><label>Down payment ($)<input type="number" min="0" max="149000" step="0.01" formControlName="downPayment"></label></div>
    @if (form.hasError('financedAmount')) {<p class="field-error" role="alert">Leave at least $1,000 to finance. Reduce the down payment or increase the vehicle price.</p>}
    <label>Repayment period<select formControlName="termMonths">@for (term of terms; track term) {<option [ngValue]="term">{{term}} months</option>}</select></label>
    <div class="form-section-label">YOUR DEMO DETAILS</div>
    <div class="form-row"><label>Full name<input formControlName="applicantName" autocomplete="name" placeholder="Full name" maxlength="80"></label><label>Email address<input type="email" formControlName="email" autocomplete="email" placeholder="name@example.com" maxlength="120"></label></div>
    <p class="form-note">Use fictional details. This portfolio demo saves your application in MongoDB without a credit check or a real loan.</p>
    @if (attempted() && form.invalid) {<p class="field-error" role="alert">Complete the vehicle and applicant fields. Vehicle price must be $1,000–$150,000, with a nonnegative down payment and at least $1,000 financed.</p>}
    @if (error()) {<div class="error-panel" role="alert">{{error()}}</div>}
    @if (result(); as loan) {<div class="success-panel" role="status"><strong>Your application is saved to MongoDB.</strong><p>Reference: {{loan.id}}</p><p>{{loan.vehicleMake}} {{loan.vehicleModel}} · {{loan.loanAmount | currency:'USD'}} financed · {{loan.status}}</p><a class="text-link" routerLink="applications">View saved applications</a></div>}
    <button class="button primary" type="submit" [disabled]="saving() || !!result()">{{saving() ? 'Saving application…' : result() ? 'Application saved' : 'Submit demo application'}}</button>
  </form></section>
  <aside class="estimate-panel"><span class="eyebrow">A CLEARER ROAD AHEAD</span><h2>Your drive.<br>Your numbers.</h2><p>Illustrative monthly payment</p><div class="payment">{{validPlan ? (monthlyPayment | currency:'USD') : '—'}}<small>/ month</small></div>
    <dl><div><dt>Vehicle price</dt><dd>{{form.controls.vehiclePrice.value | currency:'USD'}}</dd></div><div><dt>Down payment</dt><dd>{{form.controls.downPayment.value | currency:'USD'}}</dd></div><div><dt>Amount financed</dt><dd>{{loanAmount | currency:'USD'}}</dd></div><div><dt>Repayment period</dt><dd>{{form.controls.termMonths.value}} months</dd></div><div><dt>Illustrative annual rate</dt><dd>8.50%</dd></div><div><dt>Total interest</dt><dd>{{validPlan ? (totalInterest | currency:'USD') : '—'}}</dd></div><div class="total"><dt>Total loan repayment</dt><dd>{{validPlan ? (totalRepayment | currency:'USD') : '—'}}</dd></div></dl>
    <p class="estimate-note">Uses a fixed sample annual rate of 8.5%, with monthly repayments and no fees. Excludes the down payment, taxes, insurance and registration. This is an illustration, not a lending offer.</p><div class="estimate-art" aria-hidden="true"><span>f.</span></div>
  </aside></div>
`})
export class AutoLoanComponent {
  private fb=inject(FormBuilder); private api=inject(AutoLoanApiService); terms=[12,24,36,48,60,72,84];
  saving=signal(false); attempted=signal(false); error=signal(''); result=signal<AutoLoanRecord|null>(null);
  form=this.fb.nonNullable.group({
    vehicleMake:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(40)]],
    vehicleModel:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(60)]],
    vehicleCondition:['New',Validators.required],
    vehiclePrice:[30000,[Validators.required,Validators.min(1000),Validators.max(150000),Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    downPayment:[5000,[Validators.required,Validators.min(0),Validators.max(149000),Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    termMonths:[60,Validators.required],
    applicantName:['',[Validators.required,Validators.pattern(/\S/),Validators.maxLength(80)]],
    email:['',[Validators.required,Validators.email,Validators.maxLength(120)]]
  },{validators:financeValidator});
  constructor() {this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(()=>{this.result.set(null);this.error.set('');});}
  get loanAmount() {return Math.max(0,Number(this.form.controls.vehiclePrice.value)-Number(this.form.controls.downPayment.value));}
  get validPlan() {return this.loanAmount>=1000 && this.form.controls.vehiclePrice.valid && this.form.controls.downPayment.valid && !this.form.hasError('financedAmount');}
  get monthlyPayment() {const rate=.085/12; return this.loanAmount*rate/(1-Math.pow(1+rate,-this.form.controls.termMonths.value));}
  get totalRepayment() {return this.monthlyPayment*this.form.controls.termMonths.value;}
  get totalInterest() {return this.totalRepayment-this.loanAmount;}
  submit() {
    this.attempted.set(true);this.error.set('');
    if(this.form.invalid || this.saving() || this.result())return;
    this.saving.set(true);
    this.api.apply(this.form.getRawValue()).subscribe({next:record=>{this.result.set(record);this.saving.set(false);},error:()=>{
      this.error.set('Could not save this application. Check that the Auto Loan API and MongoDB are running, then try again.');this.saving.set(false);
    }});
  }
}
