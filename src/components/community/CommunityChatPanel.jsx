import { useEffect, useMemo, useState } from 'react'
import { Animated, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import ChatScreen from '../ChatScreen.jsx'
import ConversationsScreen from '../ConversationsScreen.jsx'
import NewChatScreen from '../NewChatScreen.jsx'

const DESKTOP_BREAKPOINT = 768

function CommunityChatPanel() {
  const { width } = useWindowDimensions()
  const isDesktop = width >= DESKTOP_BREAKPOINT
  const panelWidth = Math.min(380, Math.max(300, width * 0.28))
  const [isOpen, setIsOpen] = useState(() => width >= DESKTOP_BREAKPOINT)
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [showNewChat, setShowNewChat] = useState(false)
  const [translateX] = useState(() => new Animated.Value(0))

  useEffect(() => {
    Animated.timing(translateX, {
      duration: 220,
      toValue: isOpen ? 0 : panelWidth,
      useNativeDriver: true,
    }).start()
  }, [isOpen, panelWidth, translateX])

  const openConversation = (conversationId, conversation) => {
    setShowNewChat(false)
    setSelectedConversation({ conversation, conversationId })
    setIsOpen(true)
  }

  const startNewChat = (conversationId, conversation) => {
    setSelectedConversation({ conversation, conversationId })
    setShowNewChat(false)
  }

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 8 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
    onPanResponderRelease: (_, gestureState) => {
      if (isOpen && gestureState.dx > 45) setIsOpen(false)
      if (!isOpen && gestureState.dx < -45) setIsOpen(true)
    },
  }), [isOpen])

  const panelContent = selectedConversation ? (
    <ChatScreen
      conversation={selectedConversation.conversation}
      conversationId={selectedConversation.conversationId}
      onBack={() => setSelectedConversation(null)}
    />
  ) : showNewChat ? (
    <NewChatScreen onBack={() => setShowNewChat(false)} onStarted={startNewChat} />
  ) : (
    <ConversationsScreen embedded onBack={() => setIsOpen(false)} onOpenConversation={openConversation} />
  )

  if (isDesktop) {
    if (!isOpen) return <Pressable accessibilityLabel="Open messages" accessibilityRole="button" onPress={() => setIsOpen(true)} style={styles.desktopOpenButton}><Text style={styles.chatIcon}>💬</Text></Pressable>

    return (
      <View style={styles.desktopSlot}>
        <View style={styles.desktopPanel}>
          <View style={styles.panelHeader}><Text style={styles.panelTitle}>Messages</Text><View style={styles.headerActions}><Pressable accessibilityLabel="Start new chat" accessibilityRole="button" onPress={() => setShowNewChat(true)} style={styles.newChatButton}><Text style={styles.newChatText}>＋</Text></Pressable><Pressable accessibilityLabel="Close messages" accessibilityRole="button" onPress={() => setIsOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View></View>
          {panelContent}
        </View>
      </View>
    )
  }

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {!isOpen ? <View {...panResponder.panHandlers} style={styles.edgeGesture} /> : <Pressable accessibilityLabel="Close messages" onPress={() => setIsOpen(false)} style={styles.backdrop} />}
      <Animated.View {...panResponder.panHandlers} style={[styles.mobilePanel, { width: panelWidth, transform: [{ translateX }] }]}>
        <View style={styles.panelHeader}><Text style={styles.panelTitle}>Messages</Text><View style={styles.headerActions}><Pressable accessibilityLabel="Start new chat" accessibilityRole="button" onPress={() => setShowNewChat(true)} style={styles.newChatButton}><Text style={styles.newChatText}>＋</Text></Pressable><Pressable accessibilityLabel="Close messages" accessibilityRole="button" onPress={() => setIsOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable></View></View>
        {panelContent}
      </Animated.View>
      {!isOpen ? <Pressable accessibilityLabel="Open messages" accessibilityRole="button" onPress={() => setIsOpen(true)} style={styles.mobileOpenButton}><Text style={styles.chatIcon}>💬</Text></Pressable> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  desktopSlot: { backgroundColor: '#fff', borderLeftColor: '#e7e2eb', borderLeftWidth: 1, flexBasis: '28%', flexGrow: 0, flexShrink: 0, minWidth: 300 },
  desktopPanel: { flex: 1 },
  panelHeader: { alignItems: 'center', borderBottomColor: '#e7e2eb', borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12 }, headerActions: { alignItems: 'center', flexDirection: 'row', gap: 4 }, newChatButton: { alignItems: 'center', height: 30, justifyContent: 'center', width: 30 }, newChatText: { color: '#7651e8', fontSize: 24, lineHeight: 26 },
  panelTitle: { color: '#19171d', fontSize: 17, fontWeight: '800' },
  closeButton: { alignItems: 'center', height: 30, justifyContent: 'center', width: 30 },
  closeText: { color: '#756e7d', fontSize: 25, lineHeight: 26 },
  desktopOpenButton: { alignItems: 'center', backgroundColor: '#7651e8', borderRadius: 22, bottom: 18, elevation: 5, height: 44, justifyContent: 'center', position: 'absolute', right: 16, shadowColor: '#19171d', shadowOpacity: 0.2, shadowRadius: 6, width: 44, zIndex: 3 },
  mobilePanel: { backgroundColor: '#fbfafc', bottom: 0, elevation: 10, position: 'absolute', right: 0, shadowColor: '#19171d', shadowOffset: { height: 0, width: -4 }, shadowOpacity: 0.2, shadowRadius: 12, top: 0, zIndex: 2 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(25,23,29,0.28)', zIndex: 1 },
  edgeGesture: { bottom: 0, position: 'absolute', right: 0, top: 0, width: 28, zIndex: 1 },
  mobileOpenButton: { backgroundColor: '#7651e8', borderRadius: 22, bottom: 18, elevation: 5, paddingHorizontal: 16, paddingVertical: 12, position: 'absolute', right: 16, shadowColor: '#19171d', shadowOpacity: 0.2, shadowRadius: 6, zIndex: 1 },
  chatIcon: { fontSize: 19 },
})

export default CommunityChatPanel
