import { Observable } from 'rxjs';
import { IGeneric } from '../../architecture/interface/generic.interface';
import { IAuth } from './interfaces';

export abstract class AuthGateway {
  abstract login(request: IAuth.LoginRequest): Observable<IGeneric.Response<IAuth.LoginResponse>>;
}
