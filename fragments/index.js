const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 8080;

// Import our data model
const {
  writeFragment,
  readFragment,
  writeFragmentData,
  readFragmentData,
  deleteFragment,
  listFragments
} = require('./src/model/data');

// Middleware
app.use(express.text({ type: 'text/plain' }));
app.use(express.text({ type: 'text/markdown' }));
app.use(express.json());

// Basic authentication middleware
const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // For now, accept any basic auth (you can enhance this later)
  next();
};

// Health check endpoint
app.get('/', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.json({
    status: 'ok',
    author: 'David Humphrey <david.humphrey@senecapolytechnic.ca>',
    githubUrl: 'https://github.com/robinhuang-ut/fragments',
    version: '0.9.0'
  });
});

// POST /v1/fragments
app.post('/v1/fragments', authenticateUser, async (req, res) => {
  try {
    const contentType = req.headers['content-type'];
    
    // Check for supported content types
    const supportedTypes = ['text/plain', 'text/plain; charset=utf-8', 'application/json', 'text/markdown'];
    if (!supportedTypes.includes(contentType)) {
      return res.status(415).json({ error: 'Unsupported content type' });
    }

    const fragmentId = crypto.randomUUID();
    
    // Extract ownerId from auth header (for demo purposes, we'll use a simple approach)
    // In a real app, you'd decode the auth token properly
    const authHeader = req.headers.authorization;
    const encodedCredentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(encodedCredentials, 'base64').toString('utf-8');
    const userEmail = credentials.split(':')[0]; // Simple approach for demo
    // Hash the email to create a hex-encoded ownerId
    const ownerId = crypto.createHash('sha256').update(userEmail).digest('hex');
    
    const now = new Date().toISOString();
    // Calculate fragment size properly for different data types
    let fragmentSize;
    if (req.body) {
      if (typeof req.body === 'object') {
        // For JSON objects, calculate size of stringified version
        fragmentSize = JSON.stringify(req.body).length;
      } else {
        // For strings and other types
        fragmentSize = req.body.length;
      }
    } else {
      fragmentSize = 0;
    }
    
    // Create fragment metadata
    const fragment = {
      id: fragmentId,
      created: now,
      updated: now,
      ownerId: ownerId,
      type: contentType,
      size: fragmentSize
    };
    
    // Store the fragment metadata and data
    await writeFragment(fragment);
    await writeFragmentData(ownerId, fragmentId, req.body);

    res.status(201)
      .set('Location', `http://localhost:8080/v1/fragments/${fragmentId}`)
      .json({
        status: 'ok',
        fragment: fragment
      });
  } catch (error) {
    console.error('Error in POST /v1/fragments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/fragments (list all fragments for user)
app.get('/v1/fragments', authenticateUser, async (req, res) => {
  try {
    // Extract ownerId from auth header
    const authHeader = req.headers.authorization;
    const encodedCredentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(encodedCredentials, 'base64').toString('utf-8');
    const userEmail = credentials.split(':')[0];
    const ownerId = crypto.createHash('sha256').update(userEmail).digest('hex');
    
    // Check if expand parameter is requested
    const expand = req.query.expand === '1';
    
    const fragments = await listFragments(ownerId, expand);
    
    res.json({
      status: 'ok',
      fragments: fragments || []
    });
  } catch (error) {
    console.error('Error in GET /v1/fragments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/fragments/:id/info (get fragment metadata)
app.get('/v1/fragments/:id/info', authenticateUser, async (req, res) => {
  try {
    const fragmentId = req.params.id;
    
    // Extract ownerId from auth header
    const authHeader = req.headers.authorization;
    const encodedCredentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(encodedCredentials, 'base64').toString('utf-8');
    const userEmail = credentials.split(':')[0];
    const ownerId = crypto.createHash('sha256').update(userEmail).digest('hex');
    
    const fragment = await readFragment(ownerId, fragmentId);
    if (!fragment) {
      return res.status(404).json({ error: 'Fragment not found' });
    }
    
    res.json({
      status: 'ok',
      fragment: fragment
    });
  } catch (error) {
    console.error('Error in GET /v1/fragments/:id/info:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/fragments/:id
app.get('/v1/fragments/:id', authenticateUser, async (req, res) => {
  try {
    const fragmentId = req.params.id;
    
    // Extract ownerId from auth header (for demo purposes, we'll use a simple approach)
    // In a real app, you'd decode the auth token properly
    const authHeader = req.headers.authorization;
    const encodedCredentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(encodedCredentials, 'base64').toString('utf-8');
    const userEmail = credentials.split(':')[0]; // Simple approach for demo
    // Hash the email to create a hex-encoded ownerId
    const ownerId = crypto.createHash('sha256').update(userEmail).digest('hex');
    
    const fragment = await readFragment(ownerId, fragmentId);
    if (!fragment) {
      return res.status(404).json({ error: 'Fragment not found' });
    }
    
    // Get the fragment data
    const fragmentData = await readFragmentData(ownerId, fragmentId);
    if (!fragmentData) {
      return res.status(404).json({ error: 'Fragment data not found' });
    }
    
    // Set Content-Type based on the original type
    let contentType = fragment.type;
    
    // Use writeHead to set headers without Express adding charset
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': fragmentData.length.toString()
    });
    res.end(fragmentData);
  } catch (error) {
    console.error('Error in GET /v1/fragments/:id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /v1/fragments/:id
app.delete('/v1/fragments/:id', authenticateUser, async (req, res) => {
  try {
    const fragmentId = req.params.id;
    
    // Extract ownerId from auth header (for demo purposes, we'll use a simple approach)
    // In a real app, you'd decode the auth token properly
    const authHeader = req.headers.authorization;
    const encodedCredentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(encodedCredentials, 'base64').toString('utf-8');
    const userEmail = credentials.split(':')[0]; // Simple approach for demo
    // Hash the email to create a hex-encoded ownerId
    const ownerId = crypto.createHash('sha256').update(userEmail).digest('hex');
    
    const success = await deleteFragment(ownerId, fragmentId);
    if (!success) {
      return res.status(404).json({ error: 'Fragment not found' });
    }
    
    res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Error in DELETE /v1/fragments/:id:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Handle 404 for non-existent routes
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Fragments server running on port ${PORT}`);
});

module.exports = app; 