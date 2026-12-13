const swaggerJsdoc = require('swagger-jsdoc');
const { koaSwagger } = require('koa2-swagger-ui');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Users REST API (Lab 24)',
      version: '1.0.0',
      description: 'REST API для работы с пользователями на Koa.js и MongoDB (ББМО-01-23)',
    },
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
  apis: ['./src/controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app) {
  app.use(
    koaSwagger({
      routePrefix: '/api-docs',
      swaggerOptions: {
        spec: swaggerSpec,
      },
    })
  );
}

module.exports = { setupSwagger, swaggerSpec };
