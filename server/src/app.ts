import express from "express";
import cors from "cors";
import { UserRepository } from './Database/repositories/users/UserRepository';
import { IUserRepository } from './Domain/repositories/users/IUserRepository';
import { AuthService } from './Services/auth/AuthService';
import { IAuthService } from './Domain/services/auth/IAuthService';
import { AuthController } from "./WebAPI/controllers/AuthController";
import { UserController } from './WebAPI/controllers/UserController';


require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
const userRepository: IUserRepository = new UserRepository();
const authService: IAuthService = new AuthService(userRepository);
const authController = new AuthController(authService);
const userController = new UserController();

app.use('/api/v1', authController.getRouter());
app.use('/api/v1', userController.getRouter());

export default app;