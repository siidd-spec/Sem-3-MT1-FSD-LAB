// Part A - Node.js HTTP + FS modules (no Express)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// In-memory food records (no database)
const foods = [
  { id: 1, foodName: 'Pizza', category: 'Fast Food', price: 250, availability: true },
  { id: 2, foodName: 'Veg Burger', category: 'Fast Food', price: 120, availability: true },
  { id: 3, foodName: 'Masala Dosa', category: 'South Indian', price: 90, availability: false }
];

const REQUIRED_FIELDS = ['id', 'foodName', 'category', 'price', 'availability'];

const sendJSON = (res, statusCode, data) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data, null, 2));
};

const sendHTML = (res, statusCode, html) => {
  res.writeHead(statusCode, { 'Content-Type': 'text/html' });
  res.end(html);
};

const handleAddFood = (req, res) => {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 1e6) req.destroy(); // guard against oversized bodies
  });

  req.on('end', () => {
    let newFood;
    try {
      newFood = JSON.parse(body);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON' });
    }

    if (newFood === null || typeof newFood !== 'object' || Array.isArray(newFood)) {
      return sendJSON(res, 400, { error: 'Request body must be a JSON object' });
    }

    const missing = REQUIRED_FIELDS.filter(
      (field) => newFood[field] === undefined || newFood[field] === null || newFood[field] === ''
    );
    if (missing.length > 0) {
      return sendJSON(res, 400, { error: 'Missing required fields', missing });
    }

    if (foods.some((food) => food.id === newFood.id)) {
      return sendJSON(res, 409, { error: `Food with id ${newFood.id} already exists` });
    }

    const food = {
      id: newFood.id,
      foodName: newFood.foodName,
      category: newFood.category,
      price: newFood.price,
      availability: newFood.availability
    };
    foods.push(food);
    sendJSON(res, 201, { message: 'Food item added successfully', food });
  });
};

const server = http.createServer((req, res) => {
  const { method } = req;
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;

  // GET routes
  if (method === 'GET') {
    switch (pathname) {
      case '/':
        return sendHTML(
          res,
          200,
          `<!DOCTYPE html>
<html><head><title>Welcome</title></head>
<body style="font-family:sans-serif;text-align:center;margin-top:60px">
  <h1>Welcome to Tasty Bites Restaurant</h1>
  <p>Fresh food, delivered fast.</p>
  <p><a href="/menu">Menu</a> | <a href="/foods">Foods (JSON)</a> | <a href="/about">About</a></p>
</body></html>`
        );

      case '/foods':
        return sendJSON(res, 200, foods.filter((food) => food.availability === true));

      case '/about':
        return sendJSON(res, 200, {
          name: 'Tasty Bites Restaurant',
          description: 'A family restaurant serving fast food, beverages and South Indian dishes.',
          openingHours: '10:00 AM - 11:00 PM',
          contact: 'contact@tastybites.example'
        });

      case '/menu': {
        const filePath = path.join(__dirname, 'public', 'menu.html');
        return fs.readFile(filePath, (err, data) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            return res.end('500 - Internal Server Error: unable to read menu file');
          }
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(data);
        });
      }
    }
  }

  // POST route
  if (method === 'POST' && pathname === '/add-food') {
    return handleAddFood(req, res);
  }

  // Anything else
  sendJSON(res, 404, { error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}`);
});
