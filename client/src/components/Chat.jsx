import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import API from '../api';

// Connect to the backend Socket.io server
const socket = io('http://localhost:5000');

const Chat = ({ roomId, currentUserName, isMember, lockedMessage }) => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [attendancePrompt, setAttendancePrompt] = useState(null); // { eventId, attendanceToken }
  const [attendanceStatus, setAttendanceStatus] = useState(''); // success / error message
  const [onlineUsers, setOnlineUsers] = useState([]); // Array of {socketId, userName}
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

    // 2. Join the Socket Room with User Info
    const storedUser = localStorage.getItem('user');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;

    socket.emit("join_room", { 
      room: roomId, 
      userName: currentUserName || "Anonymous Student",
      userId: currentUser?._id // Add unique ID for deduplication
    });

    // 3. Listen for incoming live messages
    const messageListener = (newMessage) => {
      console.log(`📨 LIVE MESSAGE RECEIVED!`);
      console.log(`   Incoming Room: ${newMessage.room}`);
      console.log(`   Browser Room:  ${roomId}`);
      
      if (String(newMessage.room) === String(roomId)) {
        setMessages((prev) => [...prev, newMessage]);
      } else {
        console.warn("⚠️ Message ignored: Room IDs do not match!");
      }
    };

    // 4. Listen for admin attendance broadcast
    const attendanceListener = (data) => {
      console.log("🎯 ATTENDANCE PROMPT RECEIVED:", data);
      setAttendancePrompt(data);
      setAttendanceStatus('');
    };

    // 5. Listen for user list updates
    const userListListener = (users) => {
      console.log("👥 ONLINE USERS UPDATED:", users);
      setOnlineUsers(users);
    };

    socket.on("receive_message", messageListener);
    socket.on("receive_attendance_prompt", attendanceListener);
    socket.on("update_user_list", userListListener);
    
    socket.on("connect", () => console.log("✅ SOCKET CONNECTED:", socket.id));
    socket.on("connect_error", (err) => console.error("❌ SOCKET CONNECTION ERROR:", err));

    // Cleanup when component unmounts
    return () => {
      socket.off("receive_message", messageListener);
      socket.off("receive_attendance_prompt", attendanceListener);
      socket.off("update_user_list", userListListener);
    };
  }, [roomId, currentUserName]);

  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (currentMessage.trim() !== "") {
      const messageData = {
        room: roomId,
        senderName: currentUserName || "Anonymous Student",
        content: currentMessage,
        createdAt: new Date().toISOString(),
      };

      socket.emit("send_message", messageData);
      setMessages((prev) => [...prev, messageData]);
      setCurrentMessage("");
    }
  };

  const handleVerifyAttendance = async () => {
    if (!attendancePrompt) return;
    try {
      await API.post(`/events/${attendancePrompt.eventId}/attend`, {
        attendanceToken: attendancePrompt.attendanceToken
      });
      setAttendanceStatus('success');
      setAttendancePrompt(null); // Hide the button after success
    } catch (err) {
      setAttendanceStatus(err.response?.data?.error || 'Verification failed.');
    }
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '450px', padding: '1rem', position: 'relative', overflow: 'hidden' }}>
      
      {/* Locked State Overlay */}
      {!isMember && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(15, 16, 22, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '2rem'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
          <h3 style={{ color: '#fff', marginBottom: '0.5rem' }}>Chat is Locked</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            {lockedMessage || "Only approved members of this club can see and participate in the live conversation."}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
            {lockedMessage ? "RSVP now to unlock!" : "Join the club and wait for admin approval to unlock!"}
          </p>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
        <h3 style={{ color: 'var(--accent-secondary)', margin: 0 }}>Live Chat</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4dff88', display: 'inline-block', boxShadow: '0 0 5px #4dff88' }}></span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{onlineUsers.length} Online</span>
        </div>
      </div>

      {/* Online Users Horizontal List */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '0.5rem' }} className="no-scrollbar">
        {onlineUsers.map((user, i) => (
          <div key={i} style={{ 
            fontSize: '0.7rem', 
            background: 'rgba(255,255,255,0.05)', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '12px', 
            whiteSpace: 'nowrap',
            border: '1px solid rgba(255,255,255,0.1)',
            color: user.userName === currentUserName ? 'var(--accent-primary)' : 'var(--text-secondary)'
          }}>
            {user.userName === currentUserName ? 'You' : user.userName}
          </div>
        ))}
      </div>

      {/* Attendance Success Banner */}
      {attendanceStatus === 'success' && (
        <div style={{ background: 'rgba(77,255,136,0.15)', border: '1px solid #4dff88', borderRadius: '8px', padding: '0.75rem', marginBottom: '0.75rem', textAlign: 'center' }}>
          <span style={{ color: '#4dff88', fontWeight: 600 }}>✅ Attendance Verified! You're marked present.</span>
        </div>
      )}

      {/* Magic Attendance Button — only appears when admin broadcasts */}
      {attendancePrompt && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(255,71,102,0.2), rgba(59,130,246,0.2))',
          border: '2px solid var(--accent-primary)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '0.75rem',
          textAlign: 'center',
          animation: 'pulse 1.5s infinite'
        }}>
          <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>🎯 Attendance is now LIVE!</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>Tap below to mark your presence</p>
          <button
            onClick={handleVerifyAttendance}
            className="btn-primary"
            style={{ width: '100%', padding: '0.75rem', fontWeight: 700, fontSize: '1rem', letterSpacing: '0.05em' }}
          >
            ✅ VERIFY ATTENDANCE
          </button>
        </div>
      )}

      {/* Error message if attendance fails */}
      {attendanceStatus && attendanceStatus !== 'success' && (
        <p style={{ color: '#ff4d4d', fontSize: '0.85rem', textAlign: 'center', marginBottom: '0.5rem' }}>{attendanceStatus}</p>
      )}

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
