import { randomUUID } from "crypto";

export function getCorrelationId(event: any) {
  return (
    event?.headers?.["x-correlation-id"] ||
    event?.requestContext?.requestId ||
    randomUUID()
  );
}