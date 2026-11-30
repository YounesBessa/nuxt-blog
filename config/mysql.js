const mysql = require('mysql');

let connection;

connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'blog3bci'
});

connection.connect(error => {
    if(error) throw error;
    console.log('Bien connecte à la BDD ');

})

module.exports = connection;
