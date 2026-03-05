const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Your Florist One credentials
const API_KEY = process.env.API_KEY || '984591';
const AFFILIATE_ID = process.env.AFFILIATE_ID || '2026021529';

// Base64 encode credentials: affiliateId:apiKey
const AUTH = Buffer.from(`${AFFILIATE_ID}:${API_KEY}`).toString('base64');
const BASE_URL = 'https://www.floristone.com/api/rest/flowershop';

// Allow requests from your WordPress.com site
app.use(cors({
  origin: '*' // Replace '*' with your WordPress.com domain for security e.g. 'https://yoursite.wordpress.com'
}));

app.use(express.json());

// GET /products?category=lr&count=12&start=1&sorttype=pa
app.get('/products', async (req, res) => {
  try {
    const { category, count = 12, start = 1, sorttype, code } = req.query;

    let url = `${BASE_URL}/getproducts?`;

    if (code) {
      url += `code=${code}`;
    } else if (category) {
      url += `category=${category}&count=${count}&start=${start}`;
      if (sorttype) url += `&sorttype=${sorttype}`;
    } else {
      return res.status(400).json({ error: 'Provide either category or code parameter' });
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Basic ${AUTH}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Florist One API error: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products', details: err.message });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'Florist One proxy running', affiliate: AFFILIATE_ID });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
