import express, { urlencoded } from 'express';
if (process.env.NODE_ENV !== 'production') {
  await import ('dotenv/config')
}
import signupRouter from './routes/signup.js';
import loginRouter from './routes/login.js';
import session from 'express-session';
import passport from './passport.config.js';
import flash from 'connect-flash';
import pool from './db/pool.js';
import pgSesssion from 'connect-pg-simple';
import joinRouter from './routes/join.js';
import postRouter from './routes/post.js';
import { getPosts } from './db/queries.js';

const app = express();

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(urlencoded({ extended: true }));

const postgresStore = pgSesssion(session);

app.use(
  session({
    store: new postgresStore({ // store session data in PostgreSQL
      pool: pool,
      tableName: 'session'
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

const PORT = process.env.PORT || 3000;

app.get('/', checkAuthenticated, async (req, res) => {
  const posts = await getPosts();

  res.render('index.ejs', {posts, user: req.user});
});

app.use('/sign-up', signupRouter);

app.use('/login', loginRouter);

app.use('/join', joinRouter)

app.use('/post', postRouter)

app.use('/logout', (req, res) => {
  req.logout(err => {
    if (err) throw err;
    res.redirect('/login');
  });
});

app.listen(PORT, (error) => {
  if (error) throw error;

  console.log(`Server running on port ${process.env.PORT}`);
})

export function checkAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}