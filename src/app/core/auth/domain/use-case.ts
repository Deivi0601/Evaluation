import { inject, Injectable } from '@angular/core';
import { AuthGateway } from './gateway';
import { IAuth } from './interfaces';

@Injectable({
  providedIn: 'root',
})
export class AuthUseCase {
  public gateway: AuthGateway = inject(AuthGateway);

  public login(request: IAuth.LoginRequest) {
    return this.gateway.login(request);
  }
}
