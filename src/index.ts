import dotenv from 'dotenv';
dotenv.config();
import app from './app';
import sequelize from './config/sequelize.config';
import './models';
const PORT = parseInt(process.env.PORT || '3000', 10);
const startServer = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synced successfully');
    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
      console.log(`\n📋 Available endpoints:`);
      console.log(`   POST   /api/v1/business/register`);
      console.log(`   POST   /api/v1/business/login`);
      console.log(`   POST   /api/v1/schema`);
      console.log(`   GET    /api/v1/schema`);
      console.log(`   PUT    /api/v1/schema`);
      console.log(`   POST   /api/v1/customer/register`);
      console.log(`   POST   /api/v1/customer/login`);
      console.log(`   GET    /api/v1/customer/profile`);
      console.log(`   POST   /api/v1/bulk-upload`);
      console.log(`   GET    /api/v1/bulk-upload`);
      console.log(`   GET    /api/v1/bulk-upload/:id/status`);
      console.log(`   GET    /api/v1/bulk-upload/:id/errors`);
      console.log(`\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);  
  }
};
process.on('unhandledRejection', (reason: unknown) => {
  console.error('🚨 Unhandled Promise Rejection:', reason);
});
process.on('uncaughtException', (error: Error) => {
  console.error('🚨 Uncaught Exception:', error);
  process.exit(1);
});
startServer();