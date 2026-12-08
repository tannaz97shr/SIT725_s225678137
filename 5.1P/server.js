const express = require('express');
const path = require('node:path');
const booksRouter = require('./routes/books.routes');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/books', booksRouter);

app.listen(port, () => {
  console.log('Books catalog running at http://localhost:' + port);
});
