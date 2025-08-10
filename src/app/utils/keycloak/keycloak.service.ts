import { Injectable } from '@angular/core';
import Keycloak from 'keycloak-js';
import { AuthenticationResponse } from '../../services/models';

@Injectable({
  providedIn: 'root'
})
export class KeycloakService {

  private _keycloak: Keycloak| undefined;
  connectUser:AuthenticationResponse={}

  constructor() { }
  get keycloak(){
    if(!this._keycloak){
      this._keycloak=new Keycloak({
        url:'http://localhost:9090',
        realm:'messaging-api',
        clientId:'messaging-app'//id
      })
    }
    return this._keycloak;
  }
  async init(){
    const authenticated=await this.keycloak.init({
    onLoad:'login-required',

    });
  }
  async login() {
    await this.keycloak.login();
  }

  get userId(): string {
    const storedUser = localStorage.getItem("connectUser");
    if (storedUser) {
      this.connectUser = JSON.parse(storedUser);
    }
    return this.connectUser.id as string;
   // return this.keycloak?.tokenParsed?.sub as string;
  }

  get isTokenValid(): boolean {
    return !this.keycloak.isTokenExpired();
  }

  get fullName(): string {
    return this.keycloak.tokenParsed?.['name'] as string;
  }

  logout() {
    return this.keycloak.logout({redirectUri: 'http://localhost:4200'});
  }

  accountManagement() {
    return this.keycloak.accountManagement();
  }

}
