import { Request, Response } from "express";
import {
   registerUserService,
   loginUserService,
   refreshTokenService,
   accessTokenService,
   sanitizeUser,
} from "./auth.service";

export const registerUser = async (req: Request, res: Response) => {
   try {
      const { email, password, username } = req.body;

      const user = await registerUserService(email, password, username);

      const safeUser = {
         _id: user._id,
         email: user.email,
         username: user.username,
      };

      return res.status(201).json({ user: safeUser, message: "User created" });
   } catch (error: any) {
      res.status(400).json({ error: error.message });
   }
};

export const loginUser = async (req: Request, res: Response) => {
   try {
      const { email, password } = req.body;
      const user = await loginUserService(email, password);

      const accessToken = accessTokenService(user);
      const refreshToken = refreshTokenService(user);

      const option: any = {
         httpOnly: true,
         secure: process.env.NODE_ENV === "production",
         sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      };

      const loggedUser = {
         _id: user._id,
         email: user.email,
         username: user.username,
      };

      res.status(200)
         .cookie("accessToken", accessToken, option)
         .cookie("refreshToken", refreshToken, option)
         .json({
            loggedUser,
            accessToken,
            refreshToken,
            message: "Login successful",
         });
   } catch (error: any) {
      res.status(400).json({ error: error.message });
   }
};

export const myProfile = async (req: Request, res: Response) => {
   try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      const safeUser = sanitizeUser(req.user);

      res.status(200).json({ user: safeUser });
   } catch (error: any) {
      res.status(400).json({ error: error.message });
   }
};

