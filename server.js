const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Secure API endpoint that proxy calls your data provider using process.env
app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q || 'mobile accessories';
    const apiKey = process.env.PRICE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API key is not configured on the server.' });
    }

    // Replace URL below with your exact API provider endpoint
    const response = await fetch(
      `https://api.valueserp.com/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&search_type=shopping&location=India`
    );

    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }

    const data = await response.json();

    // Map provider response to normalized product structure
    const products = (data.shopping_results || []).map((item) => ({
      name: item.title,
      store: item.merchant || 'Online Store',
      price: item.extracted_price || 0,
      image: item.image || 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80',
    }));

    res.json({ products });
  } catch (error) {
    console.error('API Search Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch price comparison data.' });
  }
});

// Fallback route serving the HTML app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});