import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service'; // Correction : nom exact et pas de .ts

export const authGuard: CanActivateFn = (route, state) => {
  return true;
};