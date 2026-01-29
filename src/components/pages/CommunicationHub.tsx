import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Phone,
  Bell,
  Users,
  Search,
  Plus,
  Archive
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/badge';
import { Message, Customer, Employee } from '../../types';
import { mockMessages, mockCustomers, mockEmployees } from '../../data/mockData';

const CommunicationHub: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [customers] = useState<Customer[]>(mockCustomers);
  const [employees] = useState<Employee[]>(mockEmployees);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [newMessage, setNewMessage] = useState({
    recipientId: '',
    subject: '',
    content: '',
    type: 'internal' as const
  });

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || message.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getSenderName = (senderId: string) => {
    if (senderId === 'system') return 'System';
    const employee = employees.find(emp => emp.id === senderId);
    const customer = customers.find(cust => cust.id === senderId);
    return employee?.name || customer?.name || 'Unknown';
  };

  const handleSendMessage = () => {
    const message: Message = {
      id: Date.now().toString(),
      senderId: '1', // Current user
      recipientId: newMessage.recipientId,
      subject: newMessage.subject,
      content: newMessage.content,
      timestamp: new Date().toISOString(),
      isRead: false,
      type: newMessage.type
    };

    setMessages([message, ...messages]);
    setNewMessage({ recipientId: '', subject: '', content: '', type: 'internal' });
    setIsComposeOpen(false);
  };

  const markAsRead = (messageId: string) => {
    setMessages(messages.map(msg =>
      msg.id === messageId ? { ...msg, isRead: true } : msg
    ));
  };

  const unreadCount = messages.filter(msg => !msg.isRead).length;

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Communication Hub</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage internal messages and customer communications
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white dark:bg-gray-900 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
            <Bell className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300">{unreadCount} unread</span>
          </div>
          <button
            onClick={() => setIsComposeOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Compose
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Messages', value: messages.length, icon: MessageSquare, color: 'blue' },
          { label: 'Unread', value: unreadCount, icon: Bell, color: 'yellow' },
          { label: 'Internal', value: messages.filter(m => m.type === 'internal').length, icon: Users, color: 'green' },
          { label: 'Customer', value: messages.filter(m => m.type === 'customer').length, icon: Phone, color: 'purple' },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/40`}>
                  <Icon className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
          >
            <option value="all">All Messages</option>
            <option value="internal">Internal</option>
            <option value="customer">Customer</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message List */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Messages</h3>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
            {filteredMessages.map((message) => (
              <div
                key={message.id}
                onClick={() => {
                  setSelectedMessage(message);
                  if (!message.isRead) markAsRead(message.id);
                }}
                className={`p-4 cursor-pointer transition-colors ${!message.isRead
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className={`text-sm ${!message.isRead
                    ? 'font-semibold text-gray-900 dark:text-white'
                    : 'font-medium text-gray-900 dark:text-white'
                    }`}>
                    {message.subject}
                  </h4>
                  <Badge
                    variant={
                      message.type === 'internal' ? 'info' :
                        message.type === 'customer' ? 'success' : 'warning'
                    }
                  >
                    {message.type}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  From: {getSenderName(message.senderId)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {message.content}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  {new Date(message.timestamp).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Message Details</h3>
          </div>
          <div className="p-6">
            {selectedMessage ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedMessage.subject}
                  </h4>
                  <Badge
                    variant={
                      selectedMessage.type === 'internal' ? 'info' :
                        selectedMessage.type === 'customer' ? 'success' : 'warning'
                    }
                  >
                    {selectedMessage.type}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <p><strong>From:</strong> {getSenderName(selectedMessage.senderId)}</p>
                  <p><strong>Date:</strong> {new Date(selectedMessage.timestamp).toLocaleString()}</p>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                    {selectedMessage.content}
                  </p>
                </div>
                <div className="flex space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                    Reply
                  </button>
                  <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    Forward
                  </button>
                  <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Archive className="w-4 h-4 mx-auto" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Select a Message</h4>
                <p className="text-gray-600 dark:text-gray-400">Choose a message from the list to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compose Message Modal */}
      <Modal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        title="Compose Message"
        size="lg"
      >
        <div className="space-y-4 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Recipient
              </label>
              <select
                value={newMessage.recipientId}
                onChange={(e) => setNewMessage({ ...newMessage, recipientId: e.target.value })}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
              >
                <option value="">Select Recipient</option>
                <optgroup label="Employees" className="text-gray-900 dark:text-white">
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id} className="text-gray-900 dark:text-white">
                      {emp.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Customers" className="text-gray-900 dark:text-white">
                  {customers.map(cust => (
                    <option key={cust.id} value={cust.id} className="text-gray-900 dark:text-white">
                      {cust.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type
              </label>
              <select
                value={newMessage.type}
                onChange={(e) => setNewMessage({ ...newMessage, type: e.target.value as never })}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
              >
                <option value="internal">Internal</option>
                <option value="customer">Customer</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Subject
            </label>
            <input
              type="text"
              value={newMessage.subject}
              onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Enter subject"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Message
            </label>
            <textarea
              rows={6}
              value={newMessage.content}
              onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Type your message here..."
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={() => setIsComposeOpen(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSendMessage}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CommunicationHub;