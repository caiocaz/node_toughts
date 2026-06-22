import { Sequelize } from 'sequelize'

const conn = new Sequelize('nodetoughts', 'root', 'root', {     
    host: 'localhost',
    port: 3369,
    dialect: 'mysql'
}) 
conn.authenticate()
    .then(() => {
        console.log('Conexão com banco de dados estabelecida com sucesso.')    
    })
    .catch(err => {
        console.error('Erro ao conectar ao banco de dados:', err)
    })

export default conn