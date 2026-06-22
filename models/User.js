import { DataTypes } from 'sequelize'
import db from '../db/conn.js'

const User = db.define('User', {
  name: {
    type: DataTypes.STRING,     
    allowNull: false,
    required: true,
  },    
    email: {    
    type: DataTypes.STRING,
    allowNull: false,
    required: true, 
    unique: {
      name: 'users_email_unique',
      msg: 'O e-mail já está em uso.'
    },
    validate: { // validação para garantir que o email seja válido
      isEmail: true,
    },
    },
    password: {
    type: DataTypes.STRING,
    allowNull: false,
    required: true,
  },
})

export default User
