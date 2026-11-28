import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface AutoLoanRequest {
  applicantName:string; email:string; vehicleMake:string; vehicleModel:string; vehicleCondition:string;
  vehiclePrice:number; downPayment:number; termMonths:number;
}
export interface AutoLoanRecord extends AutoLoanRequest { id:string; loanAmount:number; status:string; createdAt:string; }
@Injectable({providedIn:'root'})
export class AutoLoanApiService {
  private http=inject(HttpClient);
  apply(request:AutoLoanRequest) { return this.http.post<AutoLoanRecord>('/api/auto-loans',request); }
  recent() { return this.http.get<AutoLoanRecord[]>('/api/auto-loans'); }
}
