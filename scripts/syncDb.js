import conn from '../db/conn.js'
import '../models/Tought.js'
import '../models/User.js'

const run = async () => {
  try {
    await conn.sync({ alter: true, logging: console.log })
    console.log('Database sync completed')
  } catch (error) {
    console.error('Database sync failed:', error)
  } finally {
    await conn.close()
  }
}

run()
