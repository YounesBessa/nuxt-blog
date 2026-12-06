const mysql = require('mysql2');

let connection;

connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'blog3bci',
    // MySQL 8+ users with caching_sha2_password need the server's RSA key on a non-TLS
    // connection. mysql2 refuses to fetch it unless allowed (fine for a local database).
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
});

connection.connect(error => {
    if(error) throw error;
    console.log('Bien connecte à la BDD ');

})

module.exports = connection;
