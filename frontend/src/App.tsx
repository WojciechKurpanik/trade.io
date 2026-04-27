import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './routes/Landing';
import Login from './routes/Login';
import Signup from './routes/Signup';
import Assessment from './routes/Assessment';
import MentorSelect from './routes/MentorSelect';
import Home from './routes/Home';
import News from './routes/News';
import Training from './routes/Training';
import Profile from './routes/Profile';
import AppShell from './components/layout/AppShell';
import { useAuth } from './lib/auth';

function Protected({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/assessment" element={<Assessment />} />
      <Route path="/mentor-select" element={<MentorSelect />} />

      <Route
        element={
          <Protected>
            <AppShell />
          </Protected>
        }
      >
        <Route path="/home" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/training" element={<Training />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
