import { ILogger } from "./Ilogger";
import { logger } from "./pinoLogger";

export class Logger implements ILogger {
  constructor(
    private module: string,
    private layer: string,
    private context: string,
  ) { }

  info(message: string, data?: unknown) {
    logger.info(
      {
        module: this.module,
        layer: this.layer,
        context: this.context,
        ...(data as object),
      },
      message,
    );
  }

  error(message: string, error?: unknown) {
    logger.error(
      {
        module: this.module,
        layer: this.layer,
        context: this.context,
        error,
      },
      message,
    );
  }

  warn(message: string, warn?: unknown) {
    logger.warn(
      {
        module: this.module,
        layer: this.layer,
        context: this.context,
        warn,
      },
      message,
    );
  }

  debug(message: string, debug?: unknown) {
    logger.debug(
      {
        module: this.module,
        layer: this.layer,
        context: this.context,
        debug,
      },
      message,
    );
  }
}