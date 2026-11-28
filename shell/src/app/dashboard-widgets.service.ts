import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { graphql } from './graphql-client';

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
    return graphql<{recentPersonalLoans:PersonalSummary[]}>(this.http, '/api/personal-loans/graphql', `query RecentPersonalLoans { recentPersonalLoans { id applicantName amount termMonths purpose status createdAt } }`).pipe(map(data=>data.recentPersonalLoans)).pipe(map(records=>records.slice(0,10).map(record=>({
      id:record.id,applicantName:record.applicantName,description:record.purpose,amount:record.amount,
      termMonths:record.termMonths,status:record.status,createdAt:record.createdAt
    }))));
  }
  auto() {
    return graphql<{recentAutoLoans:AutoSummary[]}>(this.http, '/api/auto-loans/graphql', `query RecentAutoLoans { recentAutoLoans { id applicantName vehicleMake vehicleModel loanAmount termMonths status createdAt } }`).pipe(map(data=>data.recentAutoLoans)).pipe(map(records=>records.slice(0,10).map(record=>({
      id:record.id,applicantName:record.applicantName,description:`${record.vehicleMake} ${record.vehicleModel}`,amount:record.loanAmount,
      termMonths:record.termMonths,status:record.status,createdAt:record.createdAt
    }))));
  }
}
