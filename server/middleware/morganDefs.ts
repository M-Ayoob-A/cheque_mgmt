/*export const jsonLogFormat = (tokens, req, res) => {
  return JSON.stringify({
    method: tokens.method(req, res),
    url: tokens.url(req, res),
    status: Number(tokens.status(req, res)),
    responseTimeMs: Number(tokens['response-time'](req, res)),
    ip: tokens['remote-addr'](req, res)
  });
};

export */

/*
///////////////////////////////////////////////////////////
///////////////// MORGAN MIDDLEWARE //////////////////////
///////////////////////////////////////////////////////////

morgan.token('by', )

const jsonLogFormat: FormatFn<Request, Response> = (tokens, req, res) => {
  return JSON.stringify({
    method: tokens.method?.(req, res),
    url: tokens.url?.(req, res),
    timestamp: tokens.date?.(req, res)
  });
};

app.use(
  morgan(jsonLogFormat, {
    // Only capture successful responses (2xx)
    skip: (_req, res) => res.statusCode < 200 || res.statusCode >= 300,
    
    stream: {
      write: async (message) => {
        try {
          const parsedLog = JSON.parse(message);
          
          // Use Mongoose to save the log asynchronously
          await LogModel.create(parsedLog);
        } catch (err: unknown) {
          // Fallback to console if MongoDB write fails so logs aren't completely lost
          if (err instanceof Error)
          console.error('❌ Mongoose Logging Error:', err.message);
        }
      }
    }
  })
);

///////////////////////////////////////////////////////////
*/
