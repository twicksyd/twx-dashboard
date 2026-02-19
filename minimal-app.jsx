import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => {
  return (
    <div style={{ backgroundColor: 'black', color: 'white', minHeight: '100vh' }}>
      <h1 style={{ color: 'red', textAlign: 'center', paddingTop: '50px' }}>TWX Dashboard</h1>
      <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2>Welcome to the TWX Dashboard</h2>
        <p>This is a minimal version of the application to test if it loads correctly.</p>
      </div>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);
