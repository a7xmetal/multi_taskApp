import { createLogger, format, transports, Logger } from "winston";
const { combine, timestamp, json, colorize, printf } = format;

// Custom format for console logging with colors
const consoleLogFormat = combine(
   colorize(),
   timestamp(),
   printf(({ level, message, timestamp, ...meta }) => {
      return `${timestamp} [${level}]: ${message} ${
         Object.keys(meta).length ? JSON.stringify(meta) : ""
      }`;
   }),
);

// Create a Winston logger
const logger: Logger = createLogger({
   level: "info",
   format: combine(timestamp(), json()),
   transports: [
      new transports.Console({ format: consoleLogFormat }),
      new transports.File({ filename: "app.log" }),
   ],
});

export default logger;
