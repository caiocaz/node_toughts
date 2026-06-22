import Tought from "../models/Tought.js"
import User from "../models/User.js"

export default class ToughtController {

    static async listToughts(req, res) {
        try {
            const toughtsData = await Tought.findAll({
                include: User,
                where: { public: true },
                order: [['createdAt', 'DESC']]
            })
            const toughts = toughtsData.map((result) => result.get({ plain: true }))
            res.render('toughts/home', { toughts })
        }
        catch (error) {
            console.log(error)
        }
    }

    static async dashboard(req, res) {
        if (!req.session.userId) {
            req.flash('message', 'Faça login para acessar o dashboard.')
            req.session.save(() => {
                res.redirect('/login')
            })
            return
        }

        try {
            const toughtsData = await Tought.findAll({
                where: { UserId: req.session.userId },
                order: [['createdAt', 'DESC']]
            })
            const toughts = toughtsData.map((result) => result.get({ plain: true }))
            const emptyToughts = toughts.length === 0
            res.render('toughts/dashboard', { toughts, emptyToughts })
        } catch (error) {
            console.log(error)
        }
    }

    static createToughts(req, res) {
        res.render('toughts/create')
    }   

    static async saveToughts(req, res) {
        const title = req.body.title ? req.body.title.trim() : ''
        const isPublic = req.body.public === 'on'

        if (!title) {
            return res.render('toughts/create', {
                title: req.body.title,
                public: isPublic,
                messages: { message: 'Digite um título para criar o pensamento.' }
            })
        }

        // Contar apenas caracteres, não quebras de linha
        const charCount = title.replace(/\n/g, '').length
        if (charCount > 200) {
            return res.render('toughts/create', {
                title: req.body.title,
                public: isPublic,
                messages: { message: 'O pensamento deve ter no máximo 200 caracteres (quebras de linha não contam).' }
            })
        }

        const tought = {
            title,
            public: isPublic,
            UserId: req.session.userId
        }

        try {
            await Tought.create(tought)
            req.flash('message', 'Pensamento criado com sucesso!')
            req.session.save(() => {
                res.redirect('/toughts/dashboard')
            })
        }
        catch (error) {
            console.log('saveToughts - Erro:', error.message)
            console.log('saveToughts - Stack:', error.stack)
        }
    }

    static async editToughts(req, res) {
        const id = req.params.id
        try {
            const toughtData = await Tought.findOne({ where: { id: id }, raw: true })
            res.render('toughts/edit', { tought: toughtData })
        }
        catch (error) {
            console.log(error)
        }
    }

    static async updateToughts(req, res) {
        const id = req.body.id
        const title = req.body.title ? req.body.title.trim() : ''

        if (!title) {
            req.flash('message', 'Digite um título para atualizar o pensamento.')
            req.session.save(() => {
                res.redirect(`/toughts/edit/${id}`)
            })
            return
        }

        // Contar apenas caracteres, não quebras de linha
        const charCount = title.replace(/\n/g, '').length
        if (charCount > 200) {
            req.flash('message', 'O pensamento deve ter no máximo 200 caracteres (quebras de linha não contam).')
            req.session.save(() => {
                res.redirect(`/toughts/edit/${id}`)
            })
            return
        }

        const tought = {
            title: title,
            public: req.body.public === 'on'
        }
        try {
            await Tought.update(tought, { where: { id: id } })
            req.flash('message', 'Pensamento atualizado com sucesso!')
            req.session.save(() => {
                res.redirect('/toughts/dashboard')
            })
        }
        catch (error) {
            console.log('updateToughts - Erro:', error.message)
            console.log('updateToughts - Stack:', error.stack)
        }
    }
        
    static async toggleToughts(req, res) {
        const id = req.body.id      
        try {       
            const toughtData = await Tought.findOne({ where: { id: id }, raw: true })
            const updatedTought = {
                done: !toughtData.done  
            }       
            await Tought.update(updatedTought, { where: { id: id } })
            req.flash('message', 'Pensamento atualizado com sucesso!')          
            req.session.save(() => {
                res.redirect('/toughts')
            })
        }
        catch (error) {
            console.log(error)
        }       
    }

    static async deleteToughts(req, res) {  
        const id = req.body.id  
        try {       
            await Tought.destroy({ where: { id: id } })     
            req.flash('message', 'Pensamento deletado com sucesso!')        
            req.session.save(() => {
                res.redirect('/toughts')
            })
        }   
        catch (error) {     
            console.log(error)  
        }  
    }
}       
