import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardWidgetsService, LoanWidgetState } from './dashboard-widgets.service';
import { LoanWidgetComponent } from './loan-widget.component';

@Component({standalone:true,imports:[LoanWidgetComponent],template:`
  <div class="page-heading"><div><p class="eyebrow">ONE BANK. ROOM FOR EVERY PLAN.</p><h1>Your next chapter starts here.</h1><p>Welcome to FinIntel. Choose the plan that moves you forward.</p></div><span class="pill">Personal banking</span></div>
  <div class="widgets-section-heading"><div><h2>Saved applications</h2><p>Your latest plans, together in one workspace.</p></div><button class="button secondary" type="button" [disabled]="personal().loading || auto().loading" (click)="refresh()">{{personal().loading || auto().loading ? 'Refreshing…' : 'Refresh'}}</button></div>
  <section class="dashboard-widgets" aria-label="FinIntel app widgets"><app-loan-widget [widget]="personal()" /><app-loan-widget [widget]="auto()" /></section>
  <p class="workspace-caption">Portfolio demo · Use fictional details. No credit checks or real loans.</p>
`})
export class HomeComponent {
  private api=inject(DashboardWidgetsService);
  private destroyRef=inject(DestroyRef);
  personal=signal<LoanWidgetState>({name:'Personal Loan',route:'/personal-loan',icon:'◈',type:'personal',loading:true,error:'',records:[]});
  auto=signal<LoanWidgetState>({name:'Auto Loan',route:'/auto-loan',icon:'◎',type:'auto',loading:true,error:'',records:[]});
  constructor() {this.refresh();}
  refresh() {
    this.personal.update(state=>({...state,loading:true,error:''}));
    this.auto.update(state=>({...state,loading:true,error:''}));
    this.api.personal().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next:records=>this.personal.update(state=>({...state,records,loading:false})),
      error:()=>this.personal.update(state=>({...state,loading:false,error:'Personal Loan saved data could not be loaded.'}))
    });
    this.api.auto().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next:records=>this.auto.update(state=>({...state,records,loading:false})),
      error:()=>this.auto.update(state=>({...state,loading:false,error:'Auto Loan saved data could not be loaded.'}))
    });
  }
}
