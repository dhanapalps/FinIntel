import { Routes } from '@angular/router';
import { AutoLoanComponent } from './auto-loan.component';
import { ApplicationsComponent } from './applications.component';

export const AUTO_LOAN_ROUTES:Routes=[
  {path:'',component:AutoLoanComponent,title:'Auto Loan | FinIntel'},
  {path:'applications',component:ApplicationsComponent,title:'Auto Loan Applications | FinIntel'}
];
