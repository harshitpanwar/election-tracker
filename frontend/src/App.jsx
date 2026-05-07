import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './pages/LandingPage';
import StateDetailPage from './pages/StateDetailPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/state/:stateCode" element={<StateDetailPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
