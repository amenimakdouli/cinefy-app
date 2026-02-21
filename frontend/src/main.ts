import 'zone.js'; // Important pour la détection des changements
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';

// On importe le BON composant depuis le BON fichier
import { AppComponent } from './app/app.component'; 

// On dit à Angular de démarrer avec AppComponent
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));