import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const ChatBot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your travel assistant. I can help you with travel questions, destination recommendations, best times to visit places, and more. What would you like to know?',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Predefined responses for demo purposes
  const responses: { [key: string]: string } = {
    'best time to visit paris': 'The best time to visit Paris is during spring (April-June) and fall (October-November) when the weather is mild and crowds are smaller. Summer can be crowded but offers long days and outdoor activities.',
    'what to do in tokyo': 'Tokyo offers incredible experiences! Visit the historic Senso-ji Temple, explore the vibrant Shibuya district, experience traditional culture in Asakusa, enjoy world-class dining, and don\'t miss the view from Tokyo Skytree.',
    'travel budget': 'Travel budgets vary greatly by destination and travel style. Europe averages $100-200/day for mid-range travel, Southeast Asia $30-80/day, and Japan $80-150/day. Consider accommodation, food, transport, and activities.',
    'packing tips': 'Pack light and smart! Bring versatile clothing, comfortable walking shoes, travel documents in a waterproof case, portable chargers, basic medical supplies, and research local customs for appropriate attire.',
    'travel insurance': 'Travel insurance is highly recommended! It covers medical emergencies, trip cancellations, lost luggage, and more. Compare policies based on your destination, activities, and coverage needs.',
    'currency exchange': 'Best practices for currency: Use ATMs for better rates, notify your bank of travel plans, keep some cash for small vendors, use credit cards with no foreign transaction fees, and avoid airport exchange counters.',
    'language barrier': 'Overcome language barriers with: translation apps (Google Translate), learning basic phrases, using visual aids/gestures, staying patient and friendly, and seeking help from younger locals who often speak English.',
    'default': 'That\'s a great question! For specific travel advice, I recommend checking with local tourism boards or travel guides. You can also browse our experiences to connect with local hosts who can provide expert insights!'
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for keywords in the message
    for (const [key, response] of Object.entries(responses)) {
      if (key !== 'default' && lowerMessage.includes(key)) {
        return response;
      }
    }
    
    // Check for common travel-related keywords
    if (lowerMessage.includes('weather') || lowerMessage.includes('climate')) {
      return 'Weather can greatly impact your travel experience! Check seasonal patterns for your destination, pack appropriate clothing, and consider travel insurance for weather-related disruptions. What destination are you curious about?';
    }
    
    if (lowerMessage.includes('visa') || lowerMessage.includes('passport')) {
      return 'Visa requirements vary by nationality and destination. Check your government\'s travel website for current requirements. Ensure your passport has at least 6 months validity and blank pages for stamps.';
    }
    
    if (lowerMessage.includes('safety') || lowerMessage.includes('safe')) {
      return 'Travel safety is important! Research your destination, register with your embassy, share itineraries with family, keep copies of documents, trust your instincts, and stay aware of your surroundings.';
    }
    
    if (lowerMessage.includes('food') || lowerMessage.includes('eat')) {
      return 'Food is one of the best parts of travel! Try local specialties, eat where locals eat, be cautious with street food if you have a sensitive stomach, stay hydrated, and don\'t miss our food experiences with local hosts!';
    }
    
    if (lowerMessage.includes('accommodation') || lowerMessage.includes('hotel')) {
      return 'Choose accommodation based on your priorities: location, budget, amenities, and experience type. Consider hotels for service, hostels for budget/social aspects, Airbnb for local living, or unique stays for memorable experiences.';
    }
    
    if (lowerMessage.includes('transportation') || lowerMessage.includes('transport')) {
      return 'Transportation options vary by destination: public transit in cities, rental cars for flexibility, trains for scenic routes, domestic flights for long distances. Research local transportation apps and consider travel passes.';
    }
    
    // Default response
    return responses.default;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot thinking time
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateBotResponse(inputValue),
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Travel Assistant</h1>
          <p className="text-xl text-gray-600">Get instant answers to your travel questions</p>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl shadow-lg h-[600px] flex flex-col">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">Travel Bot</h3>
                <p className="text-blue-100 text-sm">Always here to help</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-start space-x-3 ${
                    message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {/* Typing Indicator */}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start space-x-3"
              >
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-gray-600" />
                </div>
                <div className="bg-gray-100 px-4 py-3 rounded-2xl">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-6 border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="flex space-x-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything about travel..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isTyping}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            'Best time to visit Paris',
            'What to do in Tokyo',
            'Travel budget tips',
            'Packing tips',
            'Travel insurance advice',
            'Currency exchange tips'
          ].map((question, index) => (
            <motion.button
              key={question}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              onClick={() => setInputValue(question)}
              className="p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-left border border-gray-200 hover:border-blue-300"
            >
              <div className="flex items-center space-x-2 text-blue-600">
                <MessageCircle className="w-4 h-4" />
                <span className="font-medium text-sm">{question}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatBot;