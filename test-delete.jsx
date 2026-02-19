import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './src/App';

test('delete buyer functionality', async () => {
  // Render the app
  render(<App />);
  
  // Wait for buyers to load
  await screen.findByText('Debug Delete');
  
  // Find and click the delete button
  const deleteButton = screen.getByText('Delete testbuyer');
  fireEvent.click(deleteButton);
  
  // Check if the buyer was deleted
  expect(screen.queryByText('Delete testbuyer')).not.toBeInTheDocument();
});
