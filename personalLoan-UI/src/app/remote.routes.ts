import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { LoanComponent } from './loan.component';

export const PERSONAL_LOAN_ROUTES:Routes=[
  {path:'',component:DashboardComponent,title:'Personal Loan Overview | FinIntel'},
  {path:'apply',component:LoanComponent,title:'Personal Loan | FinIntel'}
];
