import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import API from '../api';

// Connect to the backend Socket.io server
// In production, this should be an environment variable
const socket = io('http://localhost:5000');

const Chat = ({ roomId, currentUserName }) => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // 1. Fetch Chat History from Database
    const fetchHistory = async () => {
      try {
        const { data } = await API.get(`/messages/${roomId}`);
        setMessages(data.data);
      } catch (err) {
        console.error("Error fetching chat history:", err);
      }
    };
    fetchHistory();

    // 2. Join the Socket Room
    socket.emit("join_room", roomId);

    // 3. Listen for incoming live messages
    const messageListener = (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    };
    
    socket.on("receive_message", messageListener);

    // Cleanup when component unmounts
    return () => {
      socket.off("receive_message", messageListener);
    };
  }, [roomId]);

  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (currentMessage.trim() !== "") {
      const messageData = {
        room: roomId,
        senderName: currentUserName || "Anonymous Student", // fallback
        content: currentMessage,
        createdAt: new Date().toISOString(), // Mock timestamp for instant local update
      };

      // Emit to server
      socket.emit("send_message", messageData);

      // Add locally instantly so it feels blazing fast
      setMessages((prev) => [...prev, messageData]);
      setCurrentMessage("");
    }
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '400px', padding: '1rem' }}>
      <h3 style={{ color: 'var(--accent-secondary)', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
        Live Club Chat
      </h3>
      
      {/* Message History Window */}
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {messages.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '2rem' }}>No messages yet. Be the first to say hi!</p>
        ) : (
          messages.map((msg, index) => (
            <div key={index} style={{ 
              background: msg.senderName === currentUserName ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.05)',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              alignSelf: msg.senderName === currentUserName ? 'flex-end' : 'flex-start',
              maxWidth: '80%'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', display: 'block', marginBottom: '0.25rem' }}>{msg.senderName}</span>
              <span style={{ fontSize: '0.9rem' }}>{msg.content}</span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={sendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          className="input-field" 
          placeholder="Type a message..." 
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
          style={{ flex: 1, margin: 0 }}
        />
        <button type="submit" className="btn-primary" style={{ padding: '0 1.5rem' }}>Send</button>
      </form>
    </div>
  );
};

export default Chat;
