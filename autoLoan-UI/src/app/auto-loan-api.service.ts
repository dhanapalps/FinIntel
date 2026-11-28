import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { graphql } from './graphql-client';

export interface AutoLoanRequest {
  applicantName:string; email:string; vehicleMake:string; vehicleModel:string; vehicleCondition:string;
  vehiclePrice:number; downPayment:number; termMonths:number;
}
export interface AutoLoanRecord extends AutoLoanRequest { id:string; loanAmount:number; status:string; createdAt:string; }
@Injectable({providedIn:'root'})
export class AutoLoanApiService {
  private http=inject(HttpClient);
  apply(request:AutoLoanRequest) { return graphql<{applyAutoLoan:AutoLoanRecord}>(this.http, '/api/auto-loans/graphql', `mutation ApplyAutoLoan($input:AutoLoanInput!) { applyAutoLoan(input:$input) { id applicantName email vehicleMake vehicleModel vehicleCondition vehiclePrice downPayment loanAmount termMonths status createdAt } }`, {input:request}).pipe(map(data=>data.applyAutoLoan)); }
  recent() { return graphql<{autoLoans:AutoLoanRecord[]}>(this.http, '/api/auto-loans/graphql', `query AutoLoans { autoLoans { id applicantName email vehicleMake vehicleModel vehicleCondition vehiclePrice downPayment loanAmount termMonths status createdAt } }`).pipe(map(data=>data.autoLoans)); }
}
