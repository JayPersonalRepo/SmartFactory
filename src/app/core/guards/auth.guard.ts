import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        return router.createUrlTree(['/login']);
    }

    const requiredRoles = route.data?.['roles'] as UserRole[];

    if (!requiredRoles || authService.checkPermission(requiredRoles)) {
        return true;
    }

    alert(`Access Denied: Your current role (${authService.getCurrentRole()}) does not have permission to access the ${route.routeConfig?.path} module.`);
    return router.createUrlTree(['/dashboard']);
};
