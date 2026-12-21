import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './features/auth/auth.context.jsx';
import AppRoutes from './app.routes.jsx';

export default function App() {
  return <AuthProvider><BrowserRouter><AppRoutes /></BrowserRouter></AuthProvider>;
}
