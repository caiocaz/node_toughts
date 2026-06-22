import express from 'express'
import ToughtController from '../controllers/ToughtController.js'
import checkAuth from '../middlewares/authMiddleware.js'

const router = express.Router()

// Rotas  
router.get('/', ToughtController.listToughts)
router.get('/dashboard', checkAuth, ToughtController.dashboard)
router.get('/add', checkAuth, ToughtController.createToughts)
router.post('/add', checkAuth, ToughtController.saveToughts)
router.get('/edit/:id', checkAuth, ToughtController.editToughts)
router.post('/edit', checkAuth, ToughtController.updateToughts)
router.post('/remove', checkAuth, ToughtController.deleteToughts)

export default router