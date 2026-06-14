export class AppError extends Error{
    public readonly statusCode: number;
    public readonly isOperational: boolean;
    constructor(message:string, statusCode: number, isOperational=true){
        super(message);
        this.statusCode=statusCode;
        this.isOperational=isOperational;
        Object.setPrototypeOf(this,new.target.prototype);
        Error.captureStackTrace(this,this.constructor);
    }
}
export class BadRequestError extends AppError {
    constructor(message:string="Bad Request Error"){
        super(message,400);
    }
}
export class UnauthorizedError extends AppError {
    constructor(message:string="Unauthorized Error"){
        super(message,401);
    }
}
export class ForbiddenError extends AppError{
    constructor(message:string="Forbidden Error"){
        super(message,403);
    }
}
export class NotFoundError extends AppError{
    constructor(message:string="Not Found Error"){
        super(message,404);
    }
}
export class ConflictError extends AppError{
    constructor(message:string="Conflict Error"){
        super(message,409);
    }
}
export class InternalServerError extends AppError{
    constructor(message:string="Internal Server Error"){
        super(message,500);
    }
}
export class ValidationError extends AppError {
  public readonly errors: unknown[]; 
  constructor(message: string = 'Validation failed', errors: unknown[] = []) {
    super(message, 422);
    this.errors = errors;
  }
}