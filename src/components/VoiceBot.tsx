import React, { useState, useEffect } from 'react';
import { Phone, PhoneCall, MessageSquare, Send, Clock, CheckCircle, AlertTriangle, User, ChevronDown, MapPin } from 'lucide-react';
import { CustomerData, DashboardData, ConversationStep, CustomerResponse } from '../types';
import { customerDatabase } from '../data/customers';

interface VoiceBotProps {
  onUpdateDashboard: (update: Partial<DashboardData>) => void;
  dashboardData: DashboardData;
}

const VoiceBot: React.FC<VoiceBotProps> = ({ onUpdateDashboard, dashboardData }) => {
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [conversation, setConversation] = useState<ConversationStep[]>([]);
  const [currentStep, setCurrentStep] = useState<string>('initial');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData>(customerDatabase[0]);
  const [customers, setCustomers] = useState<CustomerData[]>(customerDatabase);
  const [paymentSent, setPaymentSent] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  const messages = {
    initial: {
      english: `Hello ${selectedCustomer.name}, this is your EMI reminder call from TVS Credit. Your ${selectedCustomer.loanType} EMI of ₹${selectedCustomer.emiAmount} is due on ${selectedCustomer.dueDate}. Would you like to pay now, set a reminder, or speak with an agent?`,
      hindi: `नमस्ते ${selectedCustomer.name}, यह TVS Credit से आपकी EMI रिमाइंडर कॉल है। आपकी ${selectedCustomer.loanType} की ₹${selectedCustomer.emiAmount} की EMI ${selectedCustomer.dueDate} को देय है। क्या आप अभी भुगतान करना चाहते हैं, रिमाइंडर सेट करना चाहते हैं, या एजेंट से बात करना चाहते हैं?`,
      tamil: `வணக்கம் ${selectedCustomer.name}, இது TVS Credit இலிருந்து உங்கள் EMI நினைவூட்டல் அழைப்பு. உங்கள் ${selectedCustomer.loanType} EMI ₹${selectedCustomer.emiAmount} ${selectedCustomer.dueDate} அன்று செலுத்த வேண்டும். நீங்கள் இப்போது பணம் செலுத்த விரும்புகிறீர்களா, நினைவூட்டல் அமைக்க விரும்புகிறீர்களா, அல்லது ஏஜென்டுடன் பேச விரும்புகிறீர்களா?`
    },
    payNow: {
      english: "Excellent! We're sending you a secure UPI payment link to your mobile. Please say 'done' or press 1 once the payment is completed.",
      hindi: "शानदार! हम आपको एक सुरक्षित UPI लिंक आपके मोबाइल पर भेज रहे हैं। कृपया भुगतान पूरा होने के बाद 'done' बोलें या 1 दबाएं।",
      tamil: "அருமை! நாங்கள் உங்கள் மொபைலுக்கு பாதுகாப்பான UPI பேமென்ட் லிங்க் அனுப்புகிறோம். பேமென்ட் முடிந்ததும் 'done' என்று சொல்லுங்கள் அல்லது 1 ஐ அழுத்துங்கள்."
    },
    paymentConfirm: {
      english: "Thank you! Your payment has been received successfully. We've sent you a receipt via WhatsApp/SMS. Is there anything else I can help you with?",
      hindi: "धन्यवाद! आपकी पेमेंट सफलतापूर्वक प्राप्त हो गई है। हमने आपको व्हाट्सएप/SMS पर रसीद भेज दी है। क्या आपको कुछ और सहायता चाहिए?",
      tamil: "நன்றி! உங்கள் பேமென்ட் வெற்றிகரமாக பெறப்பட்டது. நாங்கள் உங்களுக்கு WhatsApp/SMS மூலம் ரசீது அனுப்பியுள்ளோம். வேறு ஏதாவது உதவி தேவையா?"
    },
    remindLater: {
      english: "Sure! When would you like me to remind you? I can call you back in 2 hours, tomorrow, or on a specific date.",
      hindi: "बिल्कुल! आप कब रिमाइंडर चाहते हैं? मैं आपको 2 घंटे बाद, कल, या किसी विशिष्ट तारीख पर वापस कॉल कर सकता हूं।",
      tamil: "நிச்சயமாக! எப்போது நினைவூட்ட வேண்டும்? நான் உங்களை 2 மணி நேரத்தில், நாளை, அல்லது குறிப்பிட்ட தேதியில் மீண்டும் அழைக்க முடியும்."
    },
    alreadyPaid: {
      english: "Thank you for letting me know. Could you please provide your payment reference number so I can verify this in our system?",
      hindi: "बताने के लिए धन्यवाद। कृपया अपना पेमेंट रेफरेंस नंबर बताएं ताकि मैं इसे हमारे सिस्टम में वेरिफाई कर सकूं।",
      tamil: "தெரிவித்ததற்கு நன்றி. உங்கள் பேமென்ட் ரெஃபரன்ஸ் எண்ணைக் கொடுக்க முடியுமா? நான் இதை எங்கள் சிஸ்டத்தில் சரிபார்க்க முடியும்."
    },
    needHelp: {
      english: "I understand you need assistance. I'm connecting you to our customer care team. Please hold on while I transfer your call.",
      hindi: "मैं समझता हूं कि आपको सहायता चाहिए। मैं आपको हमारी कस्टमर केयर टीम से जोड़ रहा हूं। कृपया प्रतीक्षा करें जब तक मैं आपकी कॉल ट्रांसफर करता हूं।",
      tamil: "உங்களுக்கு உதவி தேவை என்பதை நான் புரிந்துகொள்கிறேன். நான் உங்களை எங்கள் கஸ்டமர் கேர் டீமுடன் இணைக்கிறேன். நான் உங்கள் அழைப்பை மாற்றும் வரை காத்திருக்கவும்."
    }
  };

  const startCall = () => {
    setCallStatus('calling');
    // Update customer status
    setCustomers(prev => prev.map(c => 
      c.id === selectedCustomer.id ? { ...c, status: 'called' } : c
    ));
    setTimeout(() => {
      setCallStatus('connected');
      addBotMessage('initial');
      // Update dashboard - call initiated
      onUpdateDashboard({
        totalCalls: dashboardData.totalCalls + 1,
        languageStats: {
          ...dashboardData.languageStats,
          [selectedCustomer.preferredLanguage]: dashboardData.languageStats[selectedCustomer.preferredLanguage] + 1
        }
      });
    }, 2000);
  };

  const endCall = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setCallStatus('idle');
      setConversation([]);
      setCurrentStep('initial');
      setPaymentSent(false);
      setPaymentCompleted(false);
    }, 3000);
  };

  const addBotMessage = (messageKey: string) => {
    const message = messages[messageKey as keyof typeof messages];
    setConversation(prev => [...prev, {
      id: Date.now().toString(),
      speaker: 'bot',
      message: message[selectedCustomer.preferredLanguage],
      timestamp: new Date(),
      language: selectedCustomer.preferredLanguage
    }]);
  };

  const addCustomerMessage = (message: string) => {
    setConversation(prev => [...prev, {
      id: Date.now().toString(),
      speaker: 'customer',
      message,
      timestamp: new Date()
    }]);
  };

  const handleCustomerResponse = (response: CustomerResponse, customMessage?: string) => {
    if (customMessage) {
      addCustomerMessage(customMessage);
    }

    switch (response) {
      case 'pay-now':
        const payNowMessages = {
          english: 'I want to pay now',
          hindi: 'मैं अभी पेमेंट करना चाहता हूँ',
          tamil: 'நான் இப்போது பணம் செலுத்த விரும்புகிறேன்'
        };
        addCustomerMessage(payNowMessages[selectedCustomer.preferredLanguage]);
        setTimeout(() => {
          addBotMessage('payNow');
          setPaymentSent(true);
          onUpdateDashboard({
            payNowResponses: dashboardData.payNowResponses + 1
          });
        }, 1000);
        break;
      
      case 'remind-later':
        const remindMessages = {
          english: 'Please remind me later',
          hindi: 'मुझे बाद में रिमाइंड करें',
          tamil: 'தயவுசெய்து பின்னர் நினைவூட்டுங்கள்'
        };
        addCustomerMessage(remindMessages[selectedCustomer.preferredLanguage]);
        setTimeout(() => {
          addBotMessage('remindLater');
          onUpdateDashboard({
            remindLaterResponses: dashboardData.remindLaterResponses + 1
          });
        }, 1000);
        break;
      
      case 'already-paid':
        const alreadyPaidMessages = {
          english: 'I have already paid',
          hindi: 'मैंने पहले ही भुगतान कर दिया है',
          tamil: 'நான் ஏற்கனவே பணம் செலுத்திவிட்டேன்'
        };
        addCustomerMessage(alreadyPaidMessages[selectedCustomer.preferredLanguage]);
        setTimeout(() => {
          addBotMessage('alreadyPaid');
          onUpdateDashboard({
            alreadyPaidResponses: dashboardData.alreadyPaidResponses + 1
          });
        }, 1000);
        break;
      
      case 'need-help':
        const helpMessages = {
          english: 'I need help',
          hindi: 'मुझे सहायता चाहिए',
          tamil: 'எனக்கு உதவி தேவை'
        };
        addCustomerMessage(helpMessages[selectedCustomer.preferredLanguage]);
        setTimeout(() => {
          addBotMessage('needHelp');
          onUpdateDashboard({
            agentEscalations: dashboardData.agentEscalations + 1
          });
        }, 1000);
        break;
      
      case 'done':
        addCustomerMessage('Done');
        setTimeout(() => {
          addBotMessage('paymentConfirm');
          setPaymentCompleted(true);
          // Update customer status to paid
          setCustomers(prev => prev.map(c => 
            c.id === selectedCustomer.id ? { ...c, status: 'paid' } : c
          ));
          onUpdateDashboard({
            paymentsCollected: dashboardData.paymentsCollected + 1,
            totalAmount: dashboardData.totalAmount + selectedCustomer.emiAmount
          });
        }, 1000);
        break;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Customer Information */}
      <div className="lg:col-span-1">
        {/* Customer Selection */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Customer</h3>
          <div className="relative">
            <button
              onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-left flex items-center justify-between hover:bg-gray-100"
            >
              <div>
                <p className="font-medium text-gray-900">{selectedCustomer.name}</p>
                <p className="text-sm text-gray-500">{selectedCustomer.location} • {selectedCustomer.preferredLanguage}</p>
              </div>
              <ChevronDown className="h-5 w-5 text-gray-400" />
            </button>
            
            {showCustomerDropdown && (
              <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {customers.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => {
                      setSelectedCustomer(customer);
                      setShowCustomerDropdown(false);
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                      selectedCustomer.id === customer.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{customer.name}</p>
                        <p className="text-sm text-gray-500">{customer.location} • ₹{customer.emiAmount}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          customer.status === 'paid' ? 'bg-green-100 text-green-800' :
                          customer.status === 'called' ? 'bg-blue-100 text-blue-800' :
                          customer.status === 'escalated' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {customer.status}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {customer.preferredLanguage === 'hindi' ? 'हिं' : 
                           customer.preferredLanguage === 'tamil' ? 'த' : 'EN'}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2 text-blue-600" />
            Customer Information
          </h3>
          <div className="space-y-3">
            <div>
              <span className="text-sm text-gray-500">Name</span>
              <p className="font-medium text-gray-900">{selectedCustomer.name}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Phone</span>
              <p className="font-medium text-gray-900">{selectedCustomer.phoneNumber}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Location</span>
              <p className="font-medium text-gray-900 flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                {selectedCustomer.location}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Loan Type</span>
              <p className="font-medium text-gray-900">{selectedCustomer.loanType}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">EMI Amount</span>
              <p className="font-medium text-gray-900">₹{selectedCustomer.emiAmount}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Due Date</span>
              <p className="font-medium text-gray-900">{selectedCustomer.dueDate}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Preferred Language</span>
              <p className="font-medium text-gray-900 capitalize">
                {selectedCustomer.preferredLanguage === 'hindi' ? 'हिंदी (Hindi)' : 
                 selectedCustomer.preferredLanguage === 'tamil' ? 'தமிழ் (Tamil)' : 
                 'English'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Bot Interface */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow-sm">
          {/* Call Header */}
          <div className="border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-full ${
                  callStatus === 'connected' ? 'bg-green-100' : 
                  callStatus === 'calling' ? 'bg-yellow-100' : 'bg-gray-100'
                }`}>
                  <Phone className={`h-6 w-6 ${
                    callStatus === 'connected' ? 'text-green-600' : 
                    callStatus === 'calling' ? 'text-yellow-600' : 'text-gray-400'
                  }`} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">TVS Credit VoiceBot</h3>
                  <p className="text-sm text-gray-500">
                    {callStatus === 'idle' && 'Ready to call'}
                    {callStatus === 'calling' && 'Connecting...'}
                    {callStatus === 'connected' && `Connected - ${
                      selectedCustomer.preferredLanguage === 'hindi' ? 'हिंदी' : 
                      selectedCustomer.preferredLanguage === 'tamil' ? 'தமிழ்' : 
                      'English'
                    }`}
                    {callStatus === 'ended' && 'Call ended'}
                  </p>
                </div>
              </div>

              <div className="flex space-x-2">
                {callStatus === 'idle' && (
                  <button
                    onClick={startCall}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                  >
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Start Call
                  </button>
                )}
                {callStatus === 'connected' && (
                  <button
                    onClick={endCall}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    End Call
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Conversation Area */}
          <div className="h-96 overflow-y-auto p-6 space-y-4">
            {conversation.map((step) => (
              <div
                key={step.id}
                className={`flex ${step.speaker === 'bot' ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-3/4 p-3 rounded-lg ${
                  step.speaker === 'bot'
                    ? 'bg-blue-100 text-blue-900'
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <p className="text-sm leading-relaxed">{step.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {step.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}

            {/* Payment Link Simulation */}
            {paymentSent && !paymentCompleted && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-800">Payment link sent via SMS</span>
                </div>
                <div className="mt-2 text-sm text-green-700">
                  <p>📱 SMS to {selectedCustomer.phoneNumber}: "Pay your TVS Credit EMI securely: https://pay.tvscredit.com/upi/{selectedCustomer.id}"</p>
                  <p className="mt-1">💬 WhatsApp: "Click to pay your EMI: https://wa.me/pay/{selectedCustomer.id}"</p>
                </div>
              </div>
            )}
          </div>

          {/* Customer Response Options */}
          {callStatus === 'connected' && (
            <div className="border-t border-gray-200 p-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                {selectedCustomer.preferredLanguage === 'hindi' ? 'ग्राहक प्रतिक्रिया विकल्प:' : 
                 selectedCustomer.preferredLanguage === 'tamil' ? 'வாடிக்கையாளர் பதில் விருப்பங்கள்:' :
                 'Customer Response Options:'}
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  onClick={() => handleCustomerResponse('pay-now')}
                  className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700"
                >
                  💳 {selectedCustomer.preferredLanguage === 'hindi' ? 'अभी भुगतान करें' : 
                       selectedCustomer.preferredLanguage === 'tamil' ? 'இப்போது செலுத்துங்கள்' :
                       'Pay Now'}
                </button>
                <button
                  onClick={() => handleCustomerResponse('remind-later')}
                  className="bg-yellow-600 text-white px-3 py-2 rounded text-sm hover:bg-yellow-700"
                >
                  ⏰ {selectedCustomer.preferredLanguage === 'hindi' ? 'बाद में रिमाइंड करें' : 
                       selectedCustomer.preferredLanguage === 'tamil' ? 'பின்னர் நினைவூட்டு' :
                       'Remind Later'}
                </button>
                <button
                  onClick={() => handleCustomerResponse('already-paid')}
                  className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                >
                  ✅ {selectedCustomer.preferredLanguage === 'hindi' ? 'पहले ही भुगतान किया' : 
                       selectedCustomer.preferredLanguage === 'tamil' ? 'ஏற்கனவே செலுத்தப்பட்டது' :
                       'Already Paid'}
                </button>
                <button
                  onClick={() => handleCustomerResponse('need-help')}
                  className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700"
                >
                  🆘 {selectedCustomer.preferredLanguage === 'hindi' ? 'मदद चाहिए' : 
                       selectedCustomer.preferredLanguage === 'tamil' ? 'உதவி தேவை' :
                       'Need Help'}
                </button>
              </div>

              {paymentSent && !paymentCompleted && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleCustomerResponse('done')}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {selectedCustomer.preferredLanguage === 'hindi' ? 'भुगतान पूरा हुआ (Done)' : 
                     selectedCustomer.preferredLanguage === 'tamil' ? 'பேமென்ட் முடிந்தது (Done)' :
                     'Payment Done'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceBot;