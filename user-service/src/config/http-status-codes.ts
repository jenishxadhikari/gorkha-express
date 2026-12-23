const Code = {
  OK: 200,
  CREATED: 201,

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,

  INTERNAL_SERVER_ERROR: 500,
};

const Message = {
  OK: "Ok",
  CREATED: "Created",

  BAD_REQUEST: "Bad Request",
  UNAUTHORIZED: "Unauthorized",
  FORBIDDEN: "Forbidden",
  NOT_FOUND: "Not Found",
  CONFLICT: "Conflict",
  TOO_MANY_REQUESTS: "Too Many Requests",

  INTERNAL_SERVER_ERROR: "Internal Server Error",
};

export const HttpStatus = {
  Code,
  Message,
};
