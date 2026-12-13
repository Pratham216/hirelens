import type {
  ExternalServiceName,
  ExternalServiceSnapshot,
  IExternalService,
} from "./external-service.types";

const services = new Map<ExternalServiceName, IExternalService>();

export function registerExternalService(service: IExternalService): void {
  services.set(service.name, service);
}

export function getAllStatuses(): Record<string, ExternalServiceSnapshot> {
  const out: Record<string, ExternalServiceSnapshot> = {};
  for (const [name, service] of services) {
    out[name] = service.getStatus();
  }
  return out;
}
