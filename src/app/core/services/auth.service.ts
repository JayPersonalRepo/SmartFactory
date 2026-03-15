import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type UserRole = 'Admin' | 'Manager' | 'Supervisor' | 'Operator' | 'Quality Inspector';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentRoleSubject = new BehaviorSubject<UserRole>('Admin');
    currentRole$ = this.currentRoleSubject.asObservable();

    private loggedInSubject = new BehaviorSubject<boolean>(this.checkToken());
    isLoggedIn$ = this.loggedInSubject.asObservable();

    private checkToken(): boolean {
        return localStorage.getItem('sf_auth_token') === 'true';
    }

    login(username: string, password: string): boolean {
        // Simple mock authentication
        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('sf_auth_token', 'true');
            this.loggedInSubject.next(true);
            return true;
        }
        return false;
    }

    logout() {
        localStorage.removeItem('sf_auth_token');
        this.loggedInSubject.next(false);
    }

    isAuthenticated(): boolean {
        return this.loggedInSubject.value;
    }

    setRole(role: UserRole) {
        this.currentRoleSubject.next(role);
    }

    getCurrentRole(): UserRole {
        return this.currentRoleSubject.value;
    }

    hasAtLeastRole(role: UserRole): boolean {
        const roles: UserRole[] = ['Operator', 'Quality Inspector', 'Supervisor', 'Manager', 'Admin'];
        const currentIdx = roles.indexOf(this.getCurrentRole());
        const requiredIdx = roles.indexOf(role);
        return currentIdx >= requiredIdx;
    }

    checkPermission(requiredRoles: UserRole[]): boolean {
        if (!requiredRoles || requiredRoles.length === 0) return true;
        return requiredRoles.includes(this.getCurrentRole());
    }
}
