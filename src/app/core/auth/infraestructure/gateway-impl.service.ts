import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { UrlService } from './url.service';

import { HttpService } from '../../architecture/http/http.service';
import { AuthGateway } from '../domain/gateway';
import { IGeneric } from '../../architecture/interface/generic.interface';
import { IAuth } from '../domain/interfaces';

@Injectable()
export class ImplAuthGateway implements AuthGateway {
  private readonly httpService = inject(HttpService);
  private readonly url = inject(UrlService);

  login(request: IAuth.LoginRequest): Observable<IGeneric.Response<IAuth.LoginResponse>> {
    return this.httpService.post(this.url.login, request);
  }
}
