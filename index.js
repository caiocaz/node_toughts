import express from 'express'
import { engine } from 'express-handlebars'
import cookieParser from 'cookie-parser'
import session from 'express-session'
import FileStore from 'session-file-store'
// session-file-store exporta uma função que recebe o módulo express-session como argumento e retorna a classe FileStore
const FileStoreInit = FileStore(session)
import flash from 'connect-flash'
import path from 'path'
import os from 'os'
// importação do banco de dados
import conn from './db/conn.js'
// importação das rotas
import toughtsRoutes from './routes/toughtsRoutes.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
// importação dos controllers
import ToughtController from './controllers/ToughtController.js'

// configurações do express
const app = express()

// configuração do handlebars
app.engine('handlebars', engine())
app.set('view engine', 'handlebars')
app.set('views', './views')

// arquivos estáticos
app.use(express.static('public'))

// middleware para parsear o corpo das requisições
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(cookieParser())

// configuração do session
app.use(session({
    name: 'session',
    secret: 'mysecret',
    resave: false,
    saveUninitialized: false,
    store: new FileStoreInit({      
        logFn: function() {},// desabilita o log do FileStore
        path: path.join(os.tmpdir(), 'sessions') // define o caminho para armazenar as sessões
    }),    
    saveUninitialized: true,
    cookie: {     
        secure: false, // define se o cookie deve ser enviado apenas em conexões seguras (HTTPS)
        maxAge: 3600000, // define o tempo de expiração do cookie (1 hora)
        expires: new Date(Date.now() + 3600000), // define a data de expiração do cookie (1 hora a partir do momento atual)  
        httpOnly: true, // define se o cookie deve ser acessível apenas pelo protocolo HTTP (não acessível via JavaScript)
        sameSite: 'lax' // melhora a compatibilidade de cookies em redirecionamentos
    }
}))

// configuração do flash
app.use(flash())

// middleware para depuração de sessão em rotas de autenticação
app.use((req, res, next) => {
    if (['/login', '/register', '/logout'].some(path => req.path.startsWith(path))) {
        console.log('[SESSION DEBUG] ', req.method, req.path, 'sessionID=', req.sessionID, 'session=', JSON.stringify(req.session))
    }
    next()
})

// middleware para definir session e mensagens flash como variáveis locais
app.use((req, res, next) => {
    const flashMessages = req.flash()
    res.locals.messages = flashMessages
    res.locals.session = req.session

    if (req.session.userId) {
        res.locals.user = {
            id: req.session.userId,
            name: req.session.userName
        }
    }
    next()
})

// rotas
app.use('/toughts', toughtsRoutes)
app.use('/', userRoutes)
app.use('/', authRoutes)
app.get('/', ToughtController.listToughts)

const port = 3000
conn.sync({ alter: true }).then(() => {
    app.listen(port, () => {
        console.log(`Servidor rodando na porta ${port}`)
    })
}).catch(err => {
    console.error('Erro ao sincronizar o banco de dados:', err)
})
