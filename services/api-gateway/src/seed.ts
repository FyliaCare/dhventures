import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  console.log('🌱 Seeding database...');

  try {
    // Check if admin user already exists
    const existingUser = await usersService.findByEmailOptional('admin@afrimall.com');

    if (existingUser) {
      console.log('✅ Admin user already exists');
      console.log('Email: admin@afrimall.com');
      console.log('Use existing password or create a new account');
    } else {
      // Create admin user with admin role
      const adminUser = await usersService.create({
        email: 'admin@afrimall.com',
        password: 'Admin123!',
        firstName: 'Admin',
        lastName: 'User',
        phone: '+233 24 123 4567',
        roles: ['admin', 'customer'] as any,
      });

      console.log('✅ Admin user created successfully!');
      console.log('📧 Email: admin@afrimall.com');
      console.log('🔑 Password: Admin123!');
      console.log('');
    }

    // Create additional test users
    const testUsers = [
      {
        email: 'john@customer.com',
        password: 'Customer123!',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+233 24 111 1111',
      },
      {
        email: 'jane@customer.com',
        password: 'Customer123!',
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+233 24 222 2222',
      },
    ];

    for (const userData of testUsers) {
      const existing = await usersService.findByEmailOptional(userData.email);
      if (!existing) {
        await usersService.create(userData);
        console.log(`✅ Created test user: ${userData.email}`);
      }
    }

    console.log('');
    console.log('🎉 Database seeding completed!');
    console.log('');
    console.log('=== LOGIN CREDENTIALS ===');
    console.log('');
    console.log('👤 Admin Account:');
    console.log('   Email: admin@afrimall.com');
    console.log('   Password: Admin123!');
    console.log('   Access: http://localhost:3000/auth/login');
    console.log('');
    console.log('👤 Test Customers:');
    console.log('   Email: john@customer.com');
    console.log('   Password: Customer123!');
    console.log('   ---');
    console.log('   Email: jane@customer.com');
    console.log('   Password: Customer123!');
    console.log('');
    console.log('🔗 Quick Links:');
    console.log('   Customer Site: http://localhost:3000');
    console.log('   Admin Dashboard: http://localhost:3000/admin');
    console.log('   Login Page: http://localhost:3000/auth/login');
    console.log('');

  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  }

  await app.close();
  process.exit(0);
}

bootstrap();
