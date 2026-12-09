const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const jwt = require('jsonwebtoken');
const config = require('./config/env');
const logger = require('./config/logger');
const { attachCookies } = require('./utils/cookie');
const { globalLimiter } = require('./middlewares/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

// ── Security headers ─────────────────────────────────────
app.use(helmet());

// ── CORS ─────────────────────────────────────────────────
const configuredOrigins = String(config.cors.clientUrl || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://kgms-gamma.vercel.app',
  ...configuredOrigins,
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, server-to-server, mobile)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (
      defaultAllowedOrigins.includes(normalized) ||
      /^https:\/\/kgms(-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// ── Rate limiting ─────────────────────────────────────────
app.use(globalLimiter);

// ── Body & Cookie parsers ─────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(attachCookies);

// ── HTTP request logging ──────────────────────────────────
if (!config.isProduction) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
}

// ── Static file serving (local uploads) ──────────────────
app.use('/uploads', (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.query.token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required', code: 'AUTH_MISSING_TOKEN' });
  }
  try {
    jwt.verify(token, config.jwt.accessSecret);
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid access token', code: 'AUTH_TOKEN_INVALID' });
  }
}, express.static(path.resolve(process.cwd(), 'uploads')));

// ── Health check ─────────────────────────────────────────
app.get('/health', (req, res) => {
  const body = { status: 'ok', timestamp: new Date().toISOString() };
  if (!config.isProduction) body.env = config.env;
  res.json(body);
});

// ── API Routes ────────────────────────────────────────────
// Routes are registered as each module is built in Phase 05+
// Stubs are added here so the server starts cleanly
const apiRouter = express.Router();

// Auth (Phase 05)
apiRouter.use('/auth', require('./modules/auth/auth.routes'));

// CRM (Phase 06)
apiRouter.use('/crm', require('./modules/crm/crm.routes'));

// Quotations (Phase 06)
apiRouter.use('/quotations', require('./modules/quotations/quotation.routes'));

// Generator Sales (Phase 06)
apiRouter.use('/sales-orders', require('./modules/generator-sales/generatorSales.routes'));

// Inventory (Phase 06)
apiRouter.use('/inventory', require('./modules/inventory/inventory.routes'));

// Service (Phase 07)
apiRouter.use('/services', require('./modules/service/service.routes'));

// AMC & Warranty (Phase 07)
apiRouter.use('/amc-warranty', require('./modules/amc-warranty/amcWarranty.routes'));

// Component Lifecycle (Phase 07)
apiRouter.use('/components', require('./modules/component-lifecycle/component.routes'));

// Finance (Phase 08)
apiRouter.use('/finance', require('./modules/finance/finance.routes'));

// Reports (Phase 08)
apiRouter.use('/reports', require('./modules/reports/reports.routes'));

// Administration (Phase 10 / Auth)
apiRouter.use('/admin', require('./modules/administration/admin.routes'));

app.use('/api/v1', apiRouter);

// ── Swagger API Docs ──────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'KGMS Energy ERP API',
      version: '1.0.0',
      description: 'REST API documentation for KGMS Energy ERP Management System',
    },
    servers: [{ url: `/api/v1`, description: 'API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

// ── 404 & Error handlers ──────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
