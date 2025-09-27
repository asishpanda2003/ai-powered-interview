import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import InterviewPage from './pages/InterviewPage';
import DashboardPage from './pages/DashboardPage';
import { Bot, LayoutDashboard } from 'lucide-react';

const App = () => {
  const activeLink = "flex items-center gap-2 bg-blue-100 text-primary p-3 rounded-lg shadow-sm";
  const inactiveLink = "flex items-center gap-2 hover:bg-blue-50 text-slate-700 p-3 rounded-lg";

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
        <header className="bg-white shadow-md">
          <nav className="container mx-auto px-4 py-2 flex justify-center items-center gap-4">
             <h1 className="text-3xl font-bold text-primary mr-auto">Crisp AI</h1>
            <NavLink to="/" className={({ isActive }) => isActive ? activeLink : inactiveLink}>
              <Bot size={20} /> Interviewee
            </NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? activeLink : inactiveLink}>
              <LayoutDashboard size={20} /> Interviewer
            </NavLink>
          </nav>
        </header>
        <main className="container mx-auto p-4 md:p-8">
          <Routes>
            <Route path="/" element={<InterviewPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;