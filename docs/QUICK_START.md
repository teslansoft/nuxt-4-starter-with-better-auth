# 🚀 Quick Start Guide

## Prerequisites

- **Node.js** 18+ and npm
- **Git** for version control
- **PostgreSQL** database (local or cloud)

## 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd nuxt-4-starter-with-better-auth-template

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

## 2. Configure Environment

Edit `.env` file with your settings:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# Authentication
AUTH_SECRET=your-secret-key-here
AUTH_URL=http://localhost:3006

# Email (Optional)
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=your-email@domain.com

# OAuth (Optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

## 3. Database Setup

```bash
# Generate and push database schema
npm run db:push

# Optional: Open database studio
npm run db:studio
```

## 4. Development

```bash
# Start development server
npm run dev

# Server will be available at http://localhost:3006
```

## 5. First User Registration

1. Open http://localhost:3006
2. Click "Get Started"
3. Create your account
4. Start adding expenses!

## 🛠️ Development Workflow

### Adding New Features

1. **Plan your feature** using the governance guidelines
2. **Create domain functions** in `utils/domain/`
3. **Add TypeScript types** in `types/`
4. **Build components** following naming conventions
5. **Add to configuration** in `config/app.ts`
6. **Test thoroughly** before committing

### Code Organization

```
src/
├── components/
│   ├── ui/          # Reusable UI components
│   ├── [domain]/    # Domain-specific components
│   └── layout/      # Layout components
├── utils/domain/    # Business logic (pure functions)
├── stores/         # State management (Pinia)
├── types/          # TypeScript definitions
└── config/         # Application configuration
```

## 🎯 Key Features

- ✅ **User Authentication** - Secure login/signup with Better Auth
- ✅ **Expense Management** - Full CRUD with validation
- ✅ **User Profiles** - Profile management and settings
- ✅ **Responsive Design** - Mobile-first approach
- ✅ **Type Safety** - Full TypeScript coverage
- ✅ **Modern UI** - Beautiful, accessible interface

## 🔧 Configuration System

The app uses a centralized configuration system in `config/app.ts`:

```typescript
// Easy to modify settings
export const APP_CONFIG = {
  server: { port: 3006, host: '0.0.0.0' },
  navigation: { /* menu items */ },
  features: { /* feature flags */ },
  ui: { /* styling preferences */ }
}
```

## 📝 Next Steps

1. **Explore the codebase** - understand the architecture
2. **Add your features** - follow the governance guidelines
3. **Customize branding** - update config and assets
4. **Deploy to production** - see deployment guide

## 🆘 Getting Help

- **Documentation**: Check `/docs` folder for detailed guides
- **Governance**: Follow `/docs/Nuxt Project Governance & Technical Architecture.md`
- **Issues**: Create issues for bugs or feature requests
- **Discussions**: Use discussions for questions and ideas

---

**Happy coding! 🎉**
