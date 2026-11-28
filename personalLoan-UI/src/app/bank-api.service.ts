import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export interface Transaction { merchant:string; category:string; date:string; amount:number; }
export interface Dashboard { name:string; balance:number; income:number; spending:number; savings:number; transactions:Transaction[]; }
export interface LoanRequest { applicantName:string; email:string; amount:number; termMonths:number; purpose:string; }
export interface LoanApplication extends LoanRequest { id:string; status:string; createdAt:string; }
@Injectable({providedIn:'root'})
export class BankApiService {
  private http=inject(HttpClient);
  dashboard() { return this.http.get<Dashboard>('/api/dashboard'); }
  apply(request:LoanRequest) { return this.http.post<LoanApplication>('/api/loans',request); }
}
