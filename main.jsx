import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { registerOffline } from './offline-register.js';

createRoot(document.getElementById('root')).render(<App />);
registerOffline();
