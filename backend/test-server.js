console.log('Starting test...');

try {
  console.log('Testing imports...');
  
  import('express').then(() => console.log('✓ Express imported'))
    .catch(err => console.error('✗ Express import failed:', err));
    
  import('./src/utils/logger.js').then(() => console.log('✓ Logger imported'))
    .catch(err => console.error('✗ Logger import failed:', err));
    
  import('dotenv').then(dotenv => {
    console.log('✓ dotenv imported');
    dotenv.config();
    console.log('Environment variables loaded');
    console.log('MongoDB URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');
  }).catch(err => console.error('✗ dotenv import failed:', err));
    
} catch (error) {
  console.error('Main error:', error);
}