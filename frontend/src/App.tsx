import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { ChatPage } from './components/chat/ChatPage';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>
        <ChatPage />
      </div>
    </QueryClientProvider>
  );
}

export default App;
