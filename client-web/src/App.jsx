import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import './App.css';

function App() {
  const [myId, setMyId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [inCall, setInCall] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isRemoteMicOn, setIsRemoteMicOn] = useState(true);
  const [connectionState, setConnectionState] = useState('new');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [remoteTyping, setRemoteTyping] = useState(false);
  const [incomingCall, setIncomingCall] = useState(null);

  const localAudio = useRef();
  const remoteAudio = useRef();
  const peerConnection = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const socketRef = useRef(null);

  // WebRTC Configuration for Internet Connection
  const pcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      {
        urls: 'turn:openrelay.metered.ca:80',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      },
      {
        urls: 'turn:openrelay.metered.ca:443',
        username: 'openrelayproject', 
        credential: 'openrelayproject'
      },
      {
        urls: 'turn:openrelay.metered.ca:80?transport=tcp',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      }
    ],
    iceCandidatePoolSize: 10,
    iceTransportPolicy: 'all'
  };

  useEffect(() => {
    // Create socket connection to GCP backend server
    const socket = io('http://34.121.13.94:6969', {
      forceNew: true,
      transports: ['websocket']
    });
    
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected with ID:', socket.id);
      setMyId(socket.id);
    });

    socket.on('call-made', ({ offer, from }) => {
      console.log('📞 Incoming call from:', from);
      setIncomingCall({ offer, from });
    });

    socket.on('answer-made', async ({ answer }) => {
      console.log('📞 Answer received');
      if (peerConnection.current) {
        await peerConnection.current.setRemoteDescription(answer);
      }
    });

    socket.on('ice-candidate', ({ candidate }) => {
      console.log('🧊 ICE candidate received:', {
        type: candidate.type,
        protocol: candidate.protocol,
        address: candidate.address,
        port: candidate.port
      });
      if (peerConnection.current) {
        peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate))
          .then(() => console.log('✅ ICE candidate added successfully'))
          .catch(err => console.error('❌ Error adding ICE candidate:', err));
      }
    });

    socket.on('update-mic-status', ({ isMicOn }) => {
      setIsRemoteMicOn(isMicOn);
    });

    socket.on('call-ended', () => {
      console.log('📴 Call ended');
      endCall();
    });

    socket.on('call-rejected', () => {
      console.log('❌ Call rejected');
      alert('Call was rejected');
      setInCall(false);
    });

    socket.on('call-error', ({ message }) => {
      console.error('Call error:', message);
      alert('Call error: ' + message);
      setInCall(false);
    });

    socket.on('receive-message', ({ from, message, timestamp }) => {
      console.log('💬 Message received:', message);
      setMessages(prev => [...prev, { from, message, timestamp, type: 'received' }]);
    });

    socket.on('user-typing', ({ isTyping }) => {
      setRemoteTyping(isTyping);
      if (isTyping) {
        setTimeout(() => setRemoteTyping(false), 3000);
      }
    });

    return () => {
      socket.off('connect');
      socket.off('call-made');
      socket.off('answer-made');
      socket.off('ice-candidate');
      socket.off('update-mic-status');
      socket.off('call-ended');
      socket.off('call-rejected');
      socket.off('call-error');
      socket.off('receive-message');
      socket.off('user-typing');
      socket.disconnect();
    };
  }, []);

  const createPeerConnection = (remoteId) => {
    const pc = new RTCPeerConnection(pcConfig);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('🧊 Sending ICE candidate:', {
          type: event.candidate.type,
          protocol: event.candidate.protocol,
          address: event.candidate.address,
          port: event.candidate.port
        });
        socketRef.current?.emit('ice-candidate', {
          to: remoteId,
          candidate: event.candidate
        });
      } else {
        console.log('✅ ICE gathering complete');
      }
    };

    pc.ontrack = (event) => {
      console.log('🔊 Remote track received:', {
        kind: event.track.kind,
        enabled: event.track.enabled,
        readyState: event.track.readyState,
        streamsCount: event.streams.length,
        trackId: event.track.id
      });
      
      const remoteStream = event.streams[0];
      if (remoteStream) {
        console.log('🔊 Remote stream details:', {
          id: remoteStream.id,
          active: remoteStream.active,
          tracks: remoteStream.getTracks().map(t => ({
            kind: t.kind,
            enabled: t.enabled,
            readyState: t.readyState,
            id: t.id,
            label: t.label
          }))
        });
        
        if (remoteAudio.current) {
          console.log('🔊 Setting remote audio source');
          remoteAudio.current.srcObject = remoteStream;
          
          remoteAudio.current.onloadedmetadata = () => {
            console.log('✅ Remote audio metadata loaded');
          };
          
          remoteAudio.current.oncanplay = () => {
            console.log('✅ Remote audio can play');
          };
          
          remoteAudio.current.onerror = (e) => {
            console.error('❌ Remote audio error:', e);
          };
          
          remoteAudio.current.play().then(() => {
            console.log('✅ Remote audio playing successfully');
          }).catch(e => {
            console.error('❌ Auto-play failed:', e.name, e.message);
            // Try to play with user interaction
            document.addEventListener('click', () => {
              remoteAudio.current?.play().then(() => {
                console.log('✅ Remote audio playing after user interaction');
              }).catch(err => {
                console.error('❌ Still failed to play:', err);
              });
            }, { once: true });
          });
        }
      } else {
        console.error('❌ No remote stream received');
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      setConnectionState(pc.connectionState);
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE connection state:', pc.iceConnectionState);
      if (pc.iceConnectionState === 'failed') {
        console.error('❌ ICE connection failed - audio may not work');
      }
    };

    pc.onicegatheringstatechange = () => {
      console.log('ICE gathering state:', pc.iceGatheringState);
    };

    return pc;
  };

  const getLocalStream = async () => {
    try {
      console.log('🎤 Requesting microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      console.log('🎤 Local stream obtained:', {
        tracks: stream.getTracks().length,
        audioTracks: stream.getAudioTracks().length,
        trackDetails: stream.getAudioTracks().map(t => ({
          kind: t.kind,
          enabled: t.enabled,
          readyState: t.readyState,
          label: t.label
        }))
      });
      return stream;
    } catch (error) {
      console.error('❌ Error accessing microphone:', error.name, error.message);
      alert(`Microphone error: ${error.name} - ${error.message}`);
      throw error;
    }
  };

  const acceptCall = async () => {
    if (!incomingCall) return;
    
    const { offer, from } = incomingCall;
    try {
      setTargetId(from);
      
      const stream = await getLocalStream();
      setLocalStream(stream);
      if (localAudio.current) {
        localAudio.current.srcObject = stream;
      }

      peerConnection.current = createPeerConnection(from);
      
      stream.getTracks().forEach(track => {
        console.log('🎤 Adding local track:', track.kind);
        peerConnection.current.addTrack(track, stream);
      });

      await peerConnection.current.setRemoteDescription(offer);
      const answer = await peerConnection.current.createAnswer({
        offerToReceiveAudio: true
      });
      await peerConnection.current.setLocalDescription(answer);

      socketRef.current?.emit('make-answer', {
        answer,
        to: from
      });

      setInCall(true);
      setIncomingCall(null);
    } catch (error) {
      console.error('Error accepting call:', error);
    }
  };

  const rejectCall = () => {
    if (incomingCall) {
      socketRef.current?.emit('call-rejected', { to: incomingCall.from });
      setIncomingCall(null);
    }
  };

  const startCall = async () => {
    try {
      const stream = await getLocalStream();
      setLocalStream(stream);
      if (localAudio.current) {
        localAudio.current.srcObject = stream;
      }

      peerConnection.current = createPeerConnection(targetId);
      
      stream.getTracks().forEach(track => {
        console.log('🎤 Adding local track:', track.kind);
        peerConnection.current.addTrack(track, stream);
      });

      const offer = await peerConnection.current.createOffer({
        offerToReceiveAudio: true
      });
      await peerConnection.current.setLocalDescription(offer);

      socketRef.current?.emit('call-user', {
        offer,
        to: targetId
      });

      setInCall(true);
    } catch (error) {
      console.error('Error starting call:', error);
      alert('Error accessing microphone: ' + error.message);
    }
  };

  const endCall = () => {
    console.log('📴 Ending call');
    
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    
    if (peerConnection.current) {
      peerConnection.current.close();
    }
    
    peerConnection.current = null;
    setLocalStream(null);
    setInCall(false);
    setIsMicOn(true);
    setIsRemoteMicOn(true);
    setConnectionState('new');
    setMessages([]);
    setNewMessage('');
    setShowChat(false);
    setIsTyping(false);
    setRemoteTyping(false);
    
    if (localAudio.current) {
      localAudio.current.srcObject = null;
    }
    if (remoteAudio.current) {
      remoteAudio.current.srcObject = null;
    }
  };

  const handleEndCall = () => {
    socketRef.current?.emit('end-call', { to: targetId });
    endCall();
  };

  const toggleMic = () => {
    if (!localStream) return;
    
    const audioTrack = localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setIsMicOn(audioTrack.enabled);

      socketRef.current?.emit('update-mic-status', {
        to: targetId,
        isMicOn: audioTrack.enabled
      });
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionState) {
      case 'connected': return '#10b981';
      case 'connecting': return '#f59e0b';
      case 'disconnected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const sendMessage = () => {
    if (newMessage.trim() && targetId) {
      const messageData = {
        to: targetId,
        message: newMessage.trim(),
        timestamp: new Date().toISOString()
      };
      
      socketRef.current?.emit('send-message', messageData);
      setMessages(prev => [...prev, { 
        ...messageData, 
        from: myId, 
        type: 'sent' 
      }]);
      setNewMessage('');
      setIsTyping(false);
    }
  };

  const handleMessageChange = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping && targetId) {
      setIsTyping(true);
      socketRef.current?.emit('typing', { to: targetId, isTyping: true });
    }
    
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (targetId) {
        socketRef.current?.emit('typing', { to: targetId, isTyping: false });
      }
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="app-container">
      <div className="header">
        <div className="logo">
          <div className="logo-icon">📞</div>
          <h1>VoiceChat</h1>
        </div>
        <div className="user-info">
          <div className="user-id">
            <span className="label">Your ID:</span>
            <span className="id-value">{myId}</span>
          </div>
        </div>
      </div>

      <div className="main-content">
        {incomingCall ? (
          <div className="incoming-call">
            <div className="incoming-call-card">
              <h2>📞 Incoming Call</h2>
              <p>Call from: <strong>{incomingCall.from}</strong></p>
              <div className="call-actions">
                <button onClick={acceptCall} className="accept-button">
                  ✅ Accept
                </button>
                <button onClick={rejectCall} className="reject-button">
                  ❌ Reject
                </button>
              </div>
            </div>
          </div>
        ) : !inCall ? (
          <div className="call-setup">
            <div className="setup-card">
              <h2>Start a Voice Call</h2>
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Enter friend's ID"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="id-input"
                />
                <button 
                  onClick={startCall} 
                  disabled={!targetId}
                  className="call-button"
                >
                  <span className="button-icon">📞</span>
                  Call
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="call-interface">
            <div className="call-header">
              <div className="call-info">
                <h2>Voice Call Active</h2>
                <div className="connection-status">
                  <div 
                    className="status-dot"
                    style={{ backgroundColor: getConnectionStatusColor() }}
                  ></div>
                  <span>{connectionState}</span>
                </div>
              </div>
            </div>

            <div className="participants">
              <div className="participant local">
                <div className="avatar">
                  <div className="avatar-icon">👤</div>
                  <div className={`mic-indicator ${isMicOn ? 'active' : 'muted'}`}>
                    {isMicOn ? '🎤' : '🔇'}
                  </div>
                </div>
                <div className="participant-info">
                  <h3>You</h3>
                  <p>{isMicOn ? 'Mic On' : 'Mic Off'}</p>
                </div>
              </div>

              <div className="participant remote">
                <div className="avatar">
                  <div className="avatar-icon">👥</div>
                  <div className={`mic-indicator ${isRemoteMicOn ? 'active' : 'muted'}`}>
                    {isRemoteMicOn ? '🎤' : '🔇'}
                  </div>
                </div>
                <div className="participant-info">
                  <h3>Friend</h3>
                  <p>{isRemoteMicOn ? 'Mic On' : 'Mic Off'}</p>
                </div>
              </div>
            </div>

            <div className="call-controls">
              <button 
                onClick={toggleMic}
                className={`control-button mic ${!isMicOn ? 'muted' : ''}`}
              >
                {isMicOn ? '🎤' : '🔇'}
              </button>
              
              <button 
                onClick={handleEndCall}
                className="control-button end-call"
              >
                📞
              </button>
              
              <button 
                onClick={() => setShowChat(!showChat)}
                className={`control-button chat ${showChat ? 'active' : ''}`}
              >
                💬
              </button>
              
              <button 
                onClick={() => {
                  console.log('🔊 Manual play attempt');
                  remoteAudio.current?.play().then(() => {
                    console.log('✅ Manual play successful');
                  }).catch(e => {
                    console.error('❌ Manual play failed:', e);
                  });
                }}
                className="control-button speaker"
              >
                🔊
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Chat Panel */}
      {(inCall || targetId) && (
        <div className={`chat-panel ${showChat ? 'show' : ''}`}>
          <div className="chat-header">
            <h3>💬 Chat</h3>
            <button 
              onClick={() => setShowChat(false)}
              className="close-chat"
            >
              ×
            </button>
          </div>
          
          <div className="messages-container">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.type}`}>
                <div className="message-bubble">
                  <p>{msg.message}</p>
                  <span className="timestamp">{formatTime(msg.timestamp)}</span>
                </div>
              </div>
            ))}
            {remoteTyping && (
              <div className="typing-indicator">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="typing-text">Sedang mengetik...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="message-input">
            <input
              type="text"
              value={newMessage}
              onChange={handleMessageChange}
              onKeyPress={handleKeyPress}
              placeholder="Ketik pesan..."
              className="chat-input"
            />
            <button 
              onClick={sendMessage}
              disabled={!newMessage.trim()}
              className="send-button"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Hidden audio elements */}
      <audio ref={localAudio} autoPlay muted />
      <audio ref={remoteAudio} autoPlay />
    </div>
  );
}

export default App;