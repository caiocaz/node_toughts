import express from 'express'
import AuthController from '../controllers/AuthController.js'

const router = express.Router()

router.get('/login', AuthController.login)
router.post('/login', AuthController.loginPost)
router.get('/logout', AuthController.logout)


export default router