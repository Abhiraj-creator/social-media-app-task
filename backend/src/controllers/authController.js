import { logIn, signUp, toPublicUser } from '../services/authService.js';

export async function signUpUser(req, res) {
  res.status(201).json(await signUp(req.body));
}

export async function logInUser(req, res) {
  res.json(await logIn(req.body));
}

export function getCurrentUser(req, res) {
  res.json(toPublicUser(req.user));
}
