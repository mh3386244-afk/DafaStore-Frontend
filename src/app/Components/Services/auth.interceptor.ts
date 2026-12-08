import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);

  const isAuthRequest =
    req.url.includes('/auth/login/') ||
    req.url.includes('/auth/register/') ||
    req.url.includes('/auth/token/refresh/');

  const token = authService.accessToken();

  const authReq = token && !isAuthRequest
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authReq).pipe(

    catchError(error => {

      if (
        error.status !== 401 ||
        isAuthRequest ||
        !authService.refreshToken()
      ) {
        return throwError(() => error);
      }

      return authService.refreshAccessToken().pipe(

        switchMap(newAccessToken => {

          const retryReq = req.clone({
            setHeaders: {
              Authorization: `Bearer ${newAccessToken}`
            }
          });

          return next(retryReq);
        }),

        catchError(refreshError =>
          throwError(() => refreshError)
        )
      );
    })
  );
};