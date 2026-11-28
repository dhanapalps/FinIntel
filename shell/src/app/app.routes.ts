import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { HomeComponent } from './home.component';
import { RemoteUnavailableComponent } from './remote-unavailable.component';

export const SHELL_ROUTES:Routes=[
  {path:'',component:HomeComponent,title:'FinIntel | Banking workspace'},
  {path:'personal-loan',loadChildren:()=>loadRemoteModule({type:'manifest',remoteName:'mfe1',exposedModule:'./Routes'})
    .then(module=>module.PERSONAL_LOAN_ROUTES as Routes)
    .catch(error=>{
      console.error('Personal Loan remote is unavailable.',error);
      return [{path:'**',component:RemoteUnavailableComponent,data:{app:'Personal Loan',port:4201}}] as Routes;
    })},
  {path:'auto-loan',loadChildren:()=>loadRemoteModule({type:'manifest',remoteName:'mfe2',exposedModule:'./Routes'})
    .then(module=>module.AUTO_LOAN_ROUTES as Routes)
    .catch(error=>{
      console.error('Auto Loan remote is unavailable.',error);
      return [{path:'**',component:RemoteUnavailableComponent,data:{app:'Auto Loan',port:4202}}] as Routes;
    })},
  {path:'**',redirectTo:''}
];
