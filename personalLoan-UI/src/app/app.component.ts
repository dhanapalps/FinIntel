import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
@Component({selector:'app-root', standalone:true, imports:[RouterLink,RouterLinkActive,RouterOutlet], template:`
  <aside class="sidebar">
    <a class="brand" routerLink="/" aria-label="FinIntel home"><span class="brand-mark">f</span> FinIntel</a>
    <div class="workspace-label">YOUR WORKSPACE</div>
    <nav aria-label="Main navigation">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}"><span aria-hidden="true">▦</span> Overview</a>
      <a routerLink="/apply" routerLinkActive="active"><span aria-hidden="true">◈</span> Personal loan <small>NEW</small></a>
    </nav>
    <div class="sidebar-note"><span class="note-icon">✧</span><h3>Make room for more.</h3><p>A little help for your next big idea.</p><a routerLink="/apply">Explore personal loans</a></div>
    <div class="profile"><span class="avatar">AM</span><div><strong>Alex Morgan</strong><small>Personal account · Demo</small></div></div>
  </aside>
  <div class="main-shell"><header class="topbar"><span>Personal banking <span class="header-separator">/</span> Your money, thoughtfully managed</span><span class="demo-badge">PORTFOLIO DEMO</span></header><main><router-outlet /></main><footer>FinIntel © {{year}} <span>Built for possibility. Portfolio demonstration only.</span></footer></div>
`})
export class AppComponent { year=new Date().getFullYear(); }
