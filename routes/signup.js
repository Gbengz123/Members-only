import { Router } from "express";
import { body, matchedData, validationResult } from "express-validator";
import { insertUser } from "../db/queries.js";

const signupRouter = Router();

// middlewares to validate sign-up form fields
const validateSignUp = [
  body('first_name')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ min: 2 }).withMessage('First name too short')
    .isAlpha().withMessage('Name must contain only letters'),

  body('last_name')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isAlpha().withMessage('Name must contain only letters'),

  body('email')
    .trim()
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 3 }).withMessage('Password must be at least 3 characters'),

  body("is_admin")
  .optional()
  .isBoolean(),

  body('confirm_password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),

  (req, res, next) => {

    const errors = validationResult(req);
  
    if (!errors.isEmpty()) {
      const errorList = errors.array();
  
      // convert errors into field-based object
      const errorMap = {};
  
      errorList.forEach(err => {
        errorMap[err.path] = err.msg;
      });
  
      return res.status(400).render('signup', {
        errors: errorMap,
        oldInput: req.body
      });
    }

    return next();
  }
];

signupRouter.get('/', (req, res) => {
  if (req.isAuthenticated()) req.logOut(err => {if (err) throw err})
  res.render('signup.ejs', { errors: {}, oldInput: {} });
})

signupRouter.post('/', validateSignUp, (req, res) => {
  const userData = matchedData(req);

  insertUser(userData) // insert user to db

  console.log(`${userData.first_name} ${userData.last_name} signed up with email ${userData.email}`);
  res.redirect('/'); 
})

export default signupRouter;