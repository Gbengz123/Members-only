import { Router } from "express";
import passport from "passport";  

const loginRouter = Router();

loginRouter.get('/', (req, res) => {
  res.render('login.ejs', { 
    error: req.flash('error') 
  });
});

loginRouter.post('/', passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/login",
  failureFlash: true
}));

export default loginRouter;