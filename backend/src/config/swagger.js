const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Instant Mechanic Operations API',
      version: '1.0.0',
      description: 'Live Vehicle Service Operations Dashboard API for Instant Mechanic. Provides endpoints for managing bookings, mechanics, customers, and analytics.',
      contact: {
        name: 'Instant Mechanic Engineering',
        email: 'api@instantmechanic.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
      {
        url: 'https://your-production-url.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Booking: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            bookingId: { type: 'string', example: 'BK-001234' },
            customer: { $ref: '#/components/schemas/CustomerRef' },
            vehicle: { $ref: '#/components/schemas/Vehicle' },
            service: { type: 'string', example: 'Oil Change' },
            category: { type: 'string', example: 'Maintenance' },
            mechanic: { $ref: '#/components/schemas/MechanicRef' },
            status: {
              type: 'string',
              enum: ['pending', 'assigned', 'on_the_way', 'in_progress', 'completed', 'cancelled'],
            },
            amount: { type: 'number', example: 89.99 },
            scheduledAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
            notes: { type: 'string' },
            address: { type: 'string' },
          },
        },
        Mechanic: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'John Smith' },
            email: { type: 'string' },
            phone: { type: 'string' },
            specializations: { type: 'array', items: { type: 'string' } },
            status: { type: 'string', enum: ['available', 'busy', 'offline'] },
            jobsCompleted: { type: 'number' },
            rating: { type: 'number', example: 4.8 },
            currentBooking: { type: 'string' },
          },
        },
        Customer: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            vehicles: { type: 'array', items: { $ref: '#/components/schemas/Vehicle' } },
            totalBookings: { type: 'number' },
            totalSpent: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Vehicle: {
          type: 'object',
          properties: {
            make: { type: 'string', example: 'Toyota' },
            model: { type: 'string', example: 'Camry' },
            year: { type: 'number', example: 2020 },
            plate: { type: 'string', example: 'ABC-1234' },
          },
        },
        CustomerRef: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
          },
        },
        MechanicRef: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            status: { type: 'string' },
          },
        },
        DashboardStats: {
          type: 'object',
          properties: {
            totalBookings: { type: 'number' },
            todayBookings: { type: 'number' },
            completedBookings: { type: 'number' },
            pendingBookings: { type: 'number' },
            cancelledBookings: { type: 'number' },
            totalRevenue: { type: 'number' },
            activeMechanics: { type: 'number' },
            newCustomers: { type: 'number' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
