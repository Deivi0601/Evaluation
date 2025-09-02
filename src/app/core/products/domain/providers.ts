import { Provider } from '@angular/core';
import { ProductsGateway } from './gateway';
import { ImplProductsGateway } from '../infraestructure/gateway-impl.service';
import { ProductsUseCase } from './use-case';

export const providersProducts = [
  {
    provide: ProductsGateway,
    useClass: ImplProductsGateway,
  },
  {
    provide: ProductsUseCase,
    useClass: ProductsUseCase,
  },
];
