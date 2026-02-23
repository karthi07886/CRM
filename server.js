import express from 'express';

const app = express();

// Middleware
app.use(express.json());

// Route
app.get('/', (req, res) => {
    res.send('Server is Working!');
});

// Port
const PORT = 3000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
