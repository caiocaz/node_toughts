import User from '../models/User.js'
import bcrypt from 'bcryptjs'

export default class UserController {
  static async createUser({ name, email, password }) {
    const salt = bcrypt.genSaltSync(10)
    const hash = bcrypt.hashSync(password, salt)
    const user = await User.create({ name, email, password: hash })
    return user
  }

  static register(req, res) {
    res.render('user/register')
  }

  static async registerPost(req, res) {
    const name = req.body?.name?.trim() || ''
    const email = req.body?.email?.trim().toLowerCase() || ''
    const password = req.body?.password || ''
    const confirmPassword = req.body?.confirmPassword || ''
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

    if (!req.body || !name || !email || !password || !confirmPassword) {
      req.flash('message', 'Preencha todos os campos antes de continuar.')
      req.session.save(() => {
        res.redirect('/register')
      })
      return
    }

    if (!emailPattern.test(email)) {
      req.flash('message', 'E-mail inválido. Informe um endereço de e-mail válido.')
      req.session.save(() => {
        res.redirect('/register')
      })
      return
    }

    if (!passwordPattern.test(password)) {
      req.flash('message', 'Senha fraca. Use pelo menos 8 caracteres, incluindo letras, números e caracteres especiais.')
      req.session.save(() => {
        res.redirect('/register')
      })
      return
    }

    if (password !== confirmPassword) {
      req.flash('message', 'As senhas não conferem, tente novamente!')
      req.session.save(() => {
        res.redirect('/register')
      })
      return
    }

    const userExists = await User.findOne({ where: { email } })
    if (userExists) {
      req.flash('message', 'O e-mail já está em uso, tente novamente!')
      req.session.save(() => {
        res.redirect('/register')
      })
      return
    }

    try {
      const createdUser = await UserController.createUser({ name, email, password })
      req.session.userId = createdUser.id
      req.session.userName = createdUser.name
      req.flash('message', 'Cadastro realizado com sucesso!')
      req.session.save(() => {
        res.redirect('/')
      })
    } catch (error) {
      console.log(error)
      req.flash('message', 'Erro ao cadastrar usuário. Tente novamente.')
      req.session.save(() => {
        res.redirect('/register')
      })
    }
  }

  static async profile(req, res) {
    try {
      const user = await User.findByPk(req.session.userId, {
        attributes: ['id', 'name', 'email']
      })

      if (!user) {
        req.flash('message', 'Usuário não encontrado.')
        req.session.save(() => {
          res.redirect('/login')
        })
        return
      }

      res.render('user/profile', { user: user.get() })
    } catch (error) {
      console.log(error)
      req.flash('message', 'Erro ao carregar o perfil. Tente novamente.')
      req.session.save(() => {
        res.redirect('/')
      })
    }
  }

  static async profileEdit(req, res) {
    try {
      const user = await User.findByPk(req.session.userId, {
        attributes: ['id', 'name', 'email']
      })

      if (!user) {
        req.flash('message', 'Usuário não encontrado.')
        req.session.save(() => {
          res.redirect('/login')
        })
        return
      }

      if (req.method === 'GET') {
        res.render('user/edit', { user: user.get() })
        return
      }

      const name = req.body?.name?.trim() || ''
      const email = req.body?.email?.trim().toLowerCase() || ''
      const password = req.body?.password || ''
      const confirmPassword = req.body?.confirmPassword || ''
      const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

      if (!name || !email) {
        req.flash('message', 'Nome e email são obrigatórios.')
        req.session.save(() => {
          res.redirect('/profile/edit')
        })
        return
      }

      if (password && !passwordPattern.test(password)) {
        req.flash('message', 'Senha fraca. Use pelo menos 8 caracteres, incluindo letras, números e caracteres especiais.')
        req.session.save(() => {
          res.redirect('/profile/edit')
        })
        return
      }

      if (password && password !== confirmPassword) {
        req.flash('message', 'As senhas não conferem, tente novamente.')
        req.session.save(() => {
          res.redirect('/profile/edit')
        })
        return
      }

      const existingEmail = await User.findOne({ where: { email } })
      if (existingEmail && existingEmail.id !== user.id) {
        req.flash('message', 'Este email já está em uso por outro usuário.')
        req.session.save(() => {
          res.redirect('/profile/edit')
        })
        return
      }

      user.name = name
      user.email = email

      if (password) {
        const salt = bcrypt.genSaltSync(10)
        user.password = bcrypt.hashSync(password, salt)
      }

      await user.save()
      req.session.userName = user.name

      req.flash('message', 'Perfil atualizado com sucesso!')
      req.session.save(() => {
        res.redirect('/profile')
      })
    } catch (error) {
      console.log(error)
      req.flash('message', req.method === 'GET'
        ? 'Erro ao carregar o formulário de edição. Tente novamente.'
        : 'Erro ao atualizar o perfil. Tente novamente.')
      req.session.save(() => {
        res.redirect(req.method === 'GET' ? '/profile' : '/profile/edit')
      })
    }
  }
}