import User from "../models/User.js"
import bcrypt from 'bcryptjs'

export default class AuthController {
    static login(req, res) {
        res.render('auth/login')
    }

    static async loginPost(req, res) {
        const email = req.body?.email?.trim().toLowerCase() || ''
        const password = req.body?.password || ''

        console.log('[AUTH DEBUG] loginPost called', { email, hasPassword: !!password })

        if (!email || !password) {
            req.flash('message', 'Preencha todos os campos antes de continuar.')
            req.session.save(() => {
                console.log('[AUTH DEBUG] login failed - empty fields', { email })
                res.redirect('/login')
            })
            return
        }

        try {
            const user = await User.findOne({ where: { email } })
            console.log('[AUTH DEBUG] user lookup result', { email, found: !!user })

            if (!user) {
                req.flash('message', 'Usuário não encontrado.')
                req.session.save(() => {
                    res.redirect('/login')
                })
                return
            }

            const isMatch = await bcrypt.compare(password, user.password)
            console.log('[AUTH DEBUG] password compare', { email, isMatch })

            if (!isMatch) {
                req.flash('message', 'Senha incorreta.')
                req.session.save(() => {
                    res.redirect('/login')
                })
                return
            }

            req.session.userId = user.id
            req.session.userName = user.name
            console.log('[AUTH DEBUG] session set', { userId: user.id, userName: user.name })
            req.session.save(() => {
                res.redirect('/')
            })
        } catch (error) {
            console.error('Erro ao fazer login:', error)
            req.flash('message', 'Erro ao processar login. Tente novamente.')
            req.session.save(() => {
                res.redirect('/login')
            })
        }
    }

    static logout(req, res) {
        req.session.destroy(() => {
            res.redirect('/login')
        })
    }
}