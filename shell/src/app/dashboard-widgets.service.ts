import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';

export interface SavedApplication {
  id:string; applicantName:string; description:string; amount:number;
  termMonths:number; status:string; createdAt:string;
}
export interface LoanWidgetState {
  name:string; route:string; icon:string; type:'personal'|'auto';
  loading:boolean; error:string; records:SavedApplication[];
}
interface PersonalSummary {
  id:string; applicantName:string; amount:number; termMonths:number;
  purpose:string; status:string; createdAt:string;
}
interface AutoSummary {
  id:string; applicantName:string; vehicleMake:string; vehicleModel:string;
  loanAmount:number; termMonths:number; status:string; createdAt:string;
}

@Injectable({providedIn:'root'})
export class DashboardWidgetsService {
  private http=inject(HttpClient);
  personal() {
    return this.http.get<PersonalSummary[]>('/api/loans/recent').pipe(map(records=>records.slice(0,10).map(record=>({
      id:record.id,applicantName:record.applicantName,description:record.purpose,amount:record.amount,
      termMonths:record.termMonths,status:record.status,createdAt:record.createdAt
    }))));
  }
  auto() {
    return this.http.get<AutoSummary[]>('/api/auto-loans/recent').pipe(map(records=>records.slice(0,10).map(record=>({
      id:record.id,applicantName:record.applicantName,description:`${record.vehicleMake} ${record.vehicleModel}`,amount:record.loanAmount,
      termMonths:record.termMonths,status:record.status,createdAt:record.createdAt
    }))));
  }
}
