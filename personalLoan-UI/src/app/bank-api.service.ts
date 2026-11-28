import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { graphql } from './graphql-client';
export interface Transaction { merchant:string; category:string; date:string; amount:number; }
export interface Dashboard { name:string; balance:number; income:number; spending:number; savings:number; transactions:Transaction[]; accountLastFour:string|null; savingsGoal:number|null; }
export interface LoanRequest { applicantName:string; email:string; amount:number; termMonths:number; purpose:string; }
export interface LoanApplication extends LoanRequest { id:string; status:string; createdAt:string; }
export type LoanSummary = Omit<LoanApplication, 'email'>;
export interface PersonalLoanOverview { dashboard:Dashboard|null; recentPersonalLoans:LoanSummary[]; }
@Injectable({providedIn:'root'})
export class BankApiService {
  private http=inject(HttpClient);
  overview() { return graphql<PersonalLoanOverview>(this.http, '/api/personal-loans/graphql', `query PersonalLoanOverview { dashboard { name balance income spending savings savingsGoal accountLastFour transactions { merchant category date amount } } recentPersonalLoans { id applicantName amount termMonths purpose status createdAt } }`); }
  dashboard() { return graphql<{dashboard:Dashboard|null}>(this.http, '/api/personal-loans/graphql', `query Dashboard { dashboard { name balance income spending savings savingsGoal accountLastFour transactions { merchant category date amount } } }`).pipe(map(data=>data.dashboard)); }
  apply(request:LoanRequest) { return graphql<{applyPersonalLoan:LoanApplication}>(this.http, '/api/personal-loans/graphql', `mutation ApplyPersonalLoan($input:PersonalLoanInput!) { applyPersonalLoan(input:$input) { id applicantName email amount termMonths purpose status createdAt } }`, {input:request}).pipe(map(data=>data.applyPersonalLoan)); }
}
