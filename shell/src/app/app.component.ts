import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, ElementRef, HostListener, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from './theme.service';

@Component({selector:'app-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],host:{'[class.menu-open]':'menuOpen()'},template:`
  @if (isMobile() && menuOpen()) {<button class="sidebar-backdrop" type="button" tabindex="-1" aria-label="Dismiss navigation" (click)="closeMenu()"></button>}
  <aside #sidebar id="finintel-sidebar" class="sidebar" [attr.inert]="menuOpen() ? null : ''" [attr.aria-hidden]="!menuOpen()" [attr.role]="isMobile() ? 'dialog' : null" [attr.aria-modal]="isMobile() && menuOpen() ? 'true' : null" aria-label="FinIntel navigation menu">
    <div class="sidebar-heading"><a class="brand" routerLink="/" aria-label="FinIntel workspace home" (click)="onNavigate()"><span class="brand-mark">f</span> FinIntel</a><button #closeButton class="menu-button sidebar-close" type="button" aria-label="Close navigation" (click)="closeMenu()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>
    <div class="workspace-label">YOUR FININTEL WORKSPACE</div><nav aria-label="FinIntel navigation"><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="onNavigate()"><span aria-hidden="true">▦</span> Workspace</a><a routerLink="/personal-loan" routerLinkActive="active" (click)="onNavigate()"><span aria-hidden="true">◈</span> Personal Loan</a><a routerLink="/auto-loan" routerLinkActive="active" (click)="onNavigate()"><span aria-hidden="true">◎</span> Auto Loan</a></nav><div class="sidebar-note"><span class="note-icon">✧</span><h3>Every plan belongs.</h3><p>Your FinIntel apps, together in one workspace.</p></div><div class="profile"><span class="avatar">FI</span><div><strong>FinIntel Banking</strong><small>Personal workspace · Demo</small></div></div>
  </aside>
  <div class="main-shell" [attr.inert]="isMobile() && menuOpen() ? '' : null"><header class="topbar"><div class="header-leading"><button #menuButton class="menu-button" type="button" [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'" aria-controls="finintel-sidebar" [attr.aria-expanded]="menuOpen()" (click)="toggleMenu()"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><span class="topbar-caption">FinIntel banking <span class="header-description"><span class="header-separator">/</span> A little more possibility</span></span></div><div class="header-actions"><span class="demo-badge">PORTFOLIO DEMO</span><button class="theme-toggle" type="button" role="switch" aria-label="Dark mode" [attr.aria-checked]="theme.isDark()" (click)="theme.toggle()"><span class="theme-symbol" aria-hidden="true">{{theme.isDark() ? '☾' : '☀'}}</span><span>{{theme.isDark() ? 'Dark' : 'Light'}}</span><span class="theme-track" aria-hidden="true"><span class="theme-thumb"></span></span></button></div></header><main>
    @if (router.url.startsWith('/personal-loan')) {<nav class="feature-tabs" aria-label="Personal Loan pages"><a routerLink="/personal-loan" routerLinkActive="selected" [routerLinkActiveOptions]="{exact:true}">Overview</a><a routerLink="/personal-loan/apply" routerLinkActive="selected">Apply for a loan</a></nav>}
    @if (router.url.startsWith('/auto-loan')) {<nav class="feature-tabs" aria-label="Auto Loan pages"><a routerLink="/auto-loan" routerLinkActive="selected" [routerLinkActiveOptions]="{exact:true}">Plan your drive</a><a routerLink="/auto-loan/applications" routerLinkActive="selected">Saved applications</a></nav>}
    <router-outlet /></main><footer>FinIntel © {{year}} <span>Built for possibility. Portfolio demonstration only.</span></footer></div>
`})
export class AppComponent {
  year=new Date().getFullYear(); router=inject(Router); theme=inject(ThemeService);
  private document=inject(DOCUMENT);
  private media=this.document.defaultView?.matchMedia('(max-width: 760px)');
  isMobile=signal(this.media?.matches ?? false);
  menuOpen=signal(!this.isMobile());
  private previousOverflow='';
  private scrollLocked=false;
  @ViewChild('menuButton',{static:true}) menuButton!:ElementRef<HTMLButtonElement>;
  @ViewChild('closeButton',{static:true}) closeButton!:ElementRef<HTMLButtonElement>;
  @ViewChild('sidebar',{static:true}) sidebar!:ElementRef<HTMLElement>;

  constructor() {
    const resize=(event:MediaQueryListEvent)=>{
      this.isMobile.set(event.matches);
      this.setMenu(!event.matches,false);
    };
    this.media?.addEventListener('change',resize);
    inject(DestroyRef).onDestroy(()=>{this.media?.removeEventListener('change',resize);this.unlockScroll();});
  }
  toggleMenu() {this.setMenu(!this.menuOpen());}
  closeMenu() {this.setMenu(false);}
  onNavigate() {if(this.isMobile())this.closeMenu();}
  private setMenu(open:boolean,restoreFocus=true) {
    this.menuOpen.set(open);
    if(open && this.isMobile()) {
      if(!this.scrollLocked){this.previousOverflow=this.document.body.style.overflow;this.scrollLocked=true;}
      this.document.body.style.overflow='hidden';
      setTimeout(()=>{if(this.menuOpen() && this.isMobile())this.closeButton.nativeElement.focus();});
    } else {
      this.unlockScroll();
      if(!open && restoreFocus)setTimeout(()=>this.menuButton.nativeElement.focus());
    }
  }
  private unlockScroll() {
    if(this.scrollLocked){this.document.body.style.overflow=this.previousOverflow;this.scrollLocked=false;}
  }
  @HostListener('document:keydown',['$event']) onKeydown(event:KeyboardEvent) {
    if(!this.menuOpen())return;
    if(event.key==='Escape'){event.preventDefault();this.closeMenu();return;}
    if(event.key!=='Tab' || !this.isMobile())return;
    const elements=Array.from(this.sidebar.nativeElement.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'))
      .filter(element=>element.getClientRects().length>0);
    const first=elements[0],last=elements[elements.length-1];
    if(event.shiftKey && this.document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && this.document.activeElement===last){event.preventDefault();first?.focus();}
  }
}
