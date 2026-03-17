import { Ticket } from '../models/Ticket';
import { Config } from '../models/Config';
import { logger } from '../utils/logger';
import mongoose from 'mongoose';
import dotenv from "dotenv";
import { User } from '../models/User';
import { Article } from '../models/Article';
dotenv.config();

const seedData = {
    users: [
        {
            name: 'Admin User',
            email: 'admin@helpdesk.ai',
            password: 'admin123',
            role: 'admin'
        },
        {
            name: 'Support Agent',
            email: 'agent@helpdesk.ai',
            password: 'agent123',
            role: 'agent'
        },
        {
            name: 'John Doe',
            email: 'user@example.com',
            password: 'user123',
            role: 'user'
        }
    ],

    articles: [
        {
            title: 'How to update payment method',
            body: 'To update your payment method, follow these steps:\n1. Log into your account\n2. Navigate to Billing Settings\n3. Click on Payment Methods\n4. Add or update your payment information\n5. Save changes\n\nIf you encounter any issues, please contact our billing support team.',
            tags: ['billing', 'payments', 'account'],
            status: 'published'
        },
        {
            title: 'Troubleshooting 500 errors',
            body: 'If you\'re experiencing 500 Internal Server Errors:\n1. Check if the issue is widespread by visiting our status page\n2. Clear your browser cache and cookies\n3. Try accessing from a different browser or device\n4. If the error persists, check your network connection\n5. Contact technical support with error details\n\nProvide the exact error message and steps to reproduce the issue.',
            tags: ['tech', 'errors', 'troubleshooting'],
            status: 'published'
        },
        {
            title: 'Tracking your shipment',
            body: 'To track your shipment:\n1. Check your email for tracking information\n2. Use your order number on our tracking page\n3. Track directly with the shipping carrier\n4. Expected delivery times vary by location\n\nIf your package is delayed beyond the expected delivery date, please contact shipping support with your tracking number.',
            tags: ['shipping', 'delivery', 'tracking'],
            status: 'published'
        },
        {
            title: 'Password reset instructions',
            body: 'To reset your password:\n1. Go to the login page\n2. Click "Forgot Password"\n3. Enter your email address\n4. Check your email for reset link\n5. Follow the link and create a new password\n\nIf you don\'t receive the email, check your spam folder or contact support.',
            tags: ['tech', 'account', 'password'],
            status: 'published'
        },
        {
            title: 'Refund policy and process',
            body: 'Our refund policy:\n- Refunds are available within 30 days of purchase\n- Items must be in original condition\n- Digital products are non-refundable after download\n- Shipping costs are non-refundable unless the return is due to our error\n\nTo request a refund, contact billing support with your order details.',
            tags: ['billing', 'refunds', 'policy'],
            status: 'published'
        }
    ],

    tickets: [
        {
            title: 'Refund for double charge',
            description: 'I was charged twice for order #1234. The first charge was on March 1st for $99.99 and then I was charged again on March 3rd for the same amount. Please refund the duplicate charge.',
            category: 'billing'
        },
        {
            title: 'App shows 500 error on login',
            description: 'Every time I try to log into the mobile app, I get a 500 internal server error. This started happening yesterday. I can log in fine on the website but not the mobile app. Stack trace mentions auth module failure.',
            category: 'tech'
        },
        {
            title: 'Where is my package?',
            description: 'I ordered item #ABC123 on February 20th and was told it would arrive in 3-5 business days. It\'s now been 7 business days and I haven\'t received any tracking information. The order shows as "shipped" but I have no tracking number.',
            category: 'shipping'
        },
        {
            title: 'Cannot reset my password',
            description: 'I\'ve tried to reset my password multiple times but I\'m not receiving the reset email. I\'ve checked my spam folder and tried different browsers. My email is user@example.com',
            category: 'tech'
        }
    ]
};

async function connectDatabase() {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/helpdesk';
        await mongoose.connect(mongoUri);
        logger.info('Connected to MongoDB for seeding');
    } catch (error) {
        logger.error('Failed to connect to MongoDB:', error);
        process.exit(1);
    }
}

async function clearDatabase() {
    try {
        // Drop existing indexes first
        await Article.collection.dropIndexes();
        logger.info('Dropped existing indexes');

        await Promise.all([
            User.deleteMany({}),
            Article.deleteMany({}),
            Ticket.deleteMany({}),
            Config.deleteMany({})
        ]);
        logger.info('Database cleared');
    } catch (error) {
        logger.error('Failed to clear database:', error);
        throw error;
    }
}

async function seedUsers() {
    try {
        const users = [];
        for (const userData of seedData.users) {
            const user = new User({
                name: userData.name,
                email: userData.email,
                passwordHash: userData.password, // Will be hashed by pre-save hook
                role: userData.role
            });
            await user.save();
            users.push(user);
            logger.info(`Created user: ${user.email} (${user.role})`);
        }
        return users;
    } catch (error) {
        logger.error('Failed to seed users:', error);
        throw error;
    }
}

async function seedArticles() {
    try {
        const articles = [];
        for (const articleData of seedData.articles) {
            const article = new Article(articleData);
            await article.save();
            articles.push(article);
            logger.info(`Created article: ${article.title}`);
        }
        return articles;
    } catch (error) {
        logger.error('Failed to seed articles:', error);
        throw error;
    }
}

async function seedTickets(users: any[]) {
    try {
        const userUser = users.find(u => u.role === 'user');
        if (!userUser) {
            throw new Error('No user with role "user" found');
        }

        const tickets = [];
        for (const ticketData of seedData.tickets) {
            const ticket = new Ticket({
                ...ticketData,
                createdBy: userUser._id,
                status: 'open'
            });
            await ticket.save();
            tickets.push(ticket);
            logger.info(`Created ticket: ${ticket.title}`);
        }
        return tickets;
    } catch (error) {
        logger.error('Failed to seed tickets:', error);
        throw error;
    }
}

async function seedConfig() {
    try {
        const config = new Config({
            autoCloseEnabled: process.env.AUTO_CLOSE_ENABLED === 'true',
            confidenceThreshold: parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.78'),
            slaHours: 24
        });
        await config.save();
        logger.info('Created default config');
        return config;
    } catch (error) {
        logger.error('Failed to seed config:', error);
        throw error;
    }
}

async function main() {
    try {
        await connectDatabase();

        logger.info('Starting database seed...');

        await clearDatabase();

        const users = await seedUsers();
        await seedArticles();
        await seedTickets(users);
        await seedConfig();

        logger.info('Database seeding completed successfully!');

        logger.info('\nDefault user credentials:');
        logger.info('Admin: admin@helpdesk.ai / admin123');
        logger.info('Agent: agent@helpdesk.ai / agent123');
        logger.info('User: user@example.com / user123');

    } catch (error) {
        logger.error('Seeding failed:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

if (require.main === module) {
    main();
}

export { main as seedDatabase };