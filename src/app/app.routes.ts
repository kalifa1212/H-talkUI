import { Routes } from '@angular/router';
import {MainComponent} from './Pages/main/main.component';
import { ConnexionComponent } from './Pages/connexion/connexion/connexion.component';
import { InscriptionComponent } from './Pages/connexion/inscription/inscription/inscription.component';

export const routes: Routes = [
  {
    path:'',
    component:MainComponent
  },
  {
    path:'login',
    component:ConnexionComponent
  },
  {
    path:'register',
    component:InscriptionComponent
  }
];
