import { Provider } from '@angular/core';
import { ProductImagesGateway } from './gateway';
import { ImplProductImagesGateway } from '../infraestructure/gateway-impl.service';
import { ProductsImagesUseCase } from './use-case';

export const providersProductImages = [
  {
    provide: ProductImagesGateway,
    useClass: ImplProductImagesGateway,
  },
  {
    provide: ProductsImagesUseCase,
    useClass: ProductsImagesUseCase,
  },
];
