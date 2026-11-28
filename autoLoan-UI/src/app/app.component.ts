import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
@Component({selector:'app-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],template:`
  <aside class="sidebar">
    <a class="brand" routerLink="/" aria-label="FinIntel Auto Loan home"><span class="brand-mark">f</span> FinIntel</a>
    <div class="workspace-label">AUTO LOAN WORKSPACE</div>
    <nav aria-label="Auto Loan navigation">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}"><span aria-hidden="true">◈</span> Plan your drive</a>
      <a routerLink="/applications" routerLinkActive="active"><span aria-hidden="true">▤</span> Applications</a>
    </nav>
    <div class="sidebar-note"><span class="note-icon">✧</span><h3>A new direction.</h3><p>Explore the numbers behind your next set of wheels.</p><a routerLink="/">Build your auto loan plan</a></div>
    <div class="profile"><span class="avatar">FI</span><div><strong>FinIntel Auto Loan</strong><small>Independent app · Demo</small></div></div>
  </aside>
  <div class="main-shell"><header class="topbar"><span>Auto finance <span class="header-separator">/</span> Your next drive starts here</span><span class="demo-badge">PORTFOLIO DEMO</span></header><main><router-outlet /></main><footer>FinIntel © {{year}} <span>Auto Loan · Portfolio demonstration only.</span></footer></div>
`})
export class AppComponent { year=new Date().getFullYear(); }
