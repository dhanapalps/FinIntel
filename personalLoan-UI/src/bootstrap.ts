import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { PERSONAL_LOAN_ROUTES } from './app/remote.routes';

bootstrapApplication(AppComponent, { providers: [provideHttpClient(), provideRouter([
  ...PERSONAL_LOAN_ROUTES,
  {path:'personal-loan',redirectTo:'apply',pathMatch:'full'},
  {path:'**', redirectTo:''}
])] }).catch(console.error);
