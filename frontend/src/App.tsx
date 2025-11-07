import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from '@pages/HomePage';
import LoginPage from '@pages/LoginPage';
import ProjectPage from '@pages/ProjectPage';
import ViewerPage from '@pages/ViewerPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/projects" element={<ProjectPage />} />
        <Route path="/viewer/:projectId" element={<ViewerPage />} />
      </Routes>
    </Router>
  );
}

export default App;
