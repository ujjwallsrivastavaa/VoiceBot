import React, { useState } from 'react';
import { Phone, MessageCircle, BarChart3, Users, CreditCard, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import VoiceBot from './components/VoiceBot';
import Dashboard from './components/Dashboard';
import { DashboardData } from './types';

const initialDashboardData: DashboardData = {
  totalCalls: 0,
  payNowResponses: 0,
  remindLaterResponses: 0,
  alreadyPaidResponses: 0,
  agentEscalations: 0,
  paymentsCollected: 0,
  totalAmount: 0,
  languageStats: {
    english: 0,
    hindi: 0,
    tamil: 0
  }
};

function App() {
  const [activeTab, setActiveTab] = useState<'voicebot' | 'dashboard'>('voicebot');
  const [dashboardData, setDashboardData] = useState<DashboardData>(initialDashboardData);

  const updateDashboardData = (update: Partial<DashboardData>) => {
    setDashboardData(prev => ({
      ...prev,
      ...update,
      languageStats: {
        ...prev.languageStats,
        ...update.languageStats
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">TVS Credit</h1>
                <p className="text-sm text-gray-600">EMI VoiceBot System</p>
              </div>
            </div>
            
            <nav className="flex space-x-1">
              <button
                onClick={() => setActiveTab('voicebot')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'voicebot'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Phone className="h-4 w-4 inline-block mr-2" />
                VoiceBot
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="h-4 w-4 inline-block mr-2" />
                Dashboard
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'voicebot' && (
          <VoiceBot
            onUpdateDashboard={updateDashboardData}
            dashboardData={dashboardData}
          />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard data={dashboardData} />
        )}
      </main>
    </div>
  );
}

export default App;