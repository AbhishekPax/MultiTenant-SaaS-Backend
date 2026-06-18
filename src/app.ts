import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.config';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { NotFoundError } from './utils/errors';
const app = express();
app.use(helmet());
app.use(cors({
  origin: '*',                            
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],  
  allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-name'],  
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  
  max: 100,                   
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  standardHeaders: true,   
  legacyHeaders: false,    
});
app.use('/api/', limiter);  
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,  
  customSiteTitle: 'Multi-Tenant CRM API Docs',
}));
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});
app.use('/api/v1', routes);
app.use((_req, _res, next) => {
  next(new NotFoundError('The requested endpoint does not exist'));
});
app.use(errorHandler);
export default app;