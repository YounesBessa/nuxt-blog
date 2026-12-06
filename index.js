require('dotenv').config({ quiet: true });

const express = require('express');
const app = express();
const BodyParser = require('body-parser');
const cors = require('cors');

const articleRoute = require('./routes/article');
const user = require('./routes/user');

app.use(cors());

app.use(BodyParser.json({limit: '50mb'}))
app.use(BodyParser.urlencoded({extended: true}))

// Express 5 / body-parser 2 leave req.body undefined when no body was parsed.
// The controllers read req.body.<field> directly, so keep the Express 4 default ({}).
app.use((req, res, next) => {
    if (req.body === undefined) req.body = {};
    next();
})

app.use('/articles', articleRoute)
app.use('/auth', user)

const PORT = process.env.PORT || 4000;

app.listen(PORT, (error) => {
    // Express 5 passes listen errors (e.g. port already in use) to this callback
    if (error) throw error;
    console.log(`Serveur à l'écoute sur le port ${PORT}`);
})