// src/lib/logger.ts

enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  details?: any;
}

class Logger {
  private static instance: Logger;
  private logLevel: LogLevel = LogLevel.INFO; // Default log level

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  public setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  private log(level: LogLevel, message: string, details?: any): void {
    if (this.shouldLog(level)) {
      const logEntry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message,
        details,
      };
      // In a real application, you might send this to a logging service,
      // write to a file, or use a more sophisticated logging library.
      console.log(JSON.stringify(logEntry));
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    return levels.indexOf(level) >= levels.indexOf(this.logLevel);
  }

  public debug(message: string, details?: any): void {
    this.log(LogLevel.DEBUG, message, details);
  }

  public info(message: string, details?: any): void {
    this.log(LogLevel.INFO, message, details);
  }

  public warn(message: string, details?: any): void {
    this.log(LogLevel.WARN, message, details);
  }

  public error(message: string, details?: any): void {
    this.log(LogLevel.ERROR, message, details);
  }
}

// Export a singleton instance
export const logger = Logger.getInstance();
export { LogLevel }; // Export LogLevel for use in other modules