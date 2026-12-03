import { createRoot } from 'react-dom/client';
import '@/styles/main.css';
import { EditorShell } from '@/components/EditorShell';

const container = document.getElementById('root');
if (!container) {
  throw new Error('The editor root element is missing');
}

createRoot(container).render(<EditorShell />);
