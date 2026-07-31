import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { FaShare, FaUser } from 'react-icons/fa';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { getChatRequest, postMessageRequest } from '../../services/requests/Chats';
import { getMyStoresRequest, getStoreRequest } from '../../services/requests/stores';

export default function ChatPage() {
  const { storeId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (storeId) {
      fetchMessages(storeId);
      fetchStoreDetails(storeId);
    } else {
      fetchUserStores();
    }
  }, [storeId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchUserStores = async () => {
    getMyStoresRequest({
      setIsLoading: setLoading,
      onSuccess: (data) => {
        setStores(data.stores || []);
        if (data.stores?.length > 0 && !storeId) {
          // Auto-select first store if none selected
          setSelectedStore(data.stores[0]);
          fetchMessages(data.stores[0].id);
        }
      },
      onFailure: (error) => {
        console.error('Failed to fetch stores:', error?.data?.message);
      },
    })
  };

  const fetchStoreDetails = async (id) => {
    getStoreRequest({
      id,
      onSuccess: (data) => {
        setSelectedStore(data.store);
      },
      onFailure: (error) => {
        console.error('Failed to fetch store:', error.data.message);
      }
    });
  };

  const fetchMessages = (id) => {
    getChatRequest({
      id,
      setIsLoading: setLoading,
      onSuccess: (data) => setMessages(data.messages || []),
      onFailure: (error) =>
        console.error('Failed to fetch messages:', error.data.message)
    })
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedStore) return;

    postMessageRequest({
      id: selectedStore.id,
      body: {
        message: newMessage.trim()
      },
      setIsLoading: setSending,
      onSuccess: (_) => {
        setNewMessage('');
        // Refresh messages
        toast.success('Message sent!');
        fetchMessages(selectedStore.id);
      },
      onFailure: (error) => {
        toast.error(error?.data?.message || 'Failed to send message');
      }
    })

  };

  const handleStoreSelect = (store) => {
    setSelectedStore(store);
    fetchMessages(store.id);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="chat-page">
      <div className="chat-container">
        {/* Sidebar */}
        <div className="chat-sidebar">
          <h3 className="chat-sidebar-title">Your Stores</h3>
          {stores.length > 0 ? (
            <div className="chat-store-list">
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => handleStoreSelect(store)}
                  className={`chat-store-item ${selectedStore?.id === store.id ? 'active' : ''}`}
                >
                  <div className="chat-store-avatar">
                    {store.name.charAt(0)}
                  </div>
                  <div className="chat-store-info">
                    <div className="chat-store-name">{store.name}</div>
                    <div className="chat-store-type">{store.store_type}</div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="chat-no-stores">You don't have any stores yet</p>
          )}
        </div>

        {/* Chat Area */}
        <div className="chat-area">
          {selectedStore ? (
            <>
              <div className="chat-header">
                <div className="chat-header-info">
                  <div className="chat-header-avatar">
                    {selectedStore.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="chat-header-name">{selectedStore.name}</h3>
                    <p className="chat-header-type">{selectedStore.store_type}</p>
                  </div>
                </div>
              </div>

              <div className="chat-messages">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`chat-message ${msg.sender_type === 'store_owner' ? 'sent' : 'received'}`}
                    >
                      <div className="chat-message-content">
                        <p>{msg.message}</p>
                        <span className="chat-message-time">
                          {new Date(msg.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="chat-empty">
                    <p>No messages yet. Start a conversation!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="chat-input-form">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="chat-input"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="chat-send-btn"
                >
                  <FaSend />
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty-state">
              <FaUser className="chat-empty-icon" />
              <p>Select a store to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}