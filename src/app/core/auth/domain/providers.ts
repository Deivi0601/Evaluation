import { ImplAuthGateway } from "../infraestructure/gateway-impl.service";
import { AuthGateway } from "./gateway";
import { AuthUseCase } from "./use-case";

export const providersAuth = [
  {
    provide: AuthGateway,
    useClass: ImplAuthGateway,
  },
  {
    provide: AuthUseCase,
    useClass: AuthUseCase,
  },
];
