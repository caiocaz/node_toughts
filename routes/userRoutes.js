import express from 'express'
import UserController from '../controllers/UserController.js'
import checkAuth from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get('/register', UserController.register)
router.post('/register', UserController.registerPost)
router.get('/profile', checkAuth, UserController.profile)
router.get('/profile/edit', checkAuth, UserController.profileEdit)
router.post('/profile/edit', checkAuth, UserController.profileEdit)

export default router