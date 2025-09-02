import { ImplCategoriesGateway } from "../infraestructure/gateway-impl.service";
import { CategoriesGateway } from "./gateway";
import { CategoriesUseCase } from "./use-case";

export const providersCategories = [
  {
    provide: CategoriesGateway,
    useClass: ImplCategoriesGateway,
  },
  {
    provide: CategoriesUseCase,
    useClass: CategoriesUseCase,
  },
];
