import { useCallback, useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import { useChat } from './hooks/useChat.js';

export default function App() {
  const [mood, setMood] = useState(null);
  const {
    messages,
    loading,
    error,
    sendMessage,
    clearError,
    suggestions,
    suggestionsLoading,
    assistantTyping,
    reflection,
    reflectionLoading,
    dismissReflection,
  } = useChat(mood);

  const handleSelectMood = useCallback((label) => {
    setMood(label);
  }, []);

  if (!mood) {
    return <WelcomeScreen onSelectMood={handleSelectMood} />;
  }

  return (
    <div className="h-full min-h-[100dvh]">
      <ChatWindow
        messages={messages}
        loading={loading}
        error={error}
        onSend={sendMessage}
        onDismissError={clearError}
        suggestions={suggestions}
        suggestionsLoading={suggestionsLoading}
        arrivalMood={mood}
        assistantTyping={assistantTyping}
        reflection={reflection}
        reflectionLoading={reflectionLoading}
        onDismissReflection={dismissReflection}
      />
    </div>
  );
}
