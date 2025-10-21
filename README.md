# 🚀 Nuxt 4 Starter with Better Auth Template

> A modern, production-ready starter template built with Nuxt 4, Vue 3, TypeScript, and Better Auth. Features expense management, user authentication, and follows enterprise-grade architecture patterns.

## ✨ Features

### 🔐 **Authentication System**
- **Secure user registration and login** with Better Auth
- **Password reset** via email with Resend
- **Protected routes** with middleware authentication
- **Session management** with automatic cleanup

### 💰 **Expense Management**
- **Full CRUD operations** for expenses
- **Real-time form validation** with user-friendly error messages
- **Category and priority management**
- **Monthly/yearly calculations** with domain-driven logic
- **Responsive data tables** with filtering and sorting

### 👤 **User Profile System**
- **Profile image upload** with drag-and-drop support
- **Password change** with strength indicator
- **Account information** management
- **User settings** and preferences

### 🎨 **Modern UI/UX**
- **Beautiful, responsive design** with Tailwind CSS
- **Dark/light theme support** ready
- **Mobile-first approach** with touch-friendly interfaces
- **Smooth animations** and transitions
- **Accessible components** following WCAG guidelines

### 🏗️ **Enterprise Architecture**
- **Domain-driven design** with business logic separation
- **Centralized configuration** system
- **Type-safe API** with comprehensive error handling
- **Composable-based** state management with Pinia
- **Database integration** with Drizzle ORM

## 🛠️ Tech Stack

- **Framework**: Nuxt 4 with Vue 3
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **State Management**: Pinia (Composition API)
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth
- **Email**: Resend
- **Icons**: Lucide Icons
- **Deployment**: Vercel, VPS, or Docker ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nuxt-4-starter-with-better-auth-template

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database and auth settings

# Push database schema
npm run db:push

# Start development server
npm run dev
```

**Visit**: http://localhost:3006

### First Steps
1. **Create your account** using the signup form
2. **Add your first expense** to test the system
3. **Explore the dashboard** to see your expense analytics
4. **Update your profile** and change your password

## 📁 Project Structure

```
├── 📁 assets/                 # Static assets and styles
├── 📁 components/             # Vue components
│   ├── ui/                   # Reusable UI components
│   ├── expenses/             # Expense-related components
│   ├── layout/               # Layout components
│   └── profile/              # Profile management components
├── 📁 config/                 # Centralized configuration
├── 📁 pages/                  # Nuxt pages (file-based routing)
├── 📁 server/                 # API routes and server logic
│   ├── api/                  # API endpoints
│   ├── db/                   # Database schema and connection
│   └── utils/                # Server utilities
├── 📁 stores/                 # Pinia stores (state management)
├── 📁 types/                  # TypeScript type definitions
├── 📁 utils/                  # Utility functions
│   ├── domain/               # Business logic (domain layer)
│   ├── formatters.ts         # Display formatting functions
│   └── logger.ts             # Centralized logging
├── 📁 composables/            # Vue composables
└── 📁 docs/                   # Documentation
```

## 🔧 Configuration System

The app uses a centralized configuration system in `config/app.ts`:

```typescript
export const APP_CONFIG = {
  // Server settings
  server: { port: 3006, host: '0.0.0.0' },

  // Navigation menu
  navigation: { main: [...], quickActions: [...] },

  // Feature flags
  features: { expenseManagement: true, userProfiles: true },

  // App metadata
  app: { name: 'NuxtAuth Starter', version: '1.0.0' }
}
```

## 🏗️ Architecture Highlights

### **Domain-Driven Design**
- Business logic separated into `utils/domain/`
- Pure functions for calculations and validations
- Easy to test and maintain

### **Centralized Configuration**
- All settings in one place
- Environment-based configuration
- Easy to modify and extend

### **Type Safety**
- Strict TypeScript mode
- Comprehensive type definitions
- No `any` types in production code

### **Error Handling**
- Centralized error management
- User-friendly error messages
- Proper logging throughout

## 📖 Documentation

- **[Quick Start Guide](docs/QUICK_START.md)** - Get up and running in minutes
- **[Feature Development](docs/FEATURE_DEVELOPMENT.md)** - How to add new features
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Deploy to Vercel, VPS, or Docker
- **[Governance Document](docs/Nuxt%20Project%20Governance%20&%20Technical%20Architecture.md)** - Architecture guidelines

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### VPS Deployment
```bash
# Install dependencies
npm install --production

# Build and start
npm run build
npm start
```

### Docker
```bash
# Build and run
docker-compose up -d
```

## 🤝 Contributing

### Development Workflow
1. **Follow governance guidelines** in architecture document
2. **Create feature branch** from main
3. **Add domain logic** in `utils/domain/`
4. **Create TypeScript types** in `types/`
5. **Build components** following naming conventions
6. **Add configuration** in `config/app.ts`
7. **Test thoroughly** before merging
8. **Update documentation** as needed

### Code Standards
- **Components**: < 300 lines each
- **Functions**: < 50 lines with JSDoc
- **No console.* usage** - use logger utility
- **No `any` types** - use proper TypeScript
- **Domain functions**: 100% test coverage

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Support

- **Issues**: Create issues for bugs or feature requests
- **Discussions**: Use for questions and ideas
- **Documentation**: Check `/docs` for detailed guides
- **Architecture**: Follow governance document for development

---

**Built with ❤️ using Nuxt 4, Vue 3, and modern web technologies**
