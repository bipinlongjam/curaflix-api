// const mysql = require("mysql2");

// const db = mysql.createConnection({
//   host: "localhost",
//   user: "root",
//   password: "",
//   database: "curaflix"
// });

// db.connect((err) => {
//   if (err) console.log("DB ERROR:", err);
//   else console.log("MySQL Connected");
// });

// module.exports = db;   

const mysql = require("mysql2");
require("dotenv").config();

const db = mysql
  .createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "curaflix",
    // host: process.env.DB_HOST,   // localhost
    // user: process.env.DB_USER,
    // password: process.env.DB_PASSWORD,
    // database: process.env.DB_NAME,
  })
  .promise();

module.exports = db;
