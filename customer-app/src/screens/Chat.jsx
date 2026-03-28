import React, { useState, useRef } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, StatusBar, SafeAreaView } from 'react-native';
import { Text, TextInput, Surface, Avatar } from 'react-native-paper';
import { Send, MessageCircle, Phone, Video, MoreVertical, Image as ImageIcon, Paperclip, Mic, User } from 'lucide-react-native';
import Header from '../components/Header';
import { MOCK_MESSAGES } from '../data/mockData';

const { width } = Dimensions.get('window');

export default function Chat({ route }) {
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const role = 'customer'; 
  const scrollViewRef = useRef();
  
  const workerName = route?.params?.workerName || 'Ramesh Singh';

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage = {
      id: messages.length + 1,
      sender: role,
      text: input.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, newMessage]);
    setInput('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const ChatHeader = () => (
    <View style={styles.customHeader}>
      <View style={styles.headerUser}>
        <View style={styles.avatarMini}>
          <User size={20} color="#1D4ED8" />
          <View style={styles.onlineDot} />
        </View>
        <View>
          <Text style={styles.headerUserName}>{workerName}</Text>
          <Text style={styles.headerUserStatus}>Professional • Online</Text>
        </View>
      </View>
      <View style={styles.headerActions}>
        {/* Call and Video removed as requested */}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <Header
        title={""}
        showBack
        leftAction={<ChatHeader />}
        rightAction={<TouchableOpacity style={styles.moreBtn}><MoreVertical size={20} color="#64748B" /></TouchableOpacity>}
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

        {messages.map((msg) => {
          const isMe = msg.sender === role;
          return (
            <View key={msg.id} style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
              {!isMe && (
                <View style={[styles.bubbleAvatar, { backgroundColor: '#F1F5F9' }]}>
                  <User size={14} color="#64748B" />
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
                  {isMe && <Text style={styles.seenStatus}>Seen</Text>}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Surface style={styles.premiumInputArea} elevation={4}>
        <View style={styles.inputContainerRow}>
          <TouchableOpacity style={styles.attachBtn}>
            <Paperclip size={20} color="#64748B" />
          </TouchableOpacity>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Type your message..."
            mode="flat"
            style={styles.chatTextInput}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            multiline
          />
          <TouchableOpacity style={styles.mediaIconBtn}>
            <ImageIcon size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={[styles.sendBtnPremium, input.trim() ? styles.sendActive : styles.sendInactive]} 
          onPress={handleSend}
          disabled={!input.trim()}
          activeOpacity={0.8}
        >
          {input.trim() ? (
            <Send size={20} color="#FFF" />
          ) : (
            <Mic size={20} color="#64748B" />
          )}
        </TouchableOpacity>
      </Surface>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarMini: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  headerUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerUserName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  headerUserStatus: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtn: {
    padding: 8,
  },
  chatList: {
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  dateStamp: {
    alignItems: 'center',
    marginVertical: 10,
  },
  dateStampText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    maxWidth: '85%',
  },
  messageRowMe: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageRowOther: {
    alignSelf: 'flex-start',
  },
  bubbleAvatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
  },
  bubbleMe: {
    backgroundColor: '#111827',
    borderBottomRightRadius: 4,
    shadowColor: '#111827',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  bubbleOther: {
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  messageTextMe: {
    color: '#FFF',
  },
  messageTextOther: {
    color: '#1E293B',
  },
  bubbleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 4,
  },
  timeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  timeTextMe: {
    color: 'rgba(255,255,255,0.6)',
  },
  timeTextOther: {
    color: '#94A3B8',
  },
  seenStatus: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
    fontStyle: 'italic',
  },
  premiumInputArea: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 16,
    backgroundColor: '#FFF',
    alignItems: 'center',
    gap: 12,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  inputContainerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 24,
    paddingHorizontal: 12,
    minHeight: 52,
  },
  attachBtn: {
    padding: 8,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: 'transparent',
    fontSize: 14,
    color: '#1E293B',
    maxHeight: 100,
  },
  mediaIconBtn: {
    padding: 8,
  },
  sendBtnPremium: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#111827',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  sendActive: {
    backgroundColor: '#111827',
  },
  sendInactive: {
    backgroundColor: '#F1F5F9',
  },
});
