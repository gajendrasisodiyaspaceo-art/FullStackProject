import express from 'express';
import path from 'path';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { corsMiddleware } from './middleware/cors.middleware.js';
import { generalLimiter } from './middleware/rate-limit.middleware.js';
import { localeMiddleware } from './middleware/locale.middleware.js';
import errorHandler from './middleware/error-handler.middleware.js';
import { httpLogger } from './utils/logger.js';
import routes from './routes/index.js';

const app = express();

// Trust first proxy (ngrok/Cloudflare tunnel) for correct rate-limiting
app.set('trust proxy', 1);

// Security
app.use(helmet());
app.use(corsMiddleware);

// Compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
app.use(httpLogger);

// Static file serving for local uploads (cross-origin allowed for admin panel and mobile app)
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(process.cwd(), 'uploads')));

// Custom middleware
app.use(localeMiddleware);
app.use(generalLimiter);

// Swagger docs
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'B2C E-commerce API',
      version: '1.0.0',
      description: 'B2C E-commerce Backend API Documentation',
    },
    servers: [
      { url: `http://localhost:${process.env.PORT || 5000}`, description: 'Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/routes/admin/*.js'],
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'B2C API Docs',
}));

// Routes
app.use('/api/v1', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'GEN_002',
      message: `Route ${req.originalUrl} not found`,
      details: [],
    },
  });
});

// Global error handler
app.use(errorHandler);

export default app;
