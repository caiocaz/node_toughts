import mysql from 'mysql2/promise'

const conn = await mysql.createConnection({ host: 'localhost', port: 3369, user: 'root', password: 'root', database: 'nodetoughts' })
const [rows] = await conn.query('SHOW COLUMNS FROM Thoughts')
console.log(rows)
await conn.end()
