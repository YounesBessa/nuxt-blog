require('dotenv').config();

const express = require('express');
const app = express();
const BodyParser = require('body-parser');
const cors = require('cors');

const articleRoute = require('./routes/article');
const user = require('./routes/user');

app.use(cors());

app.use(BodyParser.json({limit: '50mb'}))
app.use(BodyParser.urlencoded({extended: true}))

app.use('/articles', articleRoute)
app.use('/auth', user)

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Serveur à l'écoute sur le port ${PORT}`);
})