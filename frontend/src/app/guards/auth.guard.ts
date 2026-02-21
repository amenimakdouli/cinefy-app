import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// 'CanActivateFn' est le type d'une fonction de garde qui peut activer une route.
export const authGuard: CanActivateFn = (route, state) => {
  
  // 'inject()' est la manière moderne dans Angular d'obtenir une instance d'un service.
  const authService = inject(AuthService);
  const router = inject(Router);

  // On demande au service d'authentification si l'utilisateur est connecté.
  // La méthode isLoggedIn() renvoie 'true' si un token est trouvé, sinon 'false'.
  if (authService.isLoggedIn()) {
    // Si l'utilisateur est connecté, on autorise l'accès à la route.
    return true;
  } else {
    // Si l'utilisateur n'est pas connecté...
    console.log('Accès refusé par le guard - Redirection vers la page de connexion.');
    
    // ...on le redirige de force vers la page de connexion.
    router.navigate(['/login']);
    
    // Et on bloque l'accès à la route qu'il essayait de visiter.
    return false;
  }
};