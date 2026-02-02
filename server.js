require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db-connection');
const activityRoutes = require('./routes/api/activityRoutes');
const userRoutes = require('./routes/api/userRoutes');
const projectRoutes = require('./routes/api/projectRoutes');
const taskRoutes = require('./routes/api/taskRoutes');
const activityRoutes = require('./routes/api/activityRoutes');

const app = express();

connectDB();

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', taskRoutes);


app.get('/', (req, res) => {
  res.send('My TaskMaster API is now running...');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});