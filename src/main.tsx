import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { resolveDesignVariant } from './design/variant';
import './styles/tokens.css';
import './styles/app.css';
import './styles/variants.css';

// Direction is chosen at load time (?design=2 / ?design=3) and applied as a
// data attribute so the CSS can switch layout, density and palette together.
document.documentElement.dataset['design'] = String(resolveDesignVariant());

const container = document.getElementById('root');
if (container === null) throw new Error('Root element #root is missing from index.html');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
