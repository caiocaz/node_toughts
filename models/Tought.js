import { DataTypes } from 'sequelize'
import db from '../db/conn.js'
import User from './User.js'

const Thought = db.define('Thought', {
  title: {
    type: DataTypes.TEXT,
    allowNull: false,
    required: true,
  },
  public: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    required: true,
  },
})

Thought.belongsTo(User) // um pensamento pertence a um usuário
User.hasMany(Thought) // um usuário pode ter muitos pensamentos 

export default Thought