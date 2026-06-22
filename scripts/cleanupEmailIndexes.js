import conn from '../db/conn.js'
import { QueryTypes } from 'sequelize'

const run = async () => {
  try {
    const rows = await conn.query('SHOW INDEX FROM Users', { type: QueryTypes.SELECT })
    const duplicateIndexes = rows
      .filter(row => row.Column_name === 'email' && row.Key_name !== 'email')
      .map(row => row.Key_name)
      .filter((value, index, self) => self.indexOf(value) === index)

    if (duplicateIndexes.length === 0) {
      console.log('No duplicate email indexes found.')
      return
    }

    console.log('Duplicate email indexes found:', duplicateIndexes)

    for (const indexName of duplicateIndexes) {
      console.log(`Dropping index: ${indexName}`)
      await conn.query(`ALTER TABLE Users DROP INDEX \`${indexName}\``)
    }

    console.log('Duplicate email indexes removed successfully.')
  } catch (error) {
    console.error('Error cleaning duplicate email indexes:', error)
  } finally {
    await conn.close()
  }
}

run()
