// src/components/CallOverlay.jsx
import React, { useEffect, useRef, useState } from 'react';
import SimplePeer from 'simple-peer';
import { useSocket } from '../context/SocketContext';

const CallOverlay = ({ conversationId, isCaller, remoteUserId, onClose }) => {
    const socket = useSocket();
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const [peer, setPeer] = useState(null);
    const [localStream, setLocalStream] = useState(null);

    // Get user media on mount
    useEffect(() => {
        const getMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setLocalStream(stream);
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error('Failed to get media devices', err);
            }
        };
        getMedia();
        return () => {
            if (localStream) {
                localStream.getTracks().forEach(t => t.stop());
            }
        };
    }, []);

    // Initialize SimplePeer when we have stream and socket
    useEffect(() => {
        if (!socket || !localStream) return;
        const p = new SimplePeer({ initiator: isCaller, trickle: false, stream: localStream });
        setPeer(p);

        p.on('signal', data => {
            // Send signaling data to the other peer via socket
            socket.emit('signal', { conversationId, data, target: remoteUserId });
        });

        p.on('stream', remoteStream => {
            if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = remoteStream;
            }
        });

        p.on('close', () => {
            console.log('Peer connection closed');
        });

        // Listen for incoming signaling data
        const handleSignal = ({ conversationId: cid, data, from }) => {
            if (cid === conversationId) {
                p.signal(data);
            }
        };
        socket.on('signal', handleSignal);

        return () => {
            socket.off('signal', handleSignal);
            p.destroy();
        };
    }, [socket, localStream, isCaller, conversationId, remoteUserId]);

    const endCall = () => {
        if (peer) peer.destroy();
        socket.emit('end-call', { conversationId });
        onClose();
    };

    return (
        <div className="call-overlay" style={overlayStyle}>
            <div style={videoContainerStyle}>
                <video ref={localVideoRef} autoPlay muted style={videoStyle} />
                <video ref={remoteVideoRef} autoPlay style={videoStyle} />
            </div>
            <button onClick={endCall} className="btn btn-primary" style={endBtnStyle}>End Call</button>
        </div>
    );
};

// Simple inline styles (you can move to CSS)
const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.8)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
};
const videoContainerStyle = { display: 'flex', gap: '1rem' };
const videoStyle = { width: '320px', height: '240px', background: '#000' };
const endBtnStyle = { marginTop: '1rem', padding: '0.5rem 1rem' };

export default CallOverlay;
