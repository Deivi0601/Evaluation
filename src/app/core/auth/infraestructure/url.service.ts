import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  private get baseUrl(): string {
    return `${environment.url}Auth`;
  }

  public get login(): string {
    return `${this.baseUrl}/login`;
  }
}
