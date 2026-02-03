import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getConversations, getMessages, sendMessage, startConversation } from '../services/messages';
import { Send, User, MessageSquare, Loader } from 'lucide-react';

const Messages = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    // Fetch conversations when user changes
    useEffect(() => {
        if (user) {
            fetchConversations();
        }
    }, [user]);

    // Fetch messages when active conversation changes
    useEffect(() => {
        if (activeConversation) {
            fetchMessages(activeConversation.id);
            const interval = setInterval(() => {
                fetchMessages(activeConversation.id);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [activeConversation]);

    // Scroll to bottom on new messages
    useEffect(() => {
        scrollToBottom();
    }, [messages]);



    const fetchConversations = async () => {
        try {
            const data = await getConversations(user.uid);
            // Map MongoDB _id to id for frontend compatibility
            const mapped = data.map(conv => ({
                ...conv,
                id: conv._id || conv.id
            }));
            setConversations(mapped);
            if (mapped.length > 0 && !activeConversation) {
                // Optionally select first conversation
                // setActiveConversation(mapped[0]);
            }
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        } finally {
            setLoading(false);
        }
    };

    // ... later in render, replace inline grid style with className
    // Change the outer glass-panel div to use className="messages-grid"

    const fetchMessages = async (convId) => {
        try {
            const data = await getMessages(convId);
            setMessages(data);
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConversation) return;

        try {
            await sendMessage(activeConversation.id, user.uid, newMessage);
            setNewMessage('');
            fetchMessages(activeConversation.id); // Immediate update
            fetchConversations(); // Update last message in sidebar
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const getOtherParticipant = (conversation) => {
        const otherId = conversation.participants.find(p => p !== user.uid);
        return conversation.participantDetails[otherId] || { name: 'Unknown User', photo: null, uid: otherId };
    };



    if (loading) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}><Loader className="animate-spin" /></div>;

    return (
        <div className="container" style={{ padding: '2rem 0', height: 'calc(100vh - 80px)' }}>
            <div className="glass-panel messages-grid">

                {/* Sidebar: Conversations List */}
                <div style={{ borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                        <h2 style={{ fontSize: '1.25rem' }}>Messages</h2>
                    </div>
                    {/* New Conversation Button */}
                    <div style={{ padding: '0 1.5rem 1rem' }}> {/* Added a div for padding around the button */}
                        <button onClick={async () => {
                            // Hardcoded other user for demo purposes
                            const otherUser = {
                                uid: 'seed_user_2',
                                displayName: 'Priya Sharma',
                                photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya'
                            };
                            try {
                                const convId = await startConversation(user.uid, otherUser);
                                // Refresh conversations list
                                await fetchConversations();
                                // Set active conversation to the new one
                                const newConvList = await getConversations(user.uid);
                                const created = newConvList.find(c => c._id === convId || c.id === convId);
                                if (created) setActiveConversation(created);
                            } catch (e) {
                                console.error('Failed to start conversation', e);
                            }
                        }} className="btn btn-primary" style={{ width: '100%' }}>
                            New Conversation
                        </button>
                    </div>
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        {conversations.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No conversations yet.
                            </div>
                        ) : (
                            conversations.map(conv => {
                                const otherUser = getOtherParticipant(conv);
                                return (
                                    <div
                                        key={conv.id}
                                        onClick={() => setActiveConversation(conv)}
                                        style={{
                                            padding: '1rem 1.5rem',
                                            cursor: 'pointer',
                                            background: activeConversation?.id === conv.id ? 'var(--surface-hover)' : 'transparent',
                                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            transition: 'background 0.2s',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <img
                                                src={otherUser.photo}
                                                alt={otherUser.name}
                                                style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                                            />
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{otherUser.name}</div>
                                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {conv.lastMessage}
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Main: Chat Window */}
                <div style={{ display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.2)' }}>
                    {activeConversation ? (
                        <>
                            {/* Chat Header */}
                            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <img
                                    src={getOtherParticipant(activeConversation).photo}
                                    alt={getOtherParticipant(activeConversation).name}
                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                />
                                <h3 style={{ fontSize: '1.1rem' }}>{getOtherParticipant(activeConversation).name}</h3>
                            </div>

                            {/* Messages Area */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {messages.map((msg) => {
                                    const isMe = msg.senderId === user.uid;
                                    return (
                                        <div key={msg.id} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                                            <div style={{
                                                padding: '0.75rem 1rem',
                                                borderRadius: '1rem',
                                                borderBottomRightRadius: isMe ? '0.25rem' : '1rem',
                                                borderBottomLeftRadius: isMe ? '1rem' : '0.25rem',
                                                background: isMe ? 'var(--primary)' : 'var(--surface-hover)',
                                                color: 'white',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                            }}>
                                                {msg.text}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', textAlign: isMe ? 'right' : 'left' }}>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.5)' }}>
                                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '1rem' }}>
                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        style={{ flex: 1, padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'white' }}
                                    />
                                    <button type="submit" className="btn btn-primary" style={{ padding: '0 1.25rem' }}>
                                        <Send size={20} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            <MessageSquare size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>Select a conversation to start chatting</p>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default Messages;
