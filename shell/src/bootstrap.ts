import { bootstrapApplication } from '@angular/platform-browser';
import { inject, provideAppInitializer } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { AppComponent } from './app/app.component';
import { SHELL_ROUTES } from './app/app.routes';
import { ThemeService } from './app/theme.service';

bootstrapApplication(AppComponent,{providers:[
  provideAppInitializer(() => inject(ThemeService).initialize()),
  provideHttpClient(),provideRouter(SHELL_ROUTES,withInMemoryScrolling({scrollPositionRestoration:'enabled'}))
]}).catch(console.error);
