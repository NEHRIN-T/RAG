import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import UploadDocs from './pages/UploadDocs';
import ChatAssistant from './pages/ChatAssistant';
import AISummary from './pages/AISummary';
import KeyTopicFinder from './pages/KeyTopicFinder';
import ResearchPapers from './pages/ResearchPapers';

function App() {
  return (
    <div className="app-container">
      <Router>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadDocs />} />
          <Route path="/chat" element={<ChatAssistant />} />
          <Route path="/summary" element={<AISummary />} />
          <Route path="/topics" element={<KeyTopicFinder />} />
          <Route path="/research" element={<ResearchPapers />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
