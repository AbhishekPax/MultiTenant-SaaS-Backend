import swaggerJSDoc from 'swagger-jsdoc';
/**
 * Swagger/OpenAPI specification options.
 *
 * "definition" contains the metadata about the API.
 * "apis" tells swagger-jsdoc WHERE to find the @swagger annotations.
 */
const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',  
    info: {
      title: 'Multi-Tenant Customer Profile Management API',
      version: '1.0.0',
      description: `
        A multi-tenant SaaS backend API for managing customer profiles.
        ## Authentication
        - Business endpoints use JWT Bearer tokens
        - Customer endpoints use JWT Bearer tokens + x-tenant-name header
        ## Multi-Tenancy
        - Each business is a separate tenant
        - Customers belong to a specific tenant
        - Pass the tenant name via the x-tenant-name header for customer operations
      `,
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',           
          scheme: 'bearer',       
          bearerFormat: 'JWT',    
          description: 'Enter your JWT token (without "Bearer " prefix)',
        },
      },
    },
  },
  apis: [
    './src/routes/*.ts',       
  ],
};
const swaggerSpec = swaggerJSDoc(swaggerOptions);
export default swaggerSpec;