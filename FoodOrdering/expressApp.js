// Part B - Food Management REST API using Express.js
import express from 'express';

const app = express();
const PORT = 4000;

app.use(express.json());

let foods = [
  { id: 1, foodName: 'Pizza', category: 'Fast Food', price: 250, availability: true },
  { id: 2, foodName: 'Veg Burger', category: 'Fast Food', price: 120, availability: true },
  { id: 3, foodName: 'Masala Dosa', category: 'South Indian', price: 90, availability: false }
];

const isPositiveNumber = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;

const findIndexById = (id) => foods.findIndex((food) => food.id === Number(id));

// GET all foods
app.get('/foods', (req, res) => {
  res.json(foods);
});

// GET food by id
app.get('/foods/:id', (req, res) => {
  const index = findIndexById(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Food item not found' });
  }
  res.json(foods[index]);
});

// POST add food
app.post('/foods', (req, res) => {
  const { id, foodName, category, price, availability } = req.body || {};

  if (!foodName || !category || price === undefined || typeof availability !== 'boolean') {
    return res.status(400).json({
      error: 'foodName, category, price and availability (boolean) are required'
    });
  }
  if (!isPositiveNumber(price)) {
    return res.status(400).json({ error: 'price must be a positive number' });
  }

  const newId = id !== undefined ? Number(id) : Math.max(0, ...foods.map((f) => f.id)) + 1;
  if (!Number.isInteger(newId) || newId <= 0) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  if (foods.some((food) => food.id === newId)) {
    return res.status(400).json({ error: `Food with id ${newId} already exists` });
  }

  const food = { id: newId, foodName, category, price, availability };
  foods.push(food);
  res.status(201).json({ message: 'Food item added successfully', food });
});

// PUT update food
app.put('/foods/:id', (req, res) => {
  const index = findIndexById(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Food item not found' });
  }

  const { foodName, category, price, availability } = req.body || {};
  if (!foodName || !category || price === undefined || typeof availability !== 'boolean') {
    return res.status(400).json({
      error: 'foodName, category, price and availability (boolean) are required'
    });
  }
  if (!isPositiveNumber(price)) {
    return res.status(400).json({ error: 'price must be a positive number' });
  }

  foods[index] = { id: foods[index].id, foodName, category, price, availability };
  res.json({ message: 'Food item updated successfully', food: foods[index] });
});

// DELETE food
app.delete('/foods/:id', (req, res) => {
  const index = findIndexById(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Food item not found' });
  }
  const [deleted] = foods.splice(index, 1);
  res.json({ message: 'Food item deleted successfully', food: deleted });
});

// Invalid routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler (invalid JSON etc.)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
