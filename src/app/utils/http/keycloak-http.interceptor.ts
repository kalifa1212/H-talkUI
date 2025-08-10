import {HttpHeaders, HttpInterceptorFn} from '@angular/common/http';
import {KeycloakService} from '../keycloak/keycloak.service';
import {inject} from '@angular/core';

export const keycloakHttpInterceptor: HttpInterceptorFn = (req, next) => {

  const excludedUrls = ['/api/v1/users/login']; // <-- Liste des URLs à exclure

  // Vérifie si l'URL courante est dans la liste des URLs exclues
  const shouldExclude = excludedUrls.some(url => req.url.includes(url));
  if (shouldExclude) {
    return next(req); // Pas d'ajout de token
  }

  const userData = localStorage.getItem("connectUser");
  if (userData) {
    const parsed = JSON.parse(userData);
    const token = parsed?.accessToken;

    if (token) {
      const authReq = req.clone({
        headers: req.headers.set("Authorization", `Bearer ${token}`)
      });
      return next(authReq);
    }
  }

  return next(req);
};
