<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
    <!-- Navigation -->
    <nav class="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20 sticky top-0 z-50 p-3">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex items-center space-x-2 spce-y-3">
              <img src="/public/logo.jpg" alt="Logo" class="size-16 rounded-full"/>
              <!-- <div class="size-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span class="text-gray-50 transform text-3xl">A</span>
              </div> -->
              <div>
              <div class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                NuxtAuth Starter
              </div>
              <div class="text-md text-gey-200">
              A modern starter template with authentication
              </div>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <NuxtLink to="/login" class="text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200">
              Sign in
            </NuxtLink>
            <NuxtLink to="/signup" class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              Get started
            </NuxtLink>
          </div>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <section class="relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div class="text-center">
          <div class="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-8">
            <IconSparkles class="h-4 w-4 mr-2" />
            AI-Powered Investment Platform
            
          </div>
          <!-- <div class="flex flex-col justify-center items-center mb-8 m-auto space-y-2">
            <img src="/public/image.jpg" alt="Logo" class="size-24"/>
             <div class="text-md text-gey-200">
              A fresh start in finance
              </div>
            </div> -->

        
              
             
        
          
          <h1 class="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6">
            Build Your
            <span class="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Financial Freedom
            </span>
          </h1>
          
          <p class="text-xl sm:text-2xl text-gray-600 max-w-4xl mx-auto mb-10 leading-relaxed">
            Transform your investments into a sustainable income stream. Track dividends, manage expenses, and let AI guide you to financial independence.
          </p>
          
          <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <NuxtLink to="/signup" class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:-translate-y-1">
              Start Your Journey Free
            </NuxtLink>
            <button class="flex items-center text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200">
              <IconPlay class="h-5 w-5 mr-2" />
              Watch Demo
            </button>
          </div>
          
          <div class="mt-12 flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div class="flex items-center">
              <IconCheck class="h-4 w-4 text-green-500 mr-2" />
              No credit card required
            </div>
            <div class="flex items-center">
              <IconCheck class="h-4 w-4 text-green-500 mr-2" />
              Free forever plan
            </div>
            <div class="flex items-center">
              <IconCheck class="h-4 w-4 text-green-500 mr-2" />
              AI-powered insights
            </div>
          </div>
        </div>
      </div>
      
      <!-- Floating Elements -->
      <div class="absolute top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
      <div class="absolute top-40 right-20 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
      <div class="absolute bottom-20 left-1/4 w-12 h-12 bg-indigo-200 rounded-full opacity-20 animate-pulse delay-2000"></div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-white/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-gray-900 mb-4">
            Everything You Need to Build Wealth
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            From tracking your first dividend to building a portfolio that covers all your expenses
          </p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <!-- Stock Holdings Management -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div class="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mb-6">
              <IconBriefcase class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Manage Stock Holdings</h3>
            <p class="text-gray-600 mb-4">
              One place to track and oversee your investments. Plan for future growth and create recurring income streams.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Portfolio tracking
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Performance analytics
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Growth planning
              </li>
            </ul>
          </div>

          <!-- AI Stock Recommendations -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6">
              <IconBrain class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">AI Stock Recommendations</h3>
            <p class="text-gray-600 mb-4">
              Get personalized stock recommendations to cover your recurring expenses with AI-powered analysis.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Smart recommendations
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Expense coverage analysis
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Risk assessment
              </li>
            </ul>
          </div>

          <!-- Dividend Tracking -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div class="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mb-6">
              <IconBarChart class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Monitor Dividends</h3>
            <p class="text-gray-600 mb-4">
              Track dividend income from your stock portfolio and monitor your progress toward financial independence.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Real-time tracking
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Income projections
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Coverage analysis
              </li>
            </ul>
          </div>

          <!-- Expense Management -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div class="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl flex items-center justify-center mb-6">
              <IconDollarSign class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Track Expenses</h3>
            <p class="text-gray-600 mb-4">
              Manage recurring expenses and categorize them by priority to understand your financial needs.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Expense categorization
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Priority management
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Budget tracking
              </li>
            </ul>
          </div>

          <!-- Coverage Plans -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div class="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-6">
              <IconTarget class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Coverage Plans</h3>
            <p class="text-gray-600 mb-4">
              Create investment plans to reach full expense coverage and achieve financial independence.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Goal setting
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Progress tracking
              </li>
              <li class="flex items-center">
                <IconCheck class="h-4 w-4 text-green-500 mr-2" />
                Strategy optimization
              </li>
            </ul>
          </div>

          <!-- Coming Soon Features -->
          <div class="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-2xl shadow-xl border border-gray-200 relative overflow-hidden">
            <div class="absolute top-4 right-4">
              <span class="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                Coming Soon
              </span>
            </div>
            <div class="w-16 h-16 bg-gradient-to-r from-gray-400 to-gray-500 rounded-2xl flex items-center justify-center mb-6">
              <IconFileText class="h-8 w-8 text-white" />
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-4">Advanced Analytics</h3>
            <p class="text-gray-600 mb-4">
              Income/expense tracking, monthly balance sheets, and comprehensive cash flow management reports.
            </p>
            <ul class="text-sm text-gray-500 space-y-2">
              <li class="flex items-center">
                <IconClock class="h-4 w-4 text-gray-400 mr-2" />
                Income tracking
              </li>
              <li class="flex items-center">
                <IconClock class="h-4 w-4 text-gray-400 mr-2" />
                Balance sheets
              </li>
              <li class="flex items-center">
                <IconClock class="h-4 w-4 text-gray-400 mr-2" />
                Cash flow reports
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Pricing Section -->
    <section class="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            Start free and scale as you grow. All plans include core features with no hidden fees.
          </p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <!-- Free Plan -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 relative">
            <div class="text-center">
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Free</h3>
              <div class="mb-6">
                <span class="text-4xl font-bold text-gray-900">$0</span>
                <span class="text-gray-600">/month</span>
              </div>
              <p class="text-gray-600 mb-8">Perfect for getting started with investment tracking</p>
              
              <ul class="space-y-4 mb-8 text-left">
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Up to 10 portfolios</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Up to 50 holdings</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Basic dividend tracking</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Expense management</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Basic reports</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Community support</span>
                </li>
              </ul>
              
              <NuxtLink to="/signup" class="w-full bg-gray-900 text-white py-3 px-6 rounded-xl font-semibold hover:bg-gray-800 transition-colors duration-200 block text-center">
                Get Started Free
              </NuxtLink>
            </div>
          </div>

          <!-- Pro Plan -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border-2 border-blue-500 relative transform scale-105">
            <div class="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span class="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>
            <div class="text-center">
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Pro</h3>
              <div class="mb-6">
                <span class="text-4xl font-bold text-gray-900">$19</span>
                <span class="text-gray-600">/month</span>
              </div>
              <p class="text-gray-600 mb-8">For serious investors building wealth</p>
              
              <ul class="space-y-4 mb-8 text-left">
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Unlimited portfolios</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Unlimited holdings</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>AI stock recommendations</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Advanced analytics</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Portfolio optimization</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Priority support</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Export capabilities</span>
                </li>
              </ul>
              
              <NuxtLink to="/signup" class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 block text-center shadow-lg hover:shadow-xl">
                Start Pro Trial
              </NuxtLink>
            </div>
          </div>

          <!-- Max Plan -->
          <div class="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20 relative">
            <div class="text-center">
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Max</h3>
              <div class="mb-6">
                <span class="text-4xl font-bold text-gray-900">$49</span>
                <span class="text-gray-600">/month</span>
              </div>
              <p class="text-gray-600 mb-8">For professional investors and advisors</p>
              
              <ul class="space-y-4 mb-8 text-left">
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Everything in Pro</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Multi-account management</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Advanced AI insights</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Custom reporting</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>API access</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>White-label options</span>
                </li>
                <li class="flex items-center">
                  <IconCheck class="h-5 w-5 text-green-500 mr-3" />
                  <span>Dedicated support</span>
                </li>
              </ul>
              
              <NuxtLink to="/signup" class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200 block text-center shadow-lg hover:shadow-xl">
                Start Max Trial
              </NuxtLink>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-12">
          <p class="text-gray-600 mb-4">All plans include a 14-day free trial. No credit card required.</p>
          <div class="flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div class="flex items-center">
              <IconShield class="h-4 w-4 text-green-500 mr-2" />
              Secure & encrypted
            </div>
            <div class="flex items-center">
              <IconRefreshCw class="h-4 w-4 text-green-500 mr-2" />
              Cancel anytime
            </div>
            <div class="flex items-center">
              <IconHeadphones class="h-4 w-4 text-green-500 mr-2" />
              24/7 support
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
      <div class="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
        <h2 class="text-4xl font-bold text-white mb-6">
          Ready to Build Your Financial Future?
        </h2>
        <p class="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
          Join thousands of investors who are already on their path to financial independence. Start tracking your progress today.
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/signup" class="bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-xl">
            Start Free Today
          </NuxtLink>
          <button class="border-2 border-white text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200">
            Schedule Demo
          </button>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="col-span-1 md:col-span-2">
            <div class="flex items-center space-x-2 mb-4">
              <div class="h-8 w-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <IconTrendingUp class="h-5 w-5 text-white" />
              </div>
              <span class="text-xl font-bold">InvestFlow</span>
            </div>
            <p class="text-gray-400 mb-4 max-w-md">
              The smartest way to track your investments and build sustainable income streams for financial independence.
            </p>
            <div class="flex space-x-4">
              <IconTwitter class="h-6 w-6 text-gray-400 hover:text-white cursor-pointer transition-colors duration-200" />
              <IconLinkedin class="h-6 w-6 text-gray-400 hover:text-white cursor-pointer transition-colors duration-200" />
              <IconGithub class="h-6 w-6 text-gray-400 hover:text-white cursor-pointer transition-colors duration-200" />
            </div>
          </div>
          
          <div>
            <h3 class="text-lg font-semibold mb-4">Product</h3>
            <ul class="space-y-2 text-gray-400">
              <li><a href="#" class="hover:text-white transition-colors duration-200">Features</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">Pricing</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">API</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">Integrations</a></li>
            </ul>
          </div>
          
          <div>
            <h3 class="text-lg font-semibold mb-4">Support</h3>
            <ul class="space-y-2 text-gray-400">
              <li><a href="#" class="hover:text-white transition-colors duration-200">Help Center</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">Contact Us</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">Status</a></li>
              <li><a href="#" class="hover:text-white transition-colors duration-200">Community</a></li>
            </ul>
          </div>
        </div>
        
        <div class="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 InvestFlow. All rights reserved.</p>
        </div>
      </div>
    </footer>
  </div>
</template>
<script setup lang="ts">
definePageMeta({
  layout: 'full'
});
</script>
