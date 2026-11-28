import { Router } from "express";
import { authController } from "./auth.controller";
import validateRequest from "../../middleware/validateRequest";
import { loginSchema, signupSchema } from "./auth.validation";


const router = Router()

router.post("/signup", validateRequest({ body: signupSchema }), authController.signup);
router.post("/login", validateRequest({ body: loginSchema }), authController.login);


export  const  authRouter = router