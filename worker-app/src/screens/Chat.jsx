import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Send, Paperclip, Image as ImageIcon, Mic, User, Wifi, WifiOff } from 'lucide-react-native';
import { useRoute } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import Header from '../components/Header';
import styles from './Chat.styles';
import api from '../services/api';
import getSocket from '../services/socket';
import { login } from '../store/userSlice';

export default function Chat() {
  const route = useRoute();
  const dispatch = useDispatch();
  const user = useSelector(state => state.user?.user || {});

  const jobId = route?.params?.jobId;
  const customerName = route?.params?.workerName || route?.params?.customerName || 'Customer';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const scrollViewRef = useRef();
  const socketRef = useRef(null);

  // Fetch message history
  useEffect(() => {
    if (!jobId) {
      setIsLoading(false);
      return;
    }
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/jobs/${jobId}/messages`);
        const data = res.data || res;
        if (res.success || res.data?.success) {
          const mapped = (data.messages || []).map(m => ({
            id: m.id,
            sender: m.sender === 'WORKER' ? 'worker' : 'customer',
            text: m.text,
            time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }));
          setMessages(mapped);
        }
      } catch (error) {
        console.error('Error fetching message history:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [jobId]);

  // Setup socket
  useEffect(() => {
    if (!jobId) return;

    let active = true;

    const initSocket = async () => {
      let currentUserId = user?.id;

      if (!currentUserId) {
        try {
          const res = await api.get('/workers/profile');
          const data = res.data || res;
          if (active && data.success && data.worker) {
            dispatch(login(data.worker));
            currentUserId = data.worker.id;
          }
        } catch (e) {
          console.error('[Chat] Failed to fetch worker profile in chat:', e);
        }
      }

      if (!active || !currentUserId) return;

      const socket = getSocket();
      socketRef.current = socket;

      const handleConnect = () => setIsConnected(true);
      const handleDisconnect = () => setIsConnected(false);

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);

      if (socket.connected) setIsConnected(true);

      socket.emit('join_job_room', { jobId });

      socket.emit('register', { userId: currentUserId, role: 'worker' });

      const handleNewMessage = (msg) => {
        const mapped = {
          id: msg.id,
          sender: msg.sender === 'WORKER' ? 'worker' : 'customer',
          text: msg.text,
          time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => {
          if (prev.find(m => m.id === mapped.id)) return prev;
          return [...prev, mapped];
        });
        setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
      };

      socket.on('new_message', handleNewMessage);
    };

    initSocket();

    return () => {
      active = false;
      const socket = getSocket();
      if (socket) {
        socket.emit('leave_job_room', { jobId });
        socket.off('connect');
        socket.off('disconnect');
        socket.off('new_message');
      }
    };
  }, [jobId, user?.id]);

  const handleSend = () => {
    if (!input.trim()) return;

    if (jobId && socketRef.current?.connected) {
      socketRef.current.emit('send_message', {
        jobId,
        sender: 'WORKER',
        text: input.trim(),
      });
    } else {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'worker',
        text: input.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    }
    setInput('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const ChatHeader = () => (
    <View style={styles.chatHeaderInner}>
      <View style={styles.avatarMini}>
        <User size={18} color="#2563EB" />
        <View style={[styles.onlineDot, { backgroundColor: isConnected ? '#10B981' : '#94A3B8' }]} />
      </View>
      <View>
        <Text style={styles.headerUserName}>{customerName}</Text>
        <Text style={styles.headerUserStatus}>
          {isConnected ? 'Customer · Online' : 'Customer · Connecting...'}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header
          title=""
          showBack
          leftAction={<ChatHeader />}
          rightAction={
            <TouchableOpacity style={styles.moreBtn}>
              {isConnected
                ? <Wifi size={18} color="#10B981" />
                : <WifiOff size={18} color="#94A3B8" />}
            </TouchableOpacity>
          }
        />

        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.chatList}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dateStamp}>
            <Text style={styles.dateStampText}>TODAY</Text>
          </View>

          {isLoading ? (
            <View style={{ alignItems: 'center', padding: 32 }}>
              <ActivityIndicator color="#2563EB" />
              <Text style={{ color: '#94A3B8', marginTop: 8, fontSize: 13 }}>Loading messages...</Text>
            </View>
          ) : messages.length === 0 ? (
            <View style={{ alignItems: 'center', padding: 32 }}>
              <Text style={{ color: '#CBD5E1', fontSize: 13 }}>
                No messages yet. Say hi! 👋
              </Text>
            </View>
          ) : null}

          {messages.map(msg => {
            const isMe = msg.sender === 'worker';
            return (
              <View key={msg.id} style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
                {!isMe && (
                  <View style={styles.bubbleAvatar}>
                    <User size={12} color="#64748B" />
                  </View>
                )}
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
                  <Text style={[styles.messageText, isMe ? styles.messageTextMe : styles.messageTextOther]}>
                    {msg.text}
                  </Text>
                  <View style={styles.bubbleFooter}>
                    <Text style={[styles.timeText, isMe ? styles.timeTextMe : styles.timeTextOther]}>
                      {msg.time}
                    </Text>
                    {isMe && <Text style={styles.seenStatus}>✓✓</Text>}
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.inputArea}>
          <View style={styles.inputContainerRow}>
            <TouchableOpacity style={styles.iconBtn}>
              <Paperclip size={18} color="#94A3B8" />
            </TouchableOpacity>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Type a message..."
              placeholderTextColor="#94A3B8"
              style={styles.chatTextInput}
              multiline
            />
            <TouchableOpacity style={styles.iconBtn}>
              <ImageIcon size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.sendBtn, input.trim() ? styles.sendBtnActive : styles.sendBtnInactive]}
            onPress={handleSend}
            disabled={!input.trim()}
            activeOpacity={0.85}
          >
            {input.trim() ? <Send size={18} color="#FFF" /> : <Mic size={18} color="#94A3B8" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
